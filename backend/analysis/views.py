from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Count, Q, Avg
from django.db import models
from django.utils import timezone
from datetime import timedelta
import csv
import io
from .models import CommentAnalysis
from .enhanced_ai_analyzer import EnhancedAIAnalyzer as AIAnalyzer

@api_view(['POST'])
def analyze_comment(request):
    try:
        text = request.data.get('text', '').strip()
        
        if not text:
            return Response(
                {'error': 'Text is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Initialize AI analyzer
        analyzer = AIAnalyzer()
        
        # Analyze the comment
        analysis_result = analyzer.analyze_comment(text)
        
        # Save to database
        comment_analysis = CommentAnalysis.objects.create(
            text=text,
            sentiment=analysis_result['sentiment'],
            toxicity=analysis_result['toxicity'],
            category=analysis_result['category'],
            risk_score=analysis_result['risk_score'],
            action=analysis_result['action'],
            reply_suggestion=analysis_result['reply_suggestion'],
            explanation=analysis_result['explanation'],
            confidence_score=analysis_result.get('confidence_score', 85),
            ai_explanation=analysis_result.get('ai_explanation', ''),
            ai_reply=analysis_result.get('ai_reply', '')
        )
        
        return Response(analysis_result, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
def get_analytics(request):
    try:
        # Get all analyses
        total_comments = CommentAnalysis.objects.count()
        
        if total_comments == 0:
            return Response({
                'total_comments': 0,
                'toxicity_stats': {'safe': 0, 'low': 0, 'medium': 0, 'high': 0},
                'sentiment_stats': {'positive': 0, 'neutral': 0, 'negative': 0},
                'category_stats': {},
                'trend_data': []
            })
        
        # Toxicity statistics
        toxicity_stats = CommentAnalysis.objects.values('toxicity').annotate(
            count=Count('toxicity')
        )
        toxicity_dict = {item['toxicity']: item['count'] for item in toxicity_stats}
        
        # Sentiment statistics
        sentiment_stats = CommentAnalysis.objects.values('sentiment').annotate(
            count=Count('sentiment')
        )
        sentiment_dict = {item['sentiment']: item['count'] for item in sentiment_stats}
        
        # Category statistics
        category_stats = CommentAnalysis.objects.values('category').annotate(
            count=Count('category')
        )
        category_dict = {item['category']: item['count'] for item in category_stats}
        
        # Trend data (last 7 days)
        trend_data = []
        for i in range(7):
            date = timezone.now().date() - timedelta(days=i)
            count = CommentAnalysis.objects.filter(
                created_at__date=date
            ).count()
            toxic_count = CommentAnalysis.objects.filter(
                created_at__date=date,
                toxicity__in=['low', 'medium', 'high']
            ).count()
            trend_data.append({
                'date': date.strftime('%Y-%m-%d'),
                'total': count,
                'toxic': toxic_count,
                'safe': count - toxic_count
            })
        
        # Keyword analysis (most common toxic words)
        keyword_analysis = []
        toxic_comments = CommentAnalysis.objects.filter(
            toxicity__in=['low', 'medium', 'high']
        ).values_list('text', flat=True)
        
        word_freq = {}
        toxic_keywords = ['stupid', 'idiot', 'hate', 'terrible', 'awful', 'horrible', 'disgusting',
                          'worthless', 'moron', 'garbage', 'trash', 'pathetic', 'useless', 'loser']
        
        for comment in toxic_comments:
            for keyword in toxic_keywords:
                if keyword in comment.lower():
                    word_freq[keyword] = word_freq.get(keyword, 0) + 1
        
        keyword_analysis = [
            {'word': word, 'count': count} 
            for word, count in sorted(word_freq.items(), key=lambda x: x[1], reverse=True)[:10]
        ]
        
        # Language distribution from CommentAnalysis
        language_stats = {}
        all_analyses = CommentAnalysis.objects.exclude(detected_languages=[]).values_list('detected_languages', flat=True)
        for langs in all_analyses:
            if isinstance(langs, list):
                for lang in langs:
                    language_stats[lang] = language_stats.get(lang, 0) + 1
        
        # Calculate averages
        avg_risk_score = CommentAnalysis.objects.aggregate(
            avg_score=models.Avg('risk_score')
        )['avg_score'] or 0
        
        safe_count = toxicity_dict.get('safe', 0)
        safety_percentage = round((safe_count / total_comments) * 100, 1) if total_comments > 0 else 0

        return Response({
            'total_comments': total_comments,
            'toxicity_stats': toxicity_dict,
            'sentiment_stats': sentiment_dict,
            'category_stats': category_dict,
            'trend_data': list(reversed(trend_data)),
            'keyword_analysis': keyword_analysis,
            'language_stats': language_stats,
            'avg_risk_score': round(avg_risk_score, 1),
            'safety_percentage': safety_percentage
        })
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
def get_history(request):
    try:
        analyses = CommentAnalysis.objects.all()[:50]  # Last 50 analyses
        
        data = []
        for analysis in analyses:
            data.append({
                'id': analysis.id,
                'text': analysis.text,
                'sentiment': analysis.sentiment,
                'toxicity': analysis.toxicity,
                'category': analysis.category,
                'risk_score': analysis.risk_score,
                'action': analysis.action,
                'created_at': analysis.created_at.strftime('%Y-%m-%d %H:%M:%S')
            })
        
        return Response(data, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['POST'])
def bulk_analyze(request):
    try:
        if 'file' not in request.FILES:
            return Response(
                {'error': 'CSV file is required'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        csv_file = request.FILES['file']
        
        # Read CSV file
        decoded_file = csv_file.read().decode('utf-8')
        csv_data = csv.reader(io.StringIO(decoded_file))
        
        analyzer = AIAnalyzer()
        results = []
        
        for row_num, row in enumerate(csv_data, 1):
            if row and len(row) > 0:
                text = row[0].strip()
                # Skip header row
                if row_num == 1 and text.lower() in ('text', 'comment', 'comments', 'content', 'message'):
                    continue
                if text:
                    analysis_result = analyzer.analyze_comment(text)
                    
                    # Save to database
                    CommentAnalysis.objects.create(
                        text=text,
                        sentiment=analysis_result['sentiment'],
                        toxicity=analysis_result['toxicity'],
                        category=analysis_result['category'],
                        risk_score=analysis_result['risk_score'],
                        action=analysis_result['action'],
                        reply_suggestion=analysis_result['reply_suggestion'],
                        explanation=analysis_result['explanation']
                    )
                    
                    results.append({
                        'row': row_num,
                        'text': text,
                        **analysis_result
                    })
        
        return Response({
            'total_processed': len(results),
            'results': results
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )