import { RateLimiterMemory } from 'rate-limiter-flexible';

// Reddit API allows 100 requests per minute for OAuth clients
// We set a conservative limit of 60 requests per minute to stay well within bounds
const redditApiLimiter = new RateLimiterMemory({
  points: 60, // Number of requests
  duration: 60, // Per 60 seconds
});

export async function checkRateLimit(): Promise<void> {
  try {
    await redditApiLimiter.consume('reddit-api', 1);
  } catch {
    throw new Error(
      'Rate limit exceeded. Please wait before making another request.'
    );
  }
}

// Respect Reddit's X-Ratelimit headers
export function parseRateLimitHeaders(headers: Record<string, string>): {
  remaining: number;
  reset: number;
  used: number;
} {
  return {
    remaining: parseInt(headers['x-ratelimit-remaining'] || '60', 10),
    reset: parseInt(headers['x-ratelimit-reset'] || '60', 10),
    used: parseInt(headers['x-ratelimit-used'] || '0', 10),
  };
}

// Exponential backoff for retries
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      await checkRateLimit();
      return await fn();
    } catch (error: unknown) {
      if (attempt === maxRetries) throw error;

      const err = error as { statusCode?: number };
      // Only retry on rate limit (429) or server errors (5xx)
      if (err.statusCode && err.statusCode !== 429 && err.statusCode < 500) {
        throw error;
      }

      const delay = Math.pow(2, attempt) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
}
