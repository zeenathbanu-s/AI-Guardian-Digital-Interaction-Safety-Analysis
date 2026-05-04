from django.db import models

class CommentAnalysis(models.Model):
    text = models.TextField()
    sentiment = models.CharField(max_length=20)
    toxicity = models.CharField(max_length=20)
    category = models.CharField(max_length=50)
    risk_score = models.IntegerField()
    action = models.CharField(max_length=50)
    reply_suggestion = models.TextField()
    explanation = models.TextField()
    confidence_score = models.IntegerField(default=85)
    ai_explanation = models.TextField(blank=True, null=True)
    ai_reply = models.TextField(blank=True, null=True)
    
    # New relevance analysis fields
    relevance_score = models.FloatField(default=0.0)
    relevance_level = models.CharField(max_length=20, default='relevant')
    sentiment_match = models.BooleanField(default=True)
    ai_explanation_data = models.JSONField(default=dict, blank=True)

    # Multilingual fields
    detected_languages = models.JSONField(default=list, blank=True)
    language_breakdown = models.JSONField(default=dict, blank=True)
    preferred_language = models.CharField(max_length=20, default='auto', blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.text[:50]}... - {self.sentiment}"

    class Meta:
        ordering = ['-created_at']

class PostAnalysis(models.Model):
    """AI Analysis results for multimedia posts"""
    post = models.OneToOneField('posts.Post', on_delete=models.CASCADE)
    
    # Text content analysis
    text_sentiment = models.CharField(max_length=20, default='neutral')
    text_toxicity_score = models.FloatField(default=0.0)
    text_risk_level = models.CharField(max_length=20, default='safe')
    
    # Media content analysis
    media_safety_score = models.FloatField(default=100.0)
    media_content_type = models.CharField(max_length=50, default='none')
    media_risk_level = models.CharField(max_length=20, default='safe')
    
    # Overall analysis
    overall_safety_score = models.FloatField(default=100.0)
    overall_risk_level = models.CharField(max_length=20, default='safe')
    confidence_score = models.FloatField(default=95.0)
    
    # Detailed analysis data
    analysis_data = models.JSONField(default=dict, blank=True)
    ai_explanation = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Analysis for post {self.post.id}: {self.overall_risk_level} ({self.overall_safety_score})"

class AnalyticsData(models.Model):
    """Store aggregated analytics data for performance"""
    date = models.DateField(auto_now_add=True)
    total_comments = models.IntegerField(default=0)
    safe_count = models.IntegerField(default=0)
    toxic_count = models.IntegerField(default=0)
    avg_risk_score = models.FloatField(default=0.0)
    
    class Meta:
        unique_together = ['date']

class ToxicKeyword(models.Model):
    """Track most common toxic keywords"""
    keyword = models.CharField(max_length=100, unique=True)
    frequency = models.IntegerField(default=1)
    severity = models.CharField(max_length=20, choices=[
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High')
    ])
    
    class Meta:
        ordering = ['-frequency']