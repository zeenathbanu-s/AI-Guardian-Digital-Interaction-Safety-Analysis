from django.urls import path
from . import views

urlpatterns = [
    path('analyze-comment/', views.analyze_comment, name='analyze_comment'),
    path('analytics/', views.get_analytics, name='get_analytics'),
    path('history/', views.get_history, name='get_history'),
    path('bulk-analyze/', views.bulk_analyze, name='bulk_analyze'),
]