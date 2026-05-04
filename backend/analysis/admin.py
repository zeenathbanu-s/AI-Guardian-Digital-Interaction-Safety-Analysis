from django.contrib import admin
from .models import CommentAnalysis

@admin.register(CommentAnalysis)
class CommentAnalysisAdmin(admin.ModelAdmin):
    list_display = ['text_preview', 'sentiment', 'toxicity', 'risk_score', 'action', 'created_at']
    list_filter = ['sentiment', 'toxicity', 'category', 'created_at']
    search_fields = ['text']
    readonly_fields = ['created_at']
    
    def text_preview(self, obj):
        return obj.text[:50] + "..." if len(obj.text) > 50 else obj.text
    text_preview.short_description = 'Comment Text'