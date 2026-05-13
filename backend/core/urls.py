from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from django.conf import settings
from django.conf.urls.static import static

def api_root(request):
    return JsonResponse({
        'message': 'AI Social Intelligence & Safety Analytics Platform API',
        'version': '2.0',
        'features': 'Social Media Platform with Real-Time AI Moderation & Multimedia Support',
        'endpoints': {
            # Original endpoints
            'analyze_comment': '/api/analyze-comment/',
            'analytics': '/api/analytics/',
            'history': '/api/history/',
            'bulk_analyze': '/api/bulk-analyze/',
            # New social media endpoints
            'posts': '/api/posts/',
            'comments': '/api/comments/',
            'feed': '/api/feed/',
            'admin': '/admin/'
        }
    })

urlpatterns = [
    path('', api_root, name='api_root'),
    path('admin/', admin.site.urls),
    # Authentication
    path('api/auth/', include('accounts.urls')),
    # Original analysis API
    path('api/', include('analysis.urls')),
    # Social media APIs
    path('api/posts/', include('posts.urls')),
    path('api/comments/', include('comments.urls')),
    path('api/feed/', include('feed.urls')),
]

# Serve media files during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)