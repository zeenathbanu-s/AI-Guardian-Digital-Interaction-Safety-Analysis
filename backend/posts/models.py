from django.db import models
from django.contrib.auth.models import User
import os

class Post(models.Model):
    MEDIA_TYPES = [
        ('text', 'Text Only'),
        ('image', 'Image'),
        ('video', 'Video'),
        ('mixed', 'Text + Media'),
    ]
    
    CONTENT_SAFETY = [
        ('safe', 'Safe Content'),
        ('warning', 'Warning - Review Needed'),
        ('blocked', 'Blocked - Inappropriate'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posts')
    content = models.TextField(max_length=2000, blank=True)
    
    # Multimedia fields
    media_type = models.CharField(max_length=10, choices=MEDIA_TYPES, default='text')
    image = models.ImageField(upload_to='posts/images/', blank=True, null=True)
    video = models.FileField(upload_to='posts/videos/', blank=True, null=True)
    
    # AI Analysis fields
    content_safety = models.CharField(max_length=10, choices=CONTENT_SAFETY, default='safe')
    ai_analysis_result = models.JSONField(default=dict, blank=True)
    media_analysis_result = models.JSONField(default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    # Analytics fields
    comment_count = models.IntegerField(default=0)
    toxicity_score = models.FloatField(default=0.0)  # Average toxicity of comments
    relevance_score = models.FloatField(default=0.0)  # Comment relevance to post content
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Post by {self.user.username}: {self.content[:50]}..."
    
    def update_toxicity_score(self):
        """Update post's toxicity score based on comments"""
        from comments.models import Comment
        comments = Comment.objects.filter(post=self, is_active=True)
        if comments.exists():
            avg_score = comments.aggregate(
                avg_risk=models.Avg('risk_score')
            )['avg_risk'] or 0
            self.toxicity_score = avg_score
            self.save(update_fields=['toxicity_score'])
    
    def update_comment_count(self):
        """Update comment count"""
        from comments.models import Comment
        self.comment_count = Comment.objects.filter(post=self, is_active=True).count()
        self.save(update_fields=['comment_count'])
    
    def get_media_url(self):
        """Get media file URL"""
        if self.image:
            return self.image.url
        elif self.video:
            return self.video.url
        return None
    
    def update_relevance_score(self):
        """Update comment relevance score based on AI analysis - optimized"""
        from comments.models import Comment
        from django.db.models import Avg
        # Use direct field average instead of looping
        result = Comment.objects.filter(post=self, is_active=True).aggregate(
            avg_risk=Avg('risk_score')
        )
        avg_risk = result.get('avg_risk') or 0
        # Relevance is inverse of risk (safe = relevant)
        self.relevance_score = max(0, 100 - avg_risk)
        self.save(update_fields=['relevance_score'])