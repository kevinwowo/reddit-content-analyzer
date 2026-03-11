import { Router } from 'express';
import { analyzeWriting } from '../services/writingAssistant';

const router = Router();

// POST /api/writing/analyze
// Analyze draft content and provide writing suggestions
router.post('/analyze', (req, res) => {
  const { text, subreddit } = req.body;

  if (!text || typeof text !== 'string') {
    res.status(400).json({ error: 'Request body must include "text" field' });
    return;
  }

  if (text.length > 40000) {
    res.status(400).json({ error: 'Text exceeds maximum length of 40,000 characters' });
    return;
  }

  const analysis = analyzeWriting(text, subreddit);

  res.json({
    analysis,
    meta: {
      analyzedAt: new Date().toISOString(),
    },
  });
});

export { router as writingRouter };
