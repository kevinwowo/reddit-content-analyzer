import Snoowrap from 'snoowrap';
import dotenv from 'dotenv';

dotenv.config();

let client: Snoowrap | null = null;

export function getRedditClient(): Snoowrap {
  if (!client) {
    client = new Snoowrap({
      userAgent: process.env.REDDIT_USER_AGENT || 'ContentAnalyzer/1.0.0',
      clientId: process.env.REDDIT_CLIENT_ID,
      clientSecret: process.env.REDDIT_CLIENT_SECRET,
      refreshToken: process.env.REDDIT_REFRESH_TOKEN,
    });

    // Configure rate limiting - respect Reddit's guidelines
    client.config({
      requestDelay: 1000, // Minimum 1 second between requests
      continueAfterRatelimitError: true,
      retryErrorCodes: [502, 503, 504, 522],
      maxRetryAttempts: 3,
    });
  }

  return client;
}
