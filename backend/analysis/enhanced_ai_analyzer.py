"""
Enhanced AI Comment Analyzer with Multimedia Support
Provides comprehensive analysis of text content, multimedia posts, and comment relevance
"""

import re
import json
from typing import Dict, Any, List, Tuple

# Import multilingual analyzer
from .multilingual_analyzer import MultilingualAIAnalyzer

# Try to import multimedia analyzer, fallback if not available
try:
    from .multimedia_analyzer import MultimediaAIAnalyzer
    MULTIMEDIA_AVAILABLE = True
except ImportError:
    MULTIMEDIA_AVAILABLE = False
    class MultimediaAIAnalyzer:
        def analyze_text_content(self, text):
            return {'sentiment': 'neutral', 'toxicity_score': 0, 'risk_level': 'safe', 'confidence': 95}
        def analyze_comment_relevance(self, comment_text, post_content, post_media_analysis=None):
            return {'relevance_score': 75, 'relevance_level': 'relevant', 'confidence': 85, 'common_keywords': []}

class EnhancedAIAnalyzer:
    """Enhanced AI analyzer with multimedia support and multilingual capabilities"""
    
    def __init__(self):
        self.multimedia_analyzer = MultimediaAIAnalyzer()
        self.multilingual_analyzer = MultilingualAIAnalyzer()
        
        # Keep existing toxic keywords for backward compatibility
        self.toxic_keywords = {
            'hate_speech': {
                'keywords': ['hate', 'racist', 'nazi', 'terrorist', 'kill', 'murder', 'genocide'],
                'severity': 10
            },
            'harassment': {
                'keywords': ['stupid', 'idiot', 'loser', 'worthless', 'pathetic', 'disgusting', 'moron'],
                'severity': 7
            },
            'sexual_content': {
                'keywords': ['sexy', 'nude', 'porn', 'sexual', 'explicit', 'nsfw'],
                'severity': 8
            },
            'violence': {
                'keywords': ['fight', 'punch', 'attack', 'violence', 'blood', 'weapon', 'hurt'],
                'severity': 9
            },
            'spam': {
                'keywords': ['click here', 'buy now', 'free money', 'win prize', 'urgent', 'limited time'],
                'severity': 5
            }
        }
        
        # Positive and negative sentiment indicators (English only for backward compatibility)
        self.positive_words = [
            'good', 'great', 'awesome', 'love', 'amazing', 'excellent', 'wonderful',
            'fantastic', 'brilliant', 'perfect', 'beautiful', 'incredible', 'outstanding',
            'happy', 'joy', 'nice', 'best', 'superb', 'cool', 'helpful', 'thanks',
            'thank', 'appreciate', 'glad', 'pleased', 'enjoy', 'like', 'impressive',
            'congrats', 'congratulations', 'proud', 'excited', 'useful', 'interesting',
            'informative', 'support', 'agree', 'well', 'positive', 'love'
        ]
        
        self.negative_words = [
            'bad', 'terrible', 'awful', 'hate', 'horrible', 'disgusting', 'worst',
            'pathetic', 'useless', 'stupid', 'annoying', 'frustrating', 'disappointing',
            'ugly', 'boring', 'waste', 'poor', 'wrong', 'fail', 'failed', 'failure',
            'sad', 'angry', 'upset', 'mad', 'furious', 'ridiculous', 'nonsense',
            'trash', 'garbage', 'rubbish', 'dumb', 'idiot', 'fool', 'dislike',
            'disagree', 'problem', 'issue', 'broken', 'sucks', 'suck', 'lame',
            'weak', 'negative', 'not good', 'not great', 'not helpful'
        ]
    
    def analyze_post_content(self, post) -> Dict[str, Any]:
        """Comprehensive analysis of post content including multimedia and multilingual support"""
        analysis_result = {
            'text_analysis': {},
            'media_analysis': {},
            'overall_analysis': {},
            'ai_explanation': '',
            'confidence_score': 95.0
        }
        
        # Analyze text content with multilingual support
        if post.content and post.content.strip():
            multilingual_result = self.multilingual_analyzer.analyze_multilingual_content(post.content)
            
            # Extract multilingual analysis results
            analysis_result['text_analysis'] = {
                'sentiment': multilingual_result.get('sentiment', 'neutral'),
                'toxicity': multilingual_result.get('toxicity', 'safe'),
                'category': multilingual_result.get('category', 'safe'),
                'risk_level': 'safe' if multilingual_result.get('risk_score', 0) < 40 else 'warning' if multilingual_result.get('risk_score', 0) < 70 else 'blocked',
                'toxicity_score': multilingual_result.get('risk_score', 0),
                'confidence': multilingual_result.get('confidence_score', 95),
                'detected_languages': multilingual_result.get('detected_languages', ['english']),
                'language_breakdown': multilingual_result.get('language_breakdown', {}),
                'explanation': multilingual_result.get('explanation', 'Content analyzed successfully')
            }
        else:
            # Default analysis for empty content
            analysis_result['text_analysis'] = {
                'sentiment': 'neutral',
                'toxicity': 'safe',
                'category': 'empty',
                'risk_level': 'safe',
                'toxicity_score': 0,
                'confidence': 95,
                'detected_languages': ['english'],
                'language_breakdown': {},
                'explanation': 'No text content to analyze'
            }
        
        # Analyze media content
        media_analysis = {'risk_level': 'safe', 'safety_score': 100}
        
        if post.image:
            try:
                image_path = post.image.path
                media_analysis = self.multimedia_analyzer.analyze_image_content(image_path)
            except:
                media_analysis = {
                    'content_type': 'image',
                    'safety_score': 70,
                    'risk_level': 'warning',
                    'confidence': 60,
                    'explanation': 'Could not fully analyze image content'
                }
        
        elif post.video:
            try:
                video_path = post.video.path
                media_analysis = self.multimedia_analyzer.analyze_video_content(video_path)
            except:
                media_analysis = {
                    'content_type': 'video',
                    'safety_score': 70,
                    'risk_level': 'warning',
                    'confidence': 60,
                    'explanation': 'Could not fully analyze video content'
                }
        
        analysis_result['media_analysis'] = media_analysis
        
        # Calculate overall analysis
        text_risk_score = self._risk_level_to_score(analysis_result['text_analysis'].get('risk_level', 'safe'))
        media_risk_score = 100 - media_analysis.get('safety_score', 100)
        
        # Weighted overall score (text 60%, media 40%)
        overall_risk_score = (text_risk_score * 0.6) + (media_risk_score * 0.4)
        overall_safety_score = 100 - overall_risk_score
        
        if overall_risk_score >= 70:
            overall_risk_level = 'blocked'
        elif overall_risk_score >= 40:
            overall_risk_level = 'warning'
        else:
            overall_risk_level = 'safe'
        
        analysis_result['overall_analysis'] = {
            'overall_safety_score': overall_safety_score,
            'overall_risk_level': overall_risk_level,
            'confidence_score': min(
                analysis_result['text_analysis'].get('confidence', 95),
                media_analysis.get('confidence', 95)
            )
        }
        
        # Generate comprehensive explanation with multilingual info
        analysis_result['ai_explanation'] = self._generate_multilingual_post_explanation(
            analysis_result['text_analysis'],
            media_analysis,
            analysis_result['overall_analysis']
        )
        
        return analysis_result
    
    def analyze_comment_with_relevance(self, comment_text: str, post_content: str = '', post_media_analysis: Dict = None) -> Dict[str, Any]:
        """Enhanced comment analysis including relevance to post"""
        
        # Basic comment analysis
        basic_analysis = self.analyze_comment(comment_text)
        
        # Relevance analysis
        relevance_analysis = self.multimedia_analyzer.analyze_comment_relevance(
            comment_text, post_content, post_media_analysis
        )
        
        # Sentiment matching analysis
        post_sentiment = self._detect_sentiment(post_content) if post_content else 'neutral'
        comment_sentiment = basic_analysis.get('sentiment', 'neutral')
        
        sentiment_match = self._check_sentiment_match(post_sentiment, comment_sentiment)
        
        # Enhanced explanation with relevance
        enhanced_explanation = self._generate_enhanced_comment_explanation(
            basic_analysis, relevance_analysis, sentiment_match, post_sentiment, comment_sentiment
        )
        
        # Combine all analysis results
        enhanced_analysis = {
            **basic_analysis,
            'relevance_score': relevance_analysis['relevance_score'],
            'relevance_level': relevance_analysis['relevance_level'],
            'sentiment_match': sentiment_match,
            'post_sentiment': post_sentiment,
            'common_keywords': relevance_analysis.get('common_keywords', []),
            'enhanced_explanation': enhanced_explanation,
            'ai_explanation_data': {
                'basic_analysis': basic_analysis,
                'relevance_analysis': relevance_analysis,
                'sentiment_match': sentiment_match
            }
        }
        
        return enhanced_analysis
    
    def _generate_multilingual_post_explanation(self, text_analysis: Dict, media_analysis: Dict, overall_analysis: Dict) -> str:
        """Generate comprehensive explanation for post analysis including multilingual info"""
        explanation_parts = []
        
        # Text analysis explanation
        if text_analysis.get('detected_languages'):
            languages = text_analysis['detected_languages']
            if len(languages) > 1:
                explanation_parts.append(f"Multilingual content detected in {', '.join(languages)}.")
            else:
                explanation_parts.append(f"Content analyzed in {languages[0]}.")
        
        # Sentiment and toxicity
        sentiment = text_analysis.get('sentiment', 'neutral')
        toxicity = text_analysis.get('toxicity', 'safe')
        
        explanation_parts.append(f"Text sentiment: {sentiment}, toxicity level: {toxicity}.")
        
        # Media analysis
        if media_analysis.get('content_type') != 'none':
            media_safety = media_analysis.get('safety_score', 100)
            explanation_parts.append(f"Media content safety score: {media_safety}/100.")
        
        # Overall assessment
        risk_level = overall_analysis.get('overall_risk_level', 'safe')
        confidence = overall_analysis.get('confidence_score', 95)
        
        explanation_parts.append(f"Overall assessment: {risk_level} (confidence: {confidence}%).")
        
        return " ".join(explanation_parts)
    
    def _generate_multilingual_reply_suggestion(self, sentiment: str, toxicity: str, detected_languages: List[str], original_text: str) -> str:
        """Generate reply suggestions in appropriate language"""
        
        # Determine primary language
        primary_lang = detected_languages[0] if detected_languages else 'english'
        
        # Reply suggestions by language and sentiment
        reply_suggestions = {
            'english': {
                'positive': ['Thank you for your positive feedback!', 'Great to hear your thoughts!', 'Appreciate your input!'],
                'negative': ['Thank you for sharing your concerns.', 'We appreciate your feedback.', 'Thanks for letting us know.'],
                'neutral': ['Thank you for your comment!', 'Thanks for engaging!', 'Appreciate your participation!']
            },
            'hindi': {
                'positive': ['आपकी सकारात्मक प्रतिक्रिया के लिए धन्यवाद!', 'आपके विचार सुनकर खुशी हुई!', 'आपके योगदान की सराहना करते हैं!'],
                'negative': ['आपकी चिंताओं को साझा करने के लिए धन्यवाद।', 'आपकी प्रतिक्रिया की सराहना करते हैं।', 'बताने के लिए धन्यवाद।'],
                'neutral': ['आपकी टिप्पणी के लिए धन्यवाद!', 'भाग लेने के लिए धन्यवाद!', 'आपकी सहभागिता की सराहना करते हैं!']
            },
            'kannada': {
                'positive': ['ನಿಮ್ಮ ಧನಾತ್ಮಕ ಪ್ರತಿಕ್ರಿಯೆಗೆ ಧನ್ಯವಾದಗಳು!', 'ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ಕೇಳಿ ಸಂತೋಷವಾಯಿತು!', 'ನಿಮ್ಮ ಕೊಡುಗೆಯನ್ನು ಪ್ರಶಂಸಿಸುತ್ತೇವೆ!'],
                'negative': ['ನಿಮ್ಮ ಕಾಳಜಿಗಳನ್ನು ಹಂಚಿಕೊಂಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು।', 'ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಪ್ರಶಂಸಿಸುತ್ತೇವೆ।', 'ತಿಳಿಸಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು।'],
                'neutral': ['ನಿಮ್ಮ ಕಾಮೆಂಟ್‌ಗೆ ಧನ್ಯವಾದಗಳು!', 'ಭಾಗವಹಿಸಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು!', 'ನಿಮ್ಮ ಸಹಭಾಗಿತ್ವವನ್ನು ಪ್ರಶಂಸಿಸುತ್ತೇವೆ!']
            },
            'tamil': {
                'positive': ['உங்கள் நேர்மறையான கருத்துக்கு நன்றி!', 'உங்கள் எண்ணங்களைக் கேட்டு மகிழ்ச்சி!', 'உங்கள் பங்களிப்பை பாராட்டுகிறோம்!'],
                'negative': ['உங்கள் கவலைகளைப் பகிர்ந்ததற்கு நன்றி।', 'உங்கள் கருத்துக்களை பாராட்டுகிறோம்।', 'தெரிவித்ததற்கு நன்றி।'],
                'neutral': ['உங்கள் கருத்துக்கு நன்றி!', 'பங்கேற்றதற்கு நன்றி!', 'உங்கள் பங்கேற்பை பாராட்டுகிறோம்!']
            },
            'telugu': {
                'positive': ['మీ సానుకూల స్పందనకు ధన్యవాదాలు!', 'మీ ఆలోచనలు వినడం ఆనందంగా ఉంది!', 'మీ సహకారాన్ని అభినందిస్తున్నాము!'],
                'negative': ['మీ ఆందోళనలను పంచుకున్నందుకు ధన్యవాదాలు।', 'మీ స్పందనను అభినందిస్తున్నాము।', 'తెలియజేసినందుకు ధన్యవాదాలు।'],
                'neutral': ['మీ వ్యాఖ్యకు ధన్యవాదాలు!', 'పాల్గొన్నందుకు ధన్యవాదాలు!', 'మీ భాగస్వామ్యాన్ని అభినందిస్తున్నాము!']
            },
            'bengali': {
                'positive': ['আপনার ইতিবাচক মতামতের জন্য ধন্যবাদ!', 'আপনার চিন্তাভাবনা শুনে ভালো লাগলো!', 'আপনার অবদানের প্রশংসা করি!'],
                'negative': ['আপনার উদ্বেগ শেয়ার করার জন্য ধন্যবাদ।', 'আপনার মতামতের প্রশংসা করি।', 'জানানোর জন্য ধন্যবাদ।'],
                'neutral': ['আপনার মন্তব্যের জন্য ধন্যবাদ!', 'অংশগ্রহণের জন্য ধন্যবাদ!', 'আপনার অংশগ্রহণের প্রশংসা করি!']
            }
        }
        
        # Get suggestions for the primary language, fallback to English
        lang_suggestions = reply_suggestions.get(primary_lang, reply_suggestions['english'])
        sentiment_suggestions = lang_suggestions.get(sentiment, lang_suggestions['neutral'])
        
        # Return a random suggestion
        import random
        return random.choice(sentiment_suggestions)
    
    def analyze_comment(self, text: str) -> Dict[str, Any]:
        """Enhanced comment analysis with multilingual support"""
        if not text or not text.strip():
            return {
                'sentiment': 'neutral',
                'toxicity': 'safe',
                'category': 'empty',
                'risk_score': 0,
                'action': 'allow',
                'reply_suggestion': 'Thank you for your engagement!',
                'explanation': 'Empty comment - no analysis needed',
                'confidence_score': 95,
                'detected_languages': ['english'],
                'multilingual_analysis': False
            }
        
        # Use multilingual analyzer for comprehensive analysis
        multilingual_result = self.multilingual_analyzer.analyze_multilingual_content(text)
        
        # Generate reply suggestion based on multilingual analysis
        reply_suggestion = self._generate_multilingual_reply_suggestion(
            multilingual_result['sentiment'], 
            multilingual_result['toxicity'], 
            multilingual_result['detected_languages'],
            text
        )
        
        # Convert to expected format
        return {
            'sentiment': multilingual_result['sentiment'],
            'toxicity': multilingual_result['toxicity'],
            'category': multilingual_result['category'],
            'risk_score': multilingual_result['risk_score'],
            'action': multilingual_result['action'],
            'reply_suggestion': reply_suggestion,
            'explanation': multilingual_result['explanation'],
            'confidence_score': multilingual_result['confidence_score'],
            'detected_keywords': multilingual_result.get('detected_keywords', []),
            'detected_languages': multilingual_result['detected_languages'],
            'language_breakdown': multilingual_result.get('language_breakdown', {}),
            'multilingual_analysis': True
        }
    
    def _detect_sentiment(self, text: str) -> str:
        """Detect sentiment of text using word boundary matching"""
        text_lower = text.lower()
        words = re.findall(r'\b\w+\b', text_lower)
        
        positive_count = sum(1 for word in self.positive_words if word in words)
        negative_count = sum(1 for word in self.negative_words if word in words)
        
        if positive_count > negative_count:
            return 'positive'
        elif negative_count > positive_count:
            return 'negative'
        else:
            return 'neutral'
    
    def _detect_toxicity(self, text: str) -> Dict[str, Any]:
        """Enhanced toxicity detection"""
        text_lower = text.lower()
        detected_categories = []
        detected_keywords = []
        max_severity = 0
        
        for category, info in self.toxic_keywords.items():
            for keyword in info['keywords']:
                if keyword in text_lower:
                    detected_categories.append(category)
                    detected_keywords.append(keyword)
                    max_severity = max(max_severity, info['severity'])
        
        if max_severity >= 8:
            level = 'high'
        elif max_severity >= 5:
            level = 'medium'
        elif max_severity > 0:
            level = 'low'
        else:
            level = 'safe'
        
        primary_category = detected_categories[0] if detected_categories else 'general'
        
        return {
            'level': level,
            'category': primary_category,
            'severity': max_severity,
            'detected_categories': list(set(detected_categories)),
            'detected_keywords': list(set(detected_keywords))
        }
    
    def _calculate_risk_score(self, text: str, sentiment: str, toxicity_info: Dict) -> int:
        """Calculate comprehensive risk score"""
        base_score = 0
        
        # Toxicity contribution (0-60 points)
        severity_map = {'safe': 0, 'low': 15, 'medium': 35, 'high': 60}
        base_score += severity_map.get(toxicity_info['level'], 0)
        
        # Sentiment contribution (0-20 points)
        if sentiment == 'negative':
            base_score += 20
        elif sentiment == 'neutral':
            base_score += 5
        
        # Length and caps contribution (0-10 points)
        if len(text) > 500:  # Very long comments might be spam
            base_score += 5
        
        caps_ratio = sum(1 for c in text if c.isupper()) / max(len(text), 1)
        if caps_ratio > 0.5:  # Excessive caps
            base_score += 10
        
        # Multiple exclamation/question marks (0-5 points)
        if text.count('!') > 3 or text.count('?') > 3:
            base_score += 5
        
        return min(base_score, 100)
    
    def _determine_action(self, risk_score: int) -> str:
        """Determine moderation action based on risk score"""
        if risk_score >= 70:
            return 'block'
        elif risk_score >= 40:
            return 'warn'
        else:
            return 'allow'
    
    def _generate_multilingual_reply_suggestion(self, sentiment: str, toxicity_level: str, 
                                              languages: List[str], text: str) -> str:
        """Generate contextual reply suggestions for multilingual content"""
        
        # Determine primary language for response
        primary_lang = languages[0] if languages else 'english'
        
        # Multilingual reply templates
        replies = {
            'english': {
                'high_toxicity': "This comment violates our community guidelines. Please keep discussions respectful.",
                'medium_toxicity': "Let's keep our conversation constructive and respectful to all community members.",
                'negative': "Thank you for your feedback. We appreciate all perspectives shared respectfully.",
                'positive': "Thank you for your positive contribution to our community!",
                'neutral': "Thank you for engaging with our community. We value your participation!"
            },
            'hindi': {
                'high_toxicity': "यह टिप्पणी हमारे समुदाय के दिशानिर्देशों का उल्लंघन करती है। कृपया चर्चा को सम्मानजनक रखें।",
                'medium_toxicity': "आइए अपनी बातचीत को रचनात्मक और सभी सदस्यों के लिए सम्मानजनक रखें।",
                'negative': "आपकी प्रतिक्रिया के लिए धन्यवाद। हम सम्मानपूर्वक साझा किए गए सभी दृष्टिकोणों की सराहना करते हैं।",
                'positive': "हमारे समुदाय में आपके सकारात्मक योगदान के लिए धन्यवाद!",
                'neutral': "हमारे समुदाय के साथ जुड़ने के लिए धन्यवाद। हम आपकी भागीदारी को महत्व देते हैं!"
            },
            'kannada': {
                'high_toxicity': "ಈ ಕಾಮೆಂಟ್ ನಮ್ಮ ಸಮುದಾಯದ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಉಲ್ಲಂಘಿಸುತ್ತದೆ. ದಯವಿಟ್ಟು ಚರ್ಚೆಗಳನ್ನು ಗೌರವಯುತವಾಗಿ ಇರಿಸಿ.",
                'medium_toxicity': "ನಮ್ಮ ಸಂಭಾಷಣೆಯನ್ನು ರಚನಾತ್ಮಕ ಮತ್ತು ಎಲ್ಲಾ ಸದಸ್ಯರಿಗೆ ಗೌರವಯುತವಾಗಿ ಇರಿಸೋಣ.",
                'negative': "ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಗಾಗಿ ಧನ್ಯವಾದಗಳು. ಗೌರವಯುತವಾಗಿ ಹಂಚಿಕೊಂಡ ಎಲ್ಲಾ ದೃಷ್ಟಿಕೋನಗಳನ್ನು ನಾವು ಪ್ರಶಂಸಿಸುತ್ತೇವೆ.",
                'positive': "ನಮ್ಮ ಸಮುದಾಯಕ್ಕೆ ನಿಮ್ಮ ಧನಾತ್ಮಕ ಕೊಡುಗೆಗಾಗಿ ಧನ್ಯವಾದಗಳು!",
                'neutral': "ನಮ್ಮ ಸಮುದಾಯದೊಂದಿಗೆ ತೊಡಗಿಸಿಕೊಂಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಭಾಗವಹಿಸುವಿಕೆಯನ್ನು ನಾವು ಗೌರವಿಸುತ್ತೇವೆ!"
            },
            'tamil': {
                'high_toxicity': "இந்த கருத்து எங்கள் சமூக வழிகாட்டுதல்களை மீறுகிறது. தயவுசெய்து விவாதங்களை மரியாதையுடன் வைத்திருங்கள்.",
                'medium_toxicity': "எங்கள் உரையாடலை ஆக்கபூர்வமாகவும் அனைத்து உறுப்பினர்களுக்கும் மரியாதையுடனும் வைத்துக்கொள்வோம்.",
                'negative': "உங்கள் கருத்துக்கு நன்றி. மரியாதையுடன் பகிரப்பட்ட அனைத்து கண்ணோட்டங்களையும் நாங்கள் பாராட்டுகிறோம்.",
                'positive': "எங்கள் சமூகத்திற்கு உங்கள் நேர்மறையான பங்களிப்புக்கு நன்றி!",
                'neutral': "எங்கள் சமூகத்துடன் ஈடுபட்டதற்கு நன்றி. உங்கள் பங்கேற்பை நாங்கள் மதிக்கிறோம்!"
            }
        }
        
        # Get appropriate reply based on toxicity and sentiment
        lang_replies = replies.get(primary_lang, replies['english'])
        
        if toxicity_level == 'high':
            return lang_replies['high_toxicity']
        elif toxicity_level in ['medium', 'low']:
            return lang_replies['medium_toxicity']
        elif sentiment == 'negative':
            return lang_replies['negative']
        elif sentiment == 'positive':
            return lang_replies['positive']
        else:
            return lang_replies['neutral']
    
    def _generate_explanation(self, sentiment: str, toxicity_info: Dict, risk_score: int, action: str) -> str:
        """Generate detailed explanation for moderation decision"""
        explanations = []
        
        explanations.append(f"Sentiment analysis: {sentiment}")
        
        if toxicity_info['level'] != 'safe':
            explanations.append(f"Toxicity level: {toxicity_info['level']} ({toxicity_info['category']})")
            if toxicity_info['detected_keywords']:
                explanations.append(f"Detected concerning terms: {', '.join(toxicity_info['detected_keywords'][:3])}")
        
        explanations.append(f"Risk score: {risk_score}/100")
        
        if action == 'block':
            explanations.append("Action: Content blocked due to high risk and policy violations")
        elif action == 'warn':
            explanations.append("Action: Content flagged for review due to moderate risk factors")
        else:
            explanations.append("Action: Content approved - meets community standards")
        
        return ". ".join(explanations) + "."
    
    def _calculate_confidence(self, risk_score: int, toxicity_info: Dict) -> int:
        """Calculate confidence score for the analysis"""
        base_confidence = 85
        
        # Higher confidence for clear cases
        if risk_score >= 80 or risk_score <= 10:
            base_confidence += 10
        
        # Higher confidence when toxic keywords are detected
        if toxicity_info['detected_keywords']:
            base_confidence += 5
        
        return min(base_confidence, 98)
    
    def _check_sentiment_match(self, post_sentiment: str, comment_sentiment: str) -> bool:
        """Check if comment sentiment appropriately matches post sentiment"""
        # Allow neutral comments on any post
        if comment_sentiment == 'neutral':
            return True
        
        # Positive comments are generally welcome
        if comment_sentiment == 'positive':
            return True
        
        # Negative comments on positive posts might be inappropriate
        if post_sentiment == 'positive' and comment_sentiment == 'negative':
            return False
        
        # Otherwise, sentiment match is acceptable
        return True
    
    def _risk_level_to_score(self, risk_level: str) -> float:
        """Convert risk level to numeric score"""
        risk_map = {'safe': 10, 'warning': 50, 'blocked': 90}
        return risk_map.get(risk_level, 10)
    
    def _generate_multilingual_post_explanation(self, text_analysis: Dict, media_analysis: Dict, overall_analysis: Dict) -> str:
        """Generate comprehensive explanation for multilingual post analysis"""
        explanations = []
        
        # Language information
        detected_languages = text_analysis.get('detected_languages', ['english'])
        if len(detected_languages) > 1:
            lang_names = {
                'english': 'English', 'hindi': 'Hindi', 'kannada': 'Kannada', 
                'tamil': 'Tamil', 'telugu': 'Telugu', 'bengali': 'Bengali'
            }
            detected_names = [lang_names.get(lang, lang.title()) for lang in detected_languages]
            explanations.append(f"Multi-language post: {', '.join(detected_names)}")
        else:
            lang_name = {'english': 'English', 'hindi': 'Hindi', 'kannada': 'Kannada', 
                        'tamil': 'Tamil', 'telugu': 'Telugu', 'bengali': 'Bengali'}.get(detected_languages[0], detected_languages[0].title())
            explanations.append(f"Language: {lang_name}")
        
        # Text analysis
        if text_analysis.get('sentiment'):
            explanations.append(f"Text sentiment: {text_analysis['sentiment']}")
        
        if text_analysis.get('toxicity_score', 0) > 0:
            explanations.append(f"Text risk score: {text_analysis['toxicity_score']}/100")
        
        # Media analysis
        if media_analysis.get('content_type', 'none') != 'none':
            explanations.append(f"Media content: {media_analysis['content_type']}")
            explanations.append(f"Media safety score: {media_analysis.get('safety_score', 100)}/100")
        
        # Overall assessment
        explanations.append(f"Overall safety score: {overall_analysis['overall_safety_score']:.1f}/100")
        explanations.append(f"Risk level: {overall_analysis['overall_risk_level']}")
        
        return ". ".join(explanations) + "."
    
    def _generate_enhanced_comment_explanation(self, basic_analysis: Dict, relevance_analysis: Dict, 
                                             sentiment_match: bool, post_sentiment: str, comment_sentiment: str) -> str:
        """Generate enhanced explanation including relevance analysis"""
        explanations = []
        
        # Basic analysis
        explanations.append(f"Comment sentiment: {comment_sentiment}")
        explanations.append(f"Risk score: {basic_analysis['risk_score']}/100")
        
        # Relevance analysis
        explanations.append(f"Relevance to post: {relevance_analysis['relevance_score']:.0f}/100 ({relevance_analysis['relevance_level']})")
        
        # Sentiment matching
        if sentiment_match:
            explanations.append(f"Sentiment appropriately matches post context ({post_sentiment})")
        else:
            explanations.append(f"Sentiment mismatch: negative comment on {post_sentiment} post")
        
        # Common keywords
        if relevance_analysis.get('common_keywords'):
            explanations.append(f"Shares keywords: {', '.join(relevance_analysis['common_keywords'][:3])}")
        
        # Action
        explanations.append(f"Action: {basic_analysis['action']}")
        
        return ". ".join(explanations) + "."