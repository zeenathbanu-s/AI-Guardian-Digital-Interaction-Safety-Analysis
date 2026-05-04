from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from django.utils import timezone
from posts.models import Post
from .models import Comment, CommentModerationLog
from analysis.enhanced_ai_analyzer import EnhancedAIAnalyzer
from analysis.models import PostAnalysis
import json

@api_view(['GET', 'DELETE'])
def comments_list(request, post_id):
    """Get all comments for a specific post - show ALL comments with moderation status"""
    if request.method == 'DELETE':
        try:
            comment_id = request.data.get('comment_id')
            username = request.data.get('username')
            
            if not comment_id:
                return Response(
                    {'error': 'Comment ID is required'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                comment = Comment.objects.get(id=comment_id, is_active=True)
                
                # Check if user owns the comment
                if comment.user.username != username:
                    return Response(
                        {'error': 'You can only delete your own comments'}, 
                        status=status.HTTP_403_FORBIDDEN
                    )
                
                # Soft delete - mark as inactive
                comment.is_active = False
                comment.save()
                
                # Update post comment count
                comment.post.update_comment_count()
                
                return Response({
                    'success': True,
                    'message': 'Comment deleted successfully'
                })
                
            except Comment.DoesNotExist:
                return Response(
                    {'error': 'Comment not found'}, 
                    status=status.HTTP_404_NOT_FOUND
                )
                
        except Exception as e:
            return Response(
                {'error': str(e)}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    elif request.method == 'GET':
        try:
            post = Post.objects.get(id=post_id, is_active=True)
            
            # Get ALL comments (including blocked ones) - let UI handle display
            comments = Comment.objects.filter(post=post, is_active=True).order_by('-created_at')
            
            comments_data = []
            for comment in comments:
                # Get enhanced analysis data if available
                try:
                    from analysis.models import CommentAnalysis
                    comment_analysis = CommentAnalysis.objects.filter(text=comment.text).order_by('-created_at').first()
                    if comment_analysis:
                        relevance_data = {
                            'relevance_score': comment_analysis.relevance_score,
                            'relevance_level': comment_analysis.relevance_level,
                            'sentiment_match': comment_analysis.sentiment_match,
                            'detected_languages': comment_analysis.detected_languages or ['english'],
                            'language_breakdown': comment_analysis.language_breakdown or {},
                            'preferred_language': comment_analysis.preferred_language or 'auto',
                        }
                    else:
                        relevance_data = {
                            'relevance_score': 75.0,
                            'relevance_level': 'relevant',
                            'sentiment_match': True,
                            'detected_languages': ['english'],
                            'language_breakdown': {},
                            'preferred_language': 'auto',
                        }
                except Exception:
                    relevance_data = {
                        'relevance_score': 75.0,
                        'relevance_level': 'relevant',
                        'sentiment_match': True,
                        'detected_languages': ['english'],
                        'language_breakdown': {},
                        'preferred_language': 'auto',
                    }
                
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
                    'is_moderated': comment.is_moderated,
                    'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                    'moderation_status': _get_moderation_status(comment),
                    'relevance_analysis': relevance_data,
                    'relevance_score': relevance_data.get('relevance_score', 75),
                    'multilingual_info': {
                        'detected_languages': relevance_data.get('detected_languages', ['english']),
                        'language_breakdown': relevance_data.get('language_breakdown', {}),
                        'preferred_language': relevance_data.get('preferred_language', 'auto'),
                        'is_multilingual': len(relevance_data.get('detected_languages', ['english'])) > 1
                    },
                    'display_mode': _get_display_mode(comment)
                })
            
            return Response({
                'post_id': post.id,
                'comments': comments_data,
                'total_count': comments.count(),
                'visible_count': comments.filter(is_visible=True).count(),
                'blocked_count': comments.filter(action='block').count(),
                'warned_count': comments.filter(action='warn').count()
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

@api_view(['POST'])
def create_comment(request):
    """Create a new comment - ALWAYS save to database, apply moderation after saving"""
    try:
        # Extract data
        post_id = request.data.get('post_id')
        text = request.data.get('text', '').strip()
        username = request.data.get('username', 'anonymous')
        preferred_language = request.data.get('preferred_language', 'auto')
        
        if not post_id or not text:
            return Response(
                {'error': 'Post ID and text are required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get post
        try:
            post = Post.objects.get(id=post_id, is_active=True)
        except Post.DoesNotExist:
            return Response(
                {'error': 'Post not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Get or create user
        user, created = User.objects.get_or_create(
            username=username,
            defaults={'email': f'{username}@example.com'}
        )
        
        # STEP 1: ALWAYS CREATE AND SAVE COMMENT FIRST (before AI analysis)
        comment = Comment.objects.create(
            post=post,
            user=user,
            text=text,
            sentiment='neutral',
            toxicity='safe',
            category='general',
            risk_score=0,
            action='allow',
            ai_explanation='Analyzing...',
            reply_suggestion='',
            confidence_score=85,
            is_moderated=False,
            is_visible=True,
            moderated_at=None
        )
        
        # STEP 2: PERFORM AI ANALYSIS (pure Python - very fast)
        analyzer = EnhancedAIAnalyzer()
        
        # Get post analysis for relevance checking (use cached post content)
        post_media_analysis = None
        try:
            post_analysis = PostAnalysis.objects.only('analysis_data').get(post=post)
            post_media_analysis = post_analysis.analysis_data.get('media_analysis', {})
        except PostAnalysis.DoesNotExist:
            pass
        
        # Analyze comment - instant (0.001s)
        ai_result = analyzer.analyze_comment_with_relevance(
            text, 
            post.content or '', 
            post_media_analysis
        )
        
        # STEP 3: UPDATE COMMENT WITH AI RESULTS (but keep it saved)
        comment.sentiment = ai_result.get('sentiment', 'neutral')
        comment.toxicity = ai_result.get('toxicity', 'safe')
        comment.category = ai_result.get('category', 'safe')
        comment.risk_score = ai_result.get('risk_score', 0)
        comment.action = _determine_enhanced_action(ai_result)
        comment.ai_explanation = ai_result.get('enhanced_explanation', ai_result.get('explanation', ''))
        comment.reply_suggestion = ai_result.get('reply_suggestion', '')
        comment.confidence_score = ai_result.get('confidence_score', 85)
        comment.is_moderated = True
        comment.moderated_at = timezone.now()
        
        # STEP 4: APPLY MODERATION RULES (but keep comment in database)
        if comment.action == 'block':
            # High-risk: Mark as blocked but keep in database
            comment.is_visible = False  # Hide from normal view
        elif comment.action == 'warn':
            # Medium-risk: Keep visible but flagged
            comment.is_visible = True
        else:
            # Low-risk: Normal visibility
            comment.is_visible = True
        
        # Save updated comment
        comment.save()
        
        # Store enhanced analysis data with multilingual information
        try:
            from analysis.models import CommentAnalysis
            CommentAnalysis.objects.create(
                text=text,
                sentiment=ai_result.get('sentiment', 'neutral'),
                toxicity=ai_result.get('toxicity', 'safe'),
                category=ai_result.get('category', 'general'),
                risk_score=ai_result.get('risk_score', 0),
                action=comment.action,
                reply_suggestion=ai_result.get('reply_suggestion', ''),
                explanation=ai_result.get('enhanced_explanation', ''),
                confidence_score=ai_result.get('confidence_score', 85),
                ai_explanation=ai_result.get('enhanced_explanation', ''),
                relevance_score=ai_result.get('relevance_score', 75.0),
                relevance_level=ai_result.get('relevance_level', 'relevant'),
                sentiment_match=ai_result.get('sentiment_match', True),
                ai_explanation_data=ai_result.get('ai_explanation_data', {}),
                detected_languages=ai_result.get('detected_languages', ['english']),
                language_breakdown=ai_result.get('language_breakdown', {}),
                preferred_language=preferred_language
            )
        except Exception as analysis_err:
            # Log but don't fail — comment is already saved
            print(f"CommentAnalysis save error (non-critical): {analysis_err}")
        
        # Log moderation action (async-safe, non-blocking)
        try:
            CommentModerationLog.objects.create(
                comment=comment,
                action_taken=comment.action,
                reason=comment.ai_explanation[:500] if comment.ai_explanation else '',
                ai_confidence=comment.confidence_score
            )
        except Exception:
            pass
        
        # Update post stats
        post.update_comment_count()
        post.update_relevance_score()
        
        # Update user stats
        _update_user_moderation_stats(user)
        
        # STEP 5: ALWAYS RETURN SUCCESS (comment is saved regardless of moderation)
        response_data = {
            'success': True,
            'message': 'Comment posted successfully',
            'id': comment.id,
            'text': comment.text,
            'user': comment.user.username,
            'post_id': comment.post.id,
            'sentiment': comment.sentiment,
            'toxicity': comment.toxicity,
            'category': comment.category,
            'risk_score': comment.risk_score,
            'action': comment.action,
            'ai_explanation': comment.ai_explanation,
            'reply_suggestion': comment.reply_suggestion,
            'confidence_score': comment.confidence_score,
            'is_visible': comment.is_visible,
            'is_moderated': comment.is_moderated,
            'created_at': comment.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            'moderation_status': _get_moderation_status(comment),
            'relevance_analysis': {
                'relevance_score': ai_result.get('relevance_score', 75.0),
                'relevance_level': ai_result.get('relevance_level', 'relevant'),
                'sentiment_match': ai_result.get('sentiment_match', True),
                'post_sentiment': ai_result.get('post_sentiment', 'neutral'),
                'common_keywords': ai_result.get('common_keywords', [])
            },
            'enhanced_insights': {
                'is_contextually_relevant': ai_result.get('relevance_score', 75) >= 40,
                'sentiment_appropriate': ai_result.get('sentiment_match', True),
                'overall_quality_score': _calculate_quality_score(ai_result)
            },
            'multilingual_info': {
                'detected_languages': ai_result.get('detected_languages', ['english']),
                'language_breakdown': ai_result.get('language_breakdown', {}),
                'preferred_language': preferred_language,
                'is_multilingual': len(ai_result.get('detected_languages', ['english'])) > 1
            }
        }
        
        # ALWAYS return 201 Created - comment is saved regardless of moderation result
        return Response(response_data, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        # Even on error, try to save a basic comment if possible
        try:
            if 'post' in locals() and 'user' in locals() and 'text' in locals():
                error_comment = Comment.objects.create(
                    post=post,
                    user=user,
                    text=text,
                    sentiment='neutral',
                    toxicity='safe',
                    category='error',
                    risk_score=0,
                    action='allow',
                    ai_explanation=f'Error during analysis: {str(e)}',
                    reply_suggestion='',
                    confidence_score=50,
                    is_moderated=True,
                    is_visible=True,
                    moderated_at=timezone.now()
                )
                
                return Response({
                    'success': True,
                    'message': 'Comment posted (analysis error occurred)',
                    'id': error_comment.id,
                    'text': error_comment.text,
                    'user': error_comment.user.username,
                    'post_id': error_comment.post.id,
                    'action': 'allow',
                    'moderation_status': {
                        'status': 'approved',
                        'message': 'Comment approved (analysis pending)',
                        'color': 'blue',
                        'icon': '⏳'
                    }
                }, status=status.HTTP_201_CREATED)
        except:
            pass
        
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

def _determine_enhanced_action(ai_result):
    """Enhanced action determination considering relevance"""
    risk_score = ai_result.get('risk_score', 0)
    relevance_score = ai_result.get('relevance_score', 75)
    sentiment_match = ai_result.get('sentiment_match', True)
    
    # High risk always blocks
    if risk_score >= 70:
        return 'block'
    
    # Medium risk with poor relevance gets warned
    if risk_score >= 40:
        if relevance_score < 30 or not sentiment_match:
            return 'warn'
        return 'warn'
    
    # Low risk but very poor relevance gets warned
    if relevance_score < 20 and not sentiment_match:
        return 'warn'
    
    return 'allow'

def _calculate_quality_score(ai_result):
    """Calculate overall comment quality score"""
    risk_score = ai_result.get('risk_score', 0)
    relevance_score = ai_result.get('relevance_score', 75)
    sentiment_match = ai_result.get('sentiment_match', True)
    
    # Base quality from safety (inverse of risk)
    safety_quality = 100 - risk_score
    
    # Relevance contribution
    relevance_quality = relevance_score
    
    # Sentiment match bonus
    sentiment_bonus = 10 if sentiment_match else -10
    
    # Weighted average
    quality_score = (safety_quality * 0.5) + (relevance_quality * 0.4) + sentiment_bonus
    
    return max(0, min(100, round(quality_score, 1)))

def _get_moderation_status(comment):
    """Get human-readable moderation status"""
    if comment.action == 'block':
        return {
            'status': 'blocked',
            'message': 'Comment blocked by AI moderation',
            'color': 'red',
            'icon': '🚫'
        }
    elif comment.action == 'warn':
        return {
            'status': 'warned',
            'message': 'Comment flagged for review',
            'color': 'yellow',
            'icon': '⚠️'
        }
    else:
        return {
            'status': 'approved',
            'message': 'Comment approved',
            'color': 'green',
            'icon': '✅'
        }

def _get_display_mode(comment):
    """Get display mode for UI rendering"""
    if comment.action == 'block':
        return {
            'mode': 'blocked',
            'show_content': False,
            'blur_content': True,
            'show_warning': True,
            'warning_text': 'This comment was blocked by AI moderation',
            'css_class': 'comment-blocked'
        }
    elif comment.action == 'warn':
        return {
            'mode': 'warned',
            'show_content': True,
            'blur_content': False,
            'show_warning': True,
            'warning_text': 'This comment was flagged for review',
            'css_class': 'comment-warned'
        }
    else:
        return {
            'mode': 'normal',
            'show_content': True,
            'blur_content': False,
            'show_warning': False,
            'warning_text': '',
            'css_class': 'comment-normal'
        }

def _update_user_moderation_stats(user):
    """Update user moderation statistics"""
    from feed.models import UserModerationStats
    
    try:
        stats, created = UserModerationStats.objects.get_or_create(user=user)
        stats.update_stats()
    except:
        pass  # Handle gracefully if UserModerationStats doesn't exist

@api_view(['GET'])
def moderation_stats(request):
    """Get overall moderation statistics"""
    try:
        from django.db.models import Count, Avg
        
        # Overall stats
        total_comments = Comment.objects.filter(is_moderated=True).count()
        
        action_stats = Comment.objects.filter(is_moderated=True).values('action').annotate(
            count=Count('action')
        )
        
        toxicity_stats = Comment.objects.filter(is_moderated=True).values('toxicity').annotate(
            count=Count('toxicity')
        )
        
        # Recent activity (last 24 hours)
        from datetime import timedelta
        recent_time = timezone.now() - timedelta(hours=24)
        recent_comments = Comment.objects.filter(
            is_moderated=True,
            created_at__gte=recent_time
        ).count()
        
        # Average scores
        avg_risk = Comment.objects.filter(is_moderated=True).aggregate(
            avg_risk=Avg('risk_score')
        )['avg_risk'] or 0
        
        avg_confidence = Comment.objects.filter(is_moderated=True).aggregate(
            avg_confidence=Avg('confidence_score')
        )['avg_confidence'] or 0
        
        return Response({
            'total_comments': total_comments,
            'recent_comments_24h': recent_comments,
            'avg_risk_score': round(avg_risk, 1),
            'avg_confidence': round(avg_confidence, 1),
            'action_distribution': {item['action']: item['count'] for item in action_stats},
            'toxicity_distribution': {item['toxicity']: item['count'] for item in toxicity_stats},
            'safety_rate': round((1 - (avg_risk / 100)) * 100, 1) if avg_risk else 100
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )