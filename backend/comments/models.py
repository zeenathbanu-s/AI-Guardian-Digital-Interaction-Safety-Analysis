from django.db import models
from django.contrib.auth.models import User
from posts.models import Post

class Comment(models.Model):
    SENTIMENT_CHOICES = [
        ('positive', 'Positive'),
        ('negative', 'Negative'),
        ('neutral', 'Neutral'),
    ]
    
    TOXICITY_CHOICES = [
        ('safe', 'Safe'),
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]
    
    CATEGORY_CHOICES = [
        ('safe', 'Safe'),
        ('abuse', 'Abuse'),
        ('hate', 'Hate'),
        ('spam', 'Spam'),
    ]
    
    ACTION_CHOICES = [
        ('allow', 'Allow'),
        ('warn', 'Warn'),
        ('block', 'Block'),
    ]
    
    # Basic fields
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='comments')
    text = models.TextField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    # AI Moderation fields
    sentiment = models.CharField(max_length=20, choices=SENTIMENT_CHOICES, blank=True)
    toxicity = models.CharField(max_length=20, choices=TOXICITY_CHOICES, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='safe')
    risk_score = models.IntegerField(default=0)  # 0-100
    action = models.CharField(max_length=20, choices=ACTION_CHOICES, default='allow')
    ai_explanation = models.TextField(blank=True)
    reply_suggestion = models.TextField(blank=True)
    confidence_score = models.IntegerField(default=85)  # AI confidence 0-100
    
    # Moderation status
    is_moderated = models.BooleanField(default=False)
    is_visible = models.BooleanField(default=True)  # Hidden if blocked
    moderated_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Comment by {self.user.username} on {self.post.id}: {self.text[:50]}..."
    
    def save(self, *args, **kwargs):
        # Auto-hide comment if blocked
        if self.action == 'block':
            self.is_visible = False
        
        super().save(*args, **kwargs)
        
        # Update post statistics
        if self.post:
            self.post.update_comment_count()
            self.post.update_toxicity_score()

class CommentModerationLog(models.Model):
    """Log all moderation actions for audit trail"""
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, related_name='moderation_logs')
    action_taken = models.CharField(max_length=50)
    reason = models.TextField()
    ai_confidence = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']