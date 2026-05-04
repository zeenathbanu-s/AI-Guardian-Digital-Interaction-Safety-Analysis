from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Count, Avg, Q
from posts.models import Post
from comments.models import Comment
from .models import FeedItem, UserModerationStats

@api_view(['GET'])
def social_feed(request):
    """Get the main social media feed with AI moderation insights"""
    try:
        # Get feed parameters
        limit = int(request.GET.get('limit', 10))
        offset = int(request.GET.get('offset', 0))
        filter_type = request.GET.get('filter', 'all')  # all, safe, risky
        
        # Base query
        posts_query = Post.objects.filter(is_active=True)
        
        # Apply filters
        if filter_type == 'safe':
            posts_query = posts_query.filter(toxicity_score__lt=30)
        elif filter_type == 'risky':
            posts_query = posts_query.filter(toxicity_score__gte=50)
        
        # Get posts with annotations
        posts = posts_query.annotate(
            total_comments=Count('comments', filter=Q(comments__is_active=True)),
            visible_comments=Count('comments', filter=Q(comments__is_active=True, comments__is_visible=True)),
            blocked_comments=Count('comments', filter=Q(comments__is_active=True, comments__action='block')),
            avg_risk_score=Avg('comments__risk_score', filter=Q(comments__is_active=True))
        ).order_by('-created_at')[offset:offset+limit]
        
        feed_data = []
        for post in posts:
            # Get recent visible comments
            recent_comments = Comment.objects.filter(
                post=post,
                is_active=True,
                is_visible=True
            ).order_by('-created_at')[:3]
            
            comments_preview = []
            for comment in recent_comments:
                comments_preview.append({
                    'id': comment.id,
                    'text': comment.text,
                    'user': comment.user.username,
                    'sentiment': comment.sentiment,
                    'toxicity': comment.toxicity,
                    'risk_score': comment.risk_score,
                    'action': comment.action,
                    'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M:%S')
                })
            
            # Calculate safety metrics
            avg_risk = post.avg_risk_score or 0
            safety_score = max(0, 100 - avg_risk)
            
            feed_data.append({
                'id': post.id,
                'content': post.content,
                'user': post.user.username,
                'created_at': post.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                'metrics': {
                    'comment_count': post.total_comments or 0,
                    'visible_comments': post.visible_comments or 0,
                    'blocked_comments': post.blocked_comments or 0,
                    'avg_risk_score': round(avg_risk, 1),
                    'safety_score': round(safety_score, 1),
                    'engagement_rate': _calculate_engagement_rate(post.total_comments, post.visible_comments)
                },
                'moderation_status': _get_post_moderation_status(avg_risk),
                'comments_preview': comments_preview
            })
        
        # Get overall feed statistics
        total_posts = Post.objects.filter(is_active=True).count()
        
        return Response({
            'feed': feed_data,
            'pagination': {
                'total': total_posts,
                'limit': limit,
                'offset': offset,
                'has_more': offset + limit < total_posts
            },
            'feed_stats': _get_feed_statistics()
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
def user_moderation_profile(request, username):
    """Get user's moderation profile and statistics"""
    try:
        from django.contrib.auth.models import User
        
        user = User.objects.get(username=username)
        
        # Get or create moderation stats
        stats, created = UserModerationStats.objects.get_or_create(user=user)
        if created or not stats.total_comments:
            stats.update_stats()
        
        # Get recent comments
        recent_comments = Comment.objects.filter(
            user=user,
            is_active=True
        ).order_by('-created_at')[:10]
        
        comments_data = []
        for comment in recent_comments:
            comments_data.append({
                'id': comment.id,
                'text': comment.text,
                'post_id': comment.post.id,
                'sentiment': comment.sentiment,
                'toxicity': comment.toxicity,
                'risk_score': comment.risk_score,
                'action': comment.action,
                'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response({
            'user': {
                'username': user.username,
                'joined': user.date_joined.strftime('%Y-%m-%d')
            },
            'moderation_stats': {
                'total_comments': stats.total_comments,
                'blocked_comments': stats.blocked_comments,
                'warned_comments': stats.warned_comments,
                'avg_risk_score': round(stats.avg_risk_score, 1),
                'safety_rating': round(stats.safety_rating, 1),
                'toxicity_trend': stats.toxicity_trend,
                'last_comment': stats.last_comment_at.strftime('%Y-%m-%d %H:%M:%S') if stats.last_comment_at else None
            },
            'recent_comments': comments_data,
            'risk_level': _get_user_risk_level(stats.safety_rating)
        })
        
    except User.DoesNotExist:
        return Response(
            {'error': 'User not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

def _calculate_engagement_rate(total_comments, visible_comments):
    """Calculate post engagement rate"""
    if not total_comments:
        return 0
    
    # Simple engagement calculation
    visible_ratio = (visible_comments or 0) / total_comments
    return round(visible_ratio * 100, 1)

def _get_post_moderation_status(avg_risk_score):
    """Get post moderation status based on average risk"""
    if avg_risk_score >= 70:
        return {
            'level': 'high_risk',
            'label': 'High Risk Content',
            'color': 'red',
            'icon': '🚨'
        }
    elif avg_risk_score >= 40:
        return {
            'level': 'medium_risk',
            'label': 'Moderate Risk',
            'color': 'yellow',
            'icon': '⚠️'
        }
    else:
        return {
            'level': 'safe',
            'label': 'Safe Content',
            'color': 'green',
            'icon': '✅'
        }

def _get_user_risk_level(safety_rating):
    """Determine user risk level from safety rating"""
    if safety_rating >= 80:
        return {
            'level': 'low',
            'label': 'Trusted User',
            'color': 'green',
            'description': 'Consistently posts safe content'
        }
    elif safety_rating >= 60:
        return {
            'level': 'medium',
            'label': 'Moderate Risk',
            'color': 'yellow',
            'description': 'Occasional problematic content'
        }
    else:
        return {
            'level': 'high',
            'label': 'High Risk User',
            'color': 'red',
            'description': 'Frequently posts toxic content'
        }

def _get_feed_statistics():
    """Get overall feed statistics"""
    from django.utils import timezone
    from datetime import timedelta
    
    # Last 24 hours stats
    recent_time = timezone.now() - timedelta(hours=24)
    
    recent_posts = Post.objects.filter(created_at__gte=recent_time).count()
    recent_comments = Comment.objects.filter(created_at__gte=recent_time).count()
    recent_blocked = Comment.objects.filter(
        created_at__gte=recent_time,
        action='block'
    ).count()
    
    return {
        'recent_24h': {
            'posts': recent_posts,
            'comments': recent_comments,
            'blocked_comments': recent_blocked,
            'safety_rate': round((1 - (recent_blocked / max(recent_comments, 1))) * 100, 1)
        }
    }