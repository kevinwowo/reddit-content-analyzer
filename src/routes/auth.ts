import { Router } from 'express';
import Snoowrap from 'snoowrap';

const router = Router();

// GET /auth/login
// Redirect user to Reddit OAuth authorization page
router.get('/login', (_req, res) => {
  const authUrl = Snoowrap.getAuthUrl({
    clientId: process.env.REDDIT_CLIENT_ID || '',
    scope: ['read', 'history', 'identity'],
    redirectUri: process.env.REDDIT_REDIRECT_URI || 'http://localhost:3000/auth/callback',
    permanent: true,
    state: 'content-analyzer',
  });

  res.redirect(authUrl);
});

// GET /auth/callback
// Handle OAuth callback from Reddit
router.get('/callback', async (req, res) => {
  const { code, state } = req.query;

  if (state !== 'content-analyzer') {
    res.status(400).json({ error: 'Invalid state parameter' });
    return;
  }

  if (!code) {
    res.status(400).json({ error: 'Authorization code not provided' });
    return;
  }

  try {
    const client = await Snoowrap.fromAuthCode({
      code: code as string,
      userAgent: process.env.REDDIT_USER_AGENT || 'ContentAnalyzer/1.0.0',
      clientId: process.env.REDDIT_CLIENT_ID || '',
      clientSecret: process.env.REDDIT_CLIENT_SECRET || '',
      redirectUri: process.env.REDDIT_REDIRECT_URI || 'http://localhost:3000/auth/callback',
    });

    // Return the refresh token to the user
    // In production, store this securely in a database
    res.json({
      message: 'Authentication successful',
      refreshToken: client.refreshToken,
      scopes: ['read', 'history', 'identity'],
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete authentication' });
  }
});

export { router as authRouter };
