from django.db import models
from django.contrib.auth.models import User
from posts.models import Post

class FeedItem(models.Model):
    """Aggregated feed items for optimized feed display"""
    post = models.OneToOneField(Post, on_delete=models.CASCADE, related_name='feed_item')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    
    # Cached data for performance
    comment_count = models.IntegerField(default=0)
    avg_toxicity = models.FloatField(default=0.0)
    last_activity = models.DateTimeField(auto_now_add=True)
    
    # Engagement metrics
    engagement_score = models.FloatField(default=0.0)
    safety_score = models.FloatField(default=100.0)  # 100 = completely safe
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-last_activity']
    
    def update_metrics(self):
        """Update cached metrics from post and comments"""
        self.comment_count = self.post.comment_count
        self.avg_toxicity = self.post.toxicity_score
        self.safety_score = max(0, 100 - self.avg_toxicity)
        self.engagement_score = self.comment_count * (self.safety_score / 100)
        self.save()

class UserModerationStats(models.Model):
    """Track user behavior for moderation insights"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='moderation_stats')
    
    # Comment statistics
    total_comments = models.IntegerField(default=0)
    blocked_comments = models.IntegerField(default=0)
    warned_comments = models.IntegerField(default=0)
    
    # Risk metrics
    avg_risk_score = models.FloatField(default=0.0)
    toxicity_trend = models.CharField(max_length=20, default='stable')  # improving/stable/declining
    
    # Timestamps
    last_comment_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    @property
    def safety_rating(self):
        """Calculate user safety rating 0-100"""
        if self.total_comments == 0:
            return 100
        
        blocked_ratio = self.blocked_comments / self.total_comments
        warned_ratio = self.warned_comments / self.total_comments
        
        # Calculate safety score
        safety = 100 - (blocked_ratio * 50) - (warned_ratio * 25) - (self.avg_risk_score * 0.3)
        return max(0, min(100, safety))
    
    def update_stats(self):
        """Update user statistics from their comments"""
        from comments.models import Comment
        
        comments = Comment.objects.filter(user=self.user, is_moderated=True)
        
        self.total_comments = comments.count()
        self.blocked_comments = comments.filter(action='block').count()
        self.warned_comments = comments.filter(action='warn').count()
        
        if comments.exists():
            self.avg_risk_score = comments.aggregate(
                avg_risk=models.Avg('risk_score')
            )['avg_risk'] or 0
            
            self.last_comment_at = comments.first().created_at
        
        self.save()