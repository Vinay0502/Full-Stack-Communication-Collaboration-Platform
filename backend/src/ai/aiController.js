const { createError } = require('../utils/errorHandler');
const Message = require('../models/Message');

const POSITIVE_WORDS = ['good', 'great', 'awesome', 'happy', 'love', 'fantastic', 'yes', 'sure', 'great', 'excellent', 'awesome'];
const NEGATIVE_WORDS = ['bad', 'hate', 'sad', 'angry', 'no', 'problem', 'failed', 'not', 'issue', 'sorry', 'worse', 'difficult'];
const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'have', 'has', 'but', 'are', 'was', 'were', 'not', 'you', 'your', 'they', 'their', 'them', 'been', 'will', 'what', 'when', 'where', 'which', 'who', 'does', 'did', 'its', 'than', 'then', 'can', 'could', 'would', 'should', 'also', 'about', 'there', 'here', 'more', 'some', 'any', 'all', 'just', 'each', 'other', 'very', 'our', 'out', 'into', 'over', 'up', 'down', 'after', 'before', 'while', 'because', 'about'
]);

const analyzeSentiment = (text) => {
  const lower = text.toLowerCase();
  const score = POSITIVE_WORDS.reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0)
    - NEGATIVE_WORDS.reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0);

  if (score > 0) return 'Positive';
  if (score < 0) return 'Negative';
  return 'Neutral';
};

const getKeywords = (text) => {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
};

// POST /api/ai/smart-reply
const smartReply = async (req, res, next) => {
  try {
    const { messageContent, context } = req.body;

    // In production: integrate with OpenAI/Anthropic API
    // Mock smart replies based on message content
    const replies = generateSmartReplies(messageContent);

    res.json({ success: true, data: { suggestions: replies } });
  } catch (error) { next(error); }
};

const generateSmartReplies = (content) => {
  const lower = content.toLowerCase();
  if (lower.includes('?')) {
    return ['Yes, of course!', 'No, not really.', "I'll check and get back to you.", 'Let me think about it.'];
  }
  if (lower.includes('meeting') || lower.includes('schedule')) {
    return ['Sounds good!', "I'll be there.", 'Can we reschedule?', 'What time works best?'];
  }
  if (lower.includes('thanks') || lower.includes('thank you')) {
    return ['You\'re welcome!', 'Happy to help!', 'No problem!', 'Anytime!'];
  }
  return ['Got it!', 'Sounds great!', "I'll look into it.", 'Sure, let\'s do it!'];
};

// POST /api/ai/summarizer
const summarizer = async (req, res, next) => {
  try {
    const { conversationId, messageCount = 50 } = req.body;

    const messages = await Message.find({ conversationId, isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(messageCount)
      .populate('sender', 'displayName username');

    if (!messages.length) {
      return res.json({ success: true, data: { summary: 'No messages to summarize.' } });
    }

    // Build conversation transcript
    const transcript = messages.reverse().map(m =>
      `${m.sender.displayName || m.sender.username}: ${m.content}`
    ).join('\n');

    // In production: call AI API with transcript
    // Mock summary
    const summary = `Conversation summary (${messages.length} messages): The participants discussed various topics. Key points were raised and decisions were made during the conversation.`;

    res.json({ success: true, data: { summary, messageCount: messages.length, transcript } });
  } catch (error) { next(error); }
};

// POST /api/ai/insights
const conversationInsights = async (req, res, next) => {
  try {
    const { conversationId, messageCount = 100 } = req.body;

    if (!conversationId) {
      return next(createError(400, 'conversationId is required.'));
    }

    const messages = await Message.find({ conversationId, isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(messageCount)
      .populate('sender', 'displayName username');

    if (!messages.length) {
      return res.json({
        success: true,
        data: {
          totalMessages: 0,
          participantCount: 0,
          sentiment: { Positive: 0, Negative: 0, Neutral: 0 },
          topTopics: [],
          activeParticipants: [],
          summary: 'This conversation has no messages yet.',
        },
      });
    }

    const sentiment = { Positive: 0, Negative: 0, Neutral: 0 };
    const topicCounts = {};
    const participantCounts = {};

    messages.forEach((message) => {
      const content = String(message.content || '').trim();
      if (content) {
        analyzeSentiment(content);
        const result = analyzeSentiment(content);
        sentiment[result] += 1;

        getKeywords(content).forEach((term) => {
          topicCounts[term] = (topicCounts[term] || 0) + 1;
        });
      }

      const sender = message.sender?.displayName || message.sender?.username || 'Unknown';
      participantCounts[sender] = (participantCounts[sender] || 0) + 1;
    });

    const topTopics = Object.entries(topicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([term, count]) => ({ term, count }));

    const activeParticipants = Object.entries(participantCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([sender, count]) => ({ sender, count }));

    const positiveShare = sentiment.Positive / messages.length;
    const negativeShare = sentiment.Negative / messages.length;
    const neutralShare = sentiment.Neutral / messages.length;

    const summary = `This conversation has ${messages.length} messages and ${Object.keys(participantCounts).length} active participant(s). ` +
      `The most discussed topics are ${topTopics.slice(0, 3).map((t) => t.term).join(', ') || 'not available'}. ` +
      `Most messages are ${positiveShare >= negativeShare && positiveShare >= neutralShare ? 'positive' : negativeShare >= positiveShare && negativeShare >= neutralShare ? 'negative' : 'neutral'} in tone.`;

    res.json({
      success: true,
      data: {
        totalMessages: messages.length,
        participantCount: Object.keys(participantCounts).length,
        sentiment,
        topTopics,
        activeParticipants,
        summary,
      },
    });
  } catch (error) { next(error); }
};

// POST /api/ai/translator
const sentimentAnalysis = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) {
      return next(createError(400, 'Text is required.'));
    }

    const lower = text.toLowerCase();

    const score = POSITIVE_WORDS.reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0)
      - NEGATIVE_WORDS.reduce((sum, word) => sum + (lower.includes(word) ? 1 : 0), 0);

    let sentiment = 'Neutral';
    if (score > 0) sentiment = 'Positive';
    else if (score < 0) sentiment = 'Negative';

    res.json({ success: true, data: { text, sentiment, score } });
  } catch (error) { next(error); }
};

const translator = async (req, res, next) => {
  try {
    const { text, targetLanguage } = req.body;
    if (!text || !targetLanguage) {
      return next(createError(400, 'Text and targetLanguage are required.'));
    }

    // In production: integrate with translation API (Google Translate, DeepL, etc.)
    // Mock translation
    const translations = {
      es: `[ES] ${text}`,
      fr: `[FR] ${text}`,
      de: `[DE] ${text}`,
      hi: `[HI] ${text}`,
      zh: `[ZH] ${text}`,
      ar: `[AR] ${text}`,
      ja: `[JA] ${text}`,
    };

    const translated = translations[targetLanguage] || `[${targetLanguage.toUpperCase()}] ${text}`;

    res.json({ success: true, data: { original: text, translated, targetLanguage } });
  } catch (error) { next(error); }
};

module.exports = { smartReply, summarizer, translator, sentimentAnalysis, conversationInsights };
