from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from django.db.models import Count, Avg, Q
from .models import Post
from comments.models import Comment
from analysis.models import PostAnalysis
from analysis.enhanced_ai_analyzer import EnhancedAIAnalyzer
import json

@api_view(['GET', 'POST', 'DELETE'])
def posts_list(request):
    if request.method == 'DELETE':
        try:
            post_id = request.data.get('post_id')
            username = request.data.get('username')
            
            if not post_id:
                return Response(
                    {'error': 'Post ID is required'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                post = Post.objects.get(id=post_id, is_active=True)
                
                # Check if user owns the post
                if post.user.username != username:
                    return Response(
                        {'error': 'You can only delete your own posts'}, 
                        status=status.HTTP_403_FORBIDDEN
                    )
                
                # Soft delete - mark as inactive
                post.is_active = False
                post.save()
                
                return Response({
                    'success': True,
                    'message': 'Post deleted successfully'
                })
                
            except Post.DoesNotExist:
                return Response(
                    {'error': 'Post not found'}, 
                    status=status.HTTP_404_NOT_FOUND
                )
                
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    elif request.method == 'GET':
        try:
            filter_type = request.GET.get('filter', 'all')
            
            # Get posts with filtering
            posts = Post.objects.filter(is_active=True).annotate(
                comment_count_calc=Count('comments', filter=Q(comments__is_active=True)),
                avg_toxicity=Avg('comments__risk_score', filter=Q(comments__is_active=True))
            ).order_by('-created_at')
            
            # Apply filters
            if filter_type == 'safe':
                posts = posts.filter(content_safety='safe')
            elif filter_type == 'risky':
                posts = posts.exclude(content_safety='safe')
            elif filter_type == 'images':
                posts = posts.filter(media_type__in=['image', 'mixed'])
            elif filter_type == 'videos':
                posts = posts.filter(media_type__in=['video', 'mixed'])
            
            posts = posts[:20]  # Latest 20 posts
            
            posts_data = []
            for post in posts:
                # Get AI analysis
                try:
                    post_analysis = PostAnalysis.objects.get(post=post)
                    ai_analysis = {
                        'overall_risk_level': post_analysis.overall_risk_level,
                        'overall_safety_score': round(post_analysis.overall_safety_score, 1),
                        'confidence_score': round(post_analysis.confidence_score, 1),
                        'explanation': post_analysis.ai_explanation,
                        'text_sentiment': post_analysis.text_sentiment,
                        'media_content_type': post_analysis.media_content_type
                    }
                except PostAnalysis.DoesNotExist:
                    ai_analysis = {
                        'overall_risk_level': 'safe',
                        'overall_safety_score': 95.0,
                        'confidence_score': 85.0,
                        'explanation': 'No analysis available',
                        'text_sentiment': 'neutral',
                        'media_content_type': 'none'
                    }
                
                # Get recent comments for preview
                recent_comments = Comment.objects.filter(
                    post=post, 
                    is_active=True, 
                    is_visible=True
                ).order_by('-created_at')[:3]
                
                comments_data = []
                for comment in recent_comments:
                    comments_data.append({
                        'id': comment.id,
                        'text': comment.text,
                        'user': comment.user.username,
                        'sentiment': comment.sentiment,
                        'toxicity': comment.toxicity,
                        'risk_score': comment.risk_score,
                        'action': comment.action,
                        'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M:%S')
                    })
                
                posts_data.append({
                    'id': post.id,
                    'content': post.content,
                    'user': post.user.username,
                    'media_type': post.media_type,
                    'media_url': post.get_media_url(),
                    'content_safety': post.content_safety,
                    'created_at': post.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'comment_count': post.comment_count or 0,
                    'toxicity_score': round(post.toxicity_score or 0, 1),
                    'relevance_score': round(post.relevance_score or 0, 1),
                    'safety_score': round(100 - (post.toxicity_score or 0), 1),
                    'recent_comments': comments_data,
                    'ai_analysis': ai_analysis
                })
            
            return Response({
                'posts': posts_data,
                'total_count': Post.objects.filter(is_active=True).count(),
                'filter_applied': filter_type
            })
            
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    elif request.method == 'POST':
        try:
            # Handle both form data (with files) and JSON data
            if request.content_type and 'multipart/form-data' in request.content_type:
                content = request.POST.get('content', '').strip()
                username = request.POST.get('username', 'anonymous')
                preferred_language = request.POST.get('preferred_language', 'auto')
                image = request.FILES.get('image')
                video = request.FILES.get('video')
            else:
                content = request.data.get('content', '').strip()
                username = request.data.get('username', 'anonymous')
                preferred_language = request.data.get('preferred_language', 'auto')
                image = None
                video = None
            
            # Determine media type
            media_type = 'text'
            if image and video:
                media_type = 'mixed'
            elif image:
                media_type = 'image'
            elif video:
                media_type = 'video'
            elif content and (image or video):
                media_type = 'mixed'
            
            # Get or create user
            user, created = User.objects.get_or_create(
                username=username,
                defaults={'email': f'{username}@example.com'}
            )
            
            # Create post
            post = Post.objects.create(
                user=user,
                content=content,
                media_type=media_type,
                image=image,
                video=video
            )
            
            # Store preferred language in post metadata
            if hasattr(post, 'metadata'):
                post.metadata = json.dumps({'preferred_language': preferred_language})
                post.save()
            
            # AI Analysis
            analyzer = EnhancedAIAnalyzer()
            analysis_result = analyzer.analyze_post_content(post)
            
            # Create PostAnalysis record
            post_analysis = PostAnalysis.objects.create(
                post=post,
                text_sentiment=analysis_result['text_analysis'].get('sentiment', 'neutral'),
                text_toxicity_score=analysis_result['text_analysis'].get('toxicity_score', 0),
                text_risk_level=analysis_result['text_analysis'].get('risk_level', 'safe'),
                media_safety_score=analysis_result['media_analysis'].get('safety_score', 100),
                media_content_type=analysis_result['media_analysis'].get('content_type', 'none'),
                media_risk_level=analysis_result['media_analysis'].get('risk_level', 'safe'),
                overall_safety_score=analysis_result['overall_analysis']['overall_safety_score'],
                overall_risk_level=analysis_result['overall_analysis']['overall_risk_level'],
                confidence_score=analysis_result['overall_analysis']['confidence_score'],
                analysis_data=analysis_result,
                ai_explanation=analysis_result['ai_explanation']
            )
            
            # Update post content safety based on analysis
            if analysis_result['overall_analysis']['overall_risk_level'] == 'blocked':
                post.content_safety = 'blocked'
                post.is_active = False
            elif analysis_result['overall_analysis']['overall_risk_level'] == 'warning':
                post.content_safety = 'warning'
            else:
                post.content_safety = 'safe'
            
            post.save()
            
            return Response({
                'id': post.id,
                'content': post.content,
                'user': post.user.username,
                'media_type': post.media_type,
                'media_url': post.get_media_url(),
                'content_safety': post.content_safety,
                'created_at': post.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                'comment_count': 0,
                'toxicity_score': 0,
                'relevance_score': 0,
                'safety_score': round(analysis_result['overall_analysis']['overall_safety_score'], 1),
                'ai_analysis': {
                    'overall_risk_level': analysis_result['overall_analysis']['overall_risk_level'],
                    'overall_safety_score': round(analysis_result['overall_analysis']['overall_safety_score'], 1),
                    'confidence_score': round(analysis_result['overall_analysis']['confidence_score'], 1),
                    'explanation': analysis_result['ai_explanation'],
                    'text_sentiment': analysis_result['text_analysis'].get('sentiment', 'neutral'),
                    'media_content_type': analysis_result['media_analysis'].get('content_type', 'none'),
                    'detected_languages': analysis_result['text_analysis'].get('detected_languages', ['english']),
                    'language_breakdown': analysis_result['text_analysis'].get('language_breakdown', {}),
                    'preferred_language': preferred_language
                }
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

@api_view(['GET'])
def post_detail(request, post_id):
    try:
        post = Post.objects.get(id=post_id, is_active=True)
        
        # Get all comments for this post
        comments = Comment.objects.filter(
            post=post, 
            is_active=True
        ).order_by('-created_at')
        
        comments_data = []
        for comment in comments:
            comments_data.append({
                'id': comment.id,
                'text': comment.text,
                'user': comment.user.username,
                'sentiment': comment.sentiment,
                'toxicity': comment.toxicity,
                'category': comment.category,
                'risk_score': comment.risk_score,
                'action': comment.action,
                'ai_explanation': comment.ai_explanation,
                'reply_suggestion': comment.reply_suggestion,
                'confidence_score': comment.confidence_score,
                'is_visible': comment.is_visible,
                'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        post_data = {
            'id': post.id,
            'content': post.content,
            'user': post.user.username,
            'created_at': post.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            'comment_count': post.comment_count,
            'toxicity_score': post.toxicity_score,
            'safety_score': round(100 - post.toxicity_score, 1),
            'comments': comments_data
        }
        
        return Response(post_data)
        
    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )