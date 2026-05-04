"""
Multi-Language AI Analyzer
Supports Hindi, English, Kannada, Tamil, Telugu, Bengali, Marathi, Gujarati, and other languages
"""

import re
import unicodedata
from typing import Dict, Any, List, Tuple

class MultilingualAIAnalyzer:
    """Enhanced AI analyzer with comprehensive multi-language support"""
    
    def __init__(self):
        # Multi-language toxic keywords
        self.toxic_keywords = {
            # English
            'english': {
                'hate_speech': ['hate', 'racist', 'nazi', 'terrorist', 'kill', 'murder', 'genocide'],
                'harassment': [
                    'stupid', 'idiot', 'loser', 'worthless', 'pathetic', 'disgusting',
                    'moron', 'fool', 'jerk', 'dumb', 'useless', 'irritating', 'annoying',
                    'shut up', 'go away', 'stop it', 'you are worthless', 'you are stupid',
                    'you are useless', 'you are pathetic', 'you are dumb', 'you are an idiot'
                ],
                'sexual_content': ['sexy', 'nude', 'porn', 'sexual', 'explicit', 'nsfw'],
                'violence': ['fight', 'punch', 'attack', 'violence', 'blood', 'weapon', 'hurt', 'beat'],
                'spam': ['click here', 'buy now', 'free money', 'win prize', 'urgent', 'limited time']
            },
            
            # Hindi (Devanagari)
            'hindi': {
                'hate_speech': ['नफरत', 'घृणा', 'मार', 'हत्या', 'आतंकवादी', 'जातिवादी'],
                'harassment': ['बेवकूफ', 'मूर्ख', 'गधा', 'बकवास', 'फालतू', 'निकम्मा', 'बदमाश'],
                'sexual_content': ['अश्लील', 'गंदा', 'यौन', 'नग्न'],
                'violence': ['मारना', 'लड़ाई', 'हिंसा', 'खून', 'हथियार', 'चोट'],
                'spam': ['यहाँ क्लिक करें', 'मुफ्त पैसा', 'जीतें', 'तुरंत']
            },
            
            # Kannada
            'kannada': {
                'hate_speech': ['ದ್ವೇಷ', 'ಕೊಲ್ಲು', 'ಹತ್ಯೆ', 'ಭಯೋತ್ಪಾದಕ'],
                'harassment': ['ಮೂರ್ಖ', 'ಬುದ್ಧಿಹೀನ', 'ಕೆಟ್ಟ', 'ಅನರ್ಹ', 'ನಿಷ್ಪ್ರಯೋಜನ'],
                'sexual_content': ['ಅಶ್ಲೀಲ', 'ಕೆಟ್ಟ', 'ಲೈಂಗಿಕ'],
                'violence': ['ಹೊಡೆ', 'ಹೋರಾಟ', 'ಹಿಂಸೆ', 'ರಕ್ತ', 'ಆಯುಧ'],
                'spam': ['ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ', 'ಉಚಿತ ಹಣ', 'ಗೆಲ್ಲಿ']
            },
            
            # Tamil
            'tamil': {
                'hate_speech': ['வெறுப்பு', 'கொல்', 'கொலை', 'பயங்கரவாதி', 'இனவெறி'],
                'harassment': ['முட்டாள்', 'அறிவில்லாத', 'கெட்ட', 'பயனற்ற', 'வீண்'],
                'sexual_content': ['ஆபாச', 'கெட்ட', 'பாலியல்', 'நிர்வாண'],
                'violence': ['அடி', 'சண்டை', 'வன்முறை', 'இரத்தம', 'ஆயுதம்'],
                'spam': ['இங்கே கிளிக் செய்யுங்கள்', 'இலவச பணம்', 'வெற்றி']
            },
            
            # Telugu
            'telugu': {
                'hate_speech': ['ద్వేషం', 'చంపు', 'హత్య', 'ఉగ్రవాది'],
                'harassment': ['మూర్ఖుడు', 'తెలివిలేని', 'చెడ్డ', 'పనికిరాని'],
                'sexual_content': ['అశ్లీల', 'చెడ్డ', 'లైంగిక'],
                'violence': ['కొట్టు', 'పోరాటం', 'హింస', 'రక్తం', 'ఆయుధం'],
                'spam': ['ఇక్కడ క్లిక్ చేయండి', 'ఉచిత డబ్బు', 'గెలుపు']
            },
            
            # Bengali
            'bengali': {
                'hate_speech': ['ঘৃণা', 'মার', 'হত্যা', 'সন্ত্রাসী'],
                'harassment': ['বোকা', 'মূর্খ', 'খারাপ', 'অকেজো'],
                'sexual_content': ['অশ্লীল', 'খারাপ', 'যৌন'],
                'violence': ['মার', 'লড়াই', 'সহিংসতা', 'রক্ত', 'অস্ত্র'],
                'spam': ['এখানে ক্লিক করুন', 'বিনামূল্যে টাকা', 'জিতুন']
            }
        }
        
        # Multi-language positive words (expanded)
        self.positive_words = {
            'english': [
                'good', 'great', 'awesome', 'love', 'amazing', 'excellent', 'wonderful',
                'fantastic', 'brilliant', 'perfect', 'beautiful', 'incredible', 'outstanding',
                'happy', 'joy', 'nice', 'best', 'superb', 'cool', 'helpful', 'thanks',
                'thank', 'appreciate', 'glad', 'pleased', 'enjoy', 'like', 'impressive',
                'well done', 'congrats', 'congratulations', 'proud', 'excited', 'positive',
                'useful', 'interesting', 'informative', 'helpful', 'support', 'agree'
            ],
            'hindi': ['अच्छा', 'बहुत अच्छा', 'शानदार', 'प्यार', 'अद्भुत', 'उत्कृष्ट', 'सुंदर', 'बेहतरीन', 'प्रभावशाली', 'खुश', 'धन्यवाद', 'बढ़िया', 'सहमत'],
            'kannada': ['ಒಳ್ಳೆಯದು', 'ಅದ್ಭುತ', 'ಶಾನದಾರ', 'ಪ್ರೀತಿ', 'ಸುಂದರ', 'ಅತ್ಯುತ್ತಮ', 'ಧನ್ಯವಾದ', 'ಸಂತೋಷ', 'ತುಂಬಾ ಒಳ್ಳೆಯದು', 'ಚೆನ್ನಾಗಿದೆ', 'ಸೊಗಸಾಗಿದೆ', 'ಪ್ರಶಂಸೆ', 'ಖುಷಿ'],
            'tamil': ['நல்ல', 'அருமை', 'சிறப்பு', 'அன்பு', 'அழகான', 'சிறந்த', 'அற்புதம்', 'நன்றி', 'மகிழ்ச்சி'],
            'telugu': ['మంచి', 'అద్భుతం', 'గొప్ప', 'ప్రేమ', 'అందమైన', 'అత్యుత్తమ', 'ధన్యవాదాలు', 'సంతోషం'],
            'bengali': ['ভাল', 'দুর্দান্ত', 'চমৎকার', 'ভালবাসা', 'সুন্দর', 'উৎকৃষ্ট', 'ধন্যবাদ', 'আনন্দ']
        }
        
        # Multi-language negative words (expanded)
        self.negative_words = {
            'english': [
                'bad', 'terrible', 'awful', 'hate', 'horrible', 'disgusting', 'worst',
                'pathetic', 'useless', 'stupid', 'annoying', 'frustrating', 'disappointing',
                'ugly', 'boring', 'waste', 'poor', 'wrong', 'fail', 'failed', 'failure',
                'sad', 'angry', 'upset', 'mad', 'furious', 'ridiculous', 'nonsense',
                'trash', 'garbage', 'rubbish', 'dumb', 'idiot', 'fool',
                'not good', 'not great', 'not helpful', 'dislike', 'disagree', 'problem',
                'issue', 'broken', 'sucks', 'suck', 'lame', 'weak', 'negative',
                # Strong negative words that were missing
                'worthless', 'irritating', 'irritate', 'moron', 'loser', 'jerk',
                'shut', 'stop', 'go away', 'dreadful', 'appalling', 'atrocious',
                'crap', 'crappy', 'lousy', 'rotten', 'vile', 'nasty',
                'offensive', 'insulting', 'rude', 'mean', 'cruel', 'harsh',
                'lie', 'lying', 'liar', 'pointless', 'meaningless', 'hopeless',
                'helpless', 'absurd', 'overrated', 'mediocre', 'unacceptable',
                'outrageous', 'revolting', 'repulsive', 'toxic', 'harmful',
                'threatening', 'threat', 'abuse', 'abusive', 'bully', 'bullying',
                'harass', 'harassment', 'annoyed', 'irritated', 'fed up',
                'sick of', 'tired of', 'disappointed', 'disappointment',
                'regret', 'subpar', 'not working', 'doesnt work', 'slow',
                'crash', 'crashed', 'freezing', 'error', 'bug'
            ],
            'hindi': ['बुरा', 'भयानक', 'घृणित', 'नफरत', 'खराब', 'बकवास', 'निराशाजनक', 'परेशान', 'गलत', 'बेकार', 'दुखी', 'गुस्सा'],
            'kannada': ['ಕೆಟ್ಟ', 'ಭಯಾನಕ', 'ಅಸಹ್ಯ', 'ದ್ವೇಷ', 'ಕೆಟ್ಟದು', 'ನಿರಾಶಾಜನಕ', 'ತಪ್ಪು', 'ದುಃಖ'],
            'tamil': ['கெட்ட', 'பயங்கரமான', 'அருவருப்பான', 'வெறுப்பு', 'மோசமான', 'ஏமாற்றம்', 'தவறு', 'சோகம்'],
            'telugu': ['చెడ్డ', 'భయంకరమైన', 'అసహ్యకరమైన', 'ద్వేషం', 'చెత్త', 'నిరాశపరిచే', 'తప్పు', 'దుఃఖం'],
            'bengali': ['খারাপ', 'ভয়ানক', 'ঘৃণ্য', 'ঘৃণা', 'বাজে', 'হতাশাজনক', 'ভুল', 'দুঃখ']
        }
        
        # Language detection patterns
        self.language_patterns = {
            'hindi': re.compile(r'[\u0900-\u097F]+'),      # Devanagari
            'kannada': re.compile(r'[\u0C80-\u0CFF]+'),   # Kannada
            'tamil': re.compile(r'[\u0B80-\u0BFF]+'),     # Tamil
            'telugu': re.compile(r'[\u0C00-\u0C7F]+'),    # Telugu
            'bengali': re.compile(r'[\u0980-\u09FF]+'),   # Bengali
            'gujarati': re.compile(r'[\u0A80-\u0AFF]+'),  # Gujarati
            'punjabi': re.compile(r'[\u0A00-\u0A7F]+'),   # Gurmukhi (Punjabi)
            'malayalam': re.compile(r'[\u0D00-\u0D7F]+'), # Malayalam
            'english': re.compile(r'[a-zA-Z]+')           # Latin script
        }
    
    def detect_language(self, text: str) -> List[str]:
        """Detect languages present in the text"""
        detected_languages = []
        
        for lang, pattern in self.language_patterns.items():
            if pattern.search(text):
                detected_languages.append(lang)
        
        # Default to English if no specific language detected
        if not detected_languages:
            detected_languages = ['english']
        
        return detected_languages
    
    def analyze_multilingual_content(self, text: str) -> Dict[str, Any]:
        """Comprehensive multi-language content analysis - optimized for speed"""
        if not text or not text.strip():
            return {
                'sentiment': 'neutral',
                'toxicity': 'safe',
                'category': 'empty',
                'risk_score': 0,
                'action': 'allow',
                'explanation': 'Empty content - no analysis needed',
                'confidence_score': 95,
                'detected_languages': ['english'],
                'language_breakdown': {}
            }
        
        # Detect languages (fast regex check)
        detected_languages = self.detect_language(text)
        
        # Analyze content in each detected language
        language_breakdown = {}
        overall_toxicity_scores = []
        detected_keywords = []
        total_positive = 0
        total_negative = 0
        
        # Only analyze top 2 languages for speed
        for lang in detected_languages[:2]:
            lang_analysis = self._analyze_in_language(text, lang)
            language_breakdown[lang] = lang_analysis
            overall_toxicity_scores.append(lang_analysis['toxicity_score'])
            detected_keywords.extend(lang_analysis['detected_keywords'])
            total_positive += lang_analysis['positive_count']
            total_negative += lang_analysis['negative_count']
        
        max_toxicity_score = max(overall_toxicity_scores) if overall_toxicity_scores else 0
        
        # Determine sentiment from word counts
        if total_positive > total_negative:
            sentiment = 'positive'
        elif total_negative > total_positive:
            sentiment = 'negative'
        else:
            sentiment = 'neutral'
        
        # Determine toxicity level
        if max_toxicity_score >= 70:
            toxicity = 'high'
            category = 'toxic'
        elif max_toxicity_score >= 40:
            toxicity = 'medium'
            category = 'warning'
        elif max_toxicity_score >= 15:
            toxicity = 'low'
            category = 'mild'
        else:
            toxicity = 'safe'
            category = 'safe'
        
        # Calculate risk score
        risk_score = self._calculate_multilingual_risk_score(
            text, sentiment, max_toxicity_score, detected_keywords
        )
        
        action = self._determine_action(risk_score)
        
        explanation = self._generate_multilingual_explanation(
            detected_languages, sentiment, toxicity, risk_score, action, detected_keywords
        )
        
        confidence_score = self._calculate_confidence(risk_score, len(detected_keywords), len(detected_languages))
        
        return {
            'sentiment': sentiment,
            'toxicity': toxicity,
            'category': category,
            'risk_score': risk_score,
            'action': action,
            'explanation': explanation,
            'confidence_score': confidence_score,
            'detected_languages': detected_languages,
            'language_breakdown': language_breakdown,
            'detected_keywords': list(set(detected_keywords)),
            'multilingual_analysis': True
        }
    
    def _analyze_in_language(self, text: str, language: str) -> Dict[str, Any]:
        """Analyze text in a specific language"""
        text_lower = text.lower()
        words = re.findall(r'\b\w+\b', text_lower)
        words_set = set(words)

        # Get language-specific keywords
        toxic_keywords = self.toxic_keywords.get(language, {})
        positive_words = self.positive_words.get(language, [])
        negative_words = self.negative_words.get(language, [])

        # Sentiment analysis — check word list AND substring for multi-word phrases
        positive_count = 0
        for word in positive_words:
            if ' ' in word:
                if word in text_lower:
                    positive_count += 1
            elif word in words_set:
                positive_count += 1

        negative_count = 0
        for word in negative_words:
            if ' ' in word:
                if word in text_lower:
                    negative_count += 2  # multi-word phrases are stronger signals
            elif word in words_set:
                negative_count += 1

        total_words = max(len(words), 1)
        sentiment_score = (positive_count - negative_count) / total_words

        # Toxicity detection — check both exact words and substrings
        detected_keywords = []
        toxicity_score = 0

        for category, keywords in toxic_keywords.items():
            for keyword in keywords:
                # Check substring match (handles "worthless" inside sentences)
                if keyword in text_lower:
                    detected_keywords.append(keyword)
                    if category == 'hate_speech':
                        toxicity_score += 25
                    elif category == 'harassment':
                        toxicity_score += 20
                    elif category == 'violence':
                        toxicity_score += 22
                    elif category == 'sexual_content':
                        toxicity_score += 18
                    elif category == 'spam':
                        toxicity_score += 10

        return {
            'sentiment_score': sentiment_score,
            'toxicity_score': min(toxicity_score, 100),
            'detected_keywords': detected_keywords,
            'positive_count': positive_count,
            'negative_count': negative_count
        }
    
    def _calculate_multilingual_risk_score(self, text: str, sentiment: str, toxicity_score: int, keywords: List[str]) -> int:
        """Calculate risk score considering multilingual factors"""
        base_score = toxicity_score
        
        # Sentiment contribution
        if sentiment == 'negative':
            base_score += 15
        elif sentiment == 'neutral':
            base_score += 3
        
        # Length factors
        if len(text) > 500:
            base_score += 5
        
        # Caps and special characters
        caps_ratio = sum(1 for c in text if c.isupper()) / max(len(text), 1)
        if caps_ratio > 0.5:
            base_score += 10
        
        # Multiple exclamation/question marks
        if text.count('!') > 3 or text.count('?') > 3:
            base_score += 5
        
        # Keyword density
        if len(keywords) > 3:
            base_score += 10
        
        return min(base_score, 100)
    
    def _determine_action(self, risk_score: int) -> str:
        """Determine moderation action based on risk score"""
        if risk_score >= 70:
            return 'block'
        elif risk_score >= 40:
            return 'warn'
        else:
            return 'allow'
    
    def _generate_multilingual_explanation(self, languages: List[str], sentiment: str, 
                                         toxicity: str, risk_score: int, action: str, 
                                         keywords: List[str]) -> str:
        """Generate explanation for multilingual content"""
        explanations = []
        
        # Language detection
        if len(languages) > 1:
            lang_names = {
                'english': 'English', 'hindi': 'Hindi', 'kannada': 'Kannada', 
                'tamil': 'Tamil', 'telugu': 'Telugu', 'bengali': 'Bengali'
            }
            detected_names = [lang_names.get(lang, lang.title()) for lang in languages]
            explanations.append(f"Multi-language content detected: {', '.join(detected_names)}")
        else:
            lang_name = {'english': 'English', 'hindi': 'Hindi', 'kannada': 'Kannada', 
                        'tamil': 'Tamil', 'telugu': 'Telugu', 'bengali': 'Bengali'}.get(languages[0], languages[0].title())
            explanations.append(f"Language: {lang_name}")
        
        # Sentiment and toxicity
        explanations.append(f"Sentiment: {sentiment}")
        
        if toxicity != 'safe':
            explanations.append(f"Toxicity level: {toxicity}")
        
        # Keywords
        if keywords:
            explanations.append(f"Concerning terms detected: {', '.join(keywords[:3])}")
        
        # Risk and action
        explanations.append(f"Risk score: {risk_score}/100")
        
        if action == 'block':
            explanations.append("Action: Content blocked due to high risk across languages")
        elif action == 'warn':
            explanations.append("Action: Content flagged for review due to moderate risk")
        else:
            explanations.append("Action: Content approved - meets safety standards in all languages")
        
        return ". ".join(explanations) + "."
    
    def _calculate_confidence(self, risk_score: int, keyword_count: int, language_count: int) -> int:
        """Calculate confidence score for multilingual analysis"""
        base_confidence = 85
        
        # Higher confidence for clear cases
        if risk_score >= 80 or risk_score <= 10:
            base_confidence += 10
        
        # Higher confidence when keywords are detected
        if keyword_count > 0:
            base_confidence += 5
        
        # Slightly lower confidence for multilingual content
        if language_count > 1:
            base_confidence -= 3
        
        return max(50, min(base_confidence, 98))