import type { SubredditPost, PostAnalysis, SubredditTrend } from '../types/reddit';

// Simple keyword-based sentiment analysis
// In production, replace with a proper NLP service
const POSITIVE_WORDS = ['great', 'amazing', 'love', 'excellent', 'awesome', 'good', 'best', 'helpful', 'thanks', 'wonderful'];
const NEGATIVE_WORDS = ['bad', 'terrible', 'hate', 'worst', 'awful', 'horrible', 'poor', 'disappointed', 'annoying', 'broken'];

export function analyzeSentiment(text: string): 'positive' | 'negative' | 'neutral' {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);

  let positiveCount = 0;
  let negativeCount = 0;

  for (const word of words) {
    if (POSITIVE_WORDS.includes(word)) positiveCount++;
    if (NEGATIVE_WORDS.includes(word)) negativeCount++;
  }

  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
}

// Extract common topics from text using simple keyword extraction
export function extractTopics(text: string): string[] {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/).filter((w) => w.length > 4);

  const wordCount = new Map<string, number>();
  for (const word of words) {
    const clean = word.replace(/[^a-z]/g, '');
    if (clean.length > 4) {
      wordCount.set(clean, (wordCount.get(clean) || 0) + 1);
    }
  }

  return Array.from(wordCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);
}

// Calculate readability score (Flesch-Kincaid approximation)
export function calculateReadability(text: string): number {
  const sentences = text.split(/[.!?]+/).filter(Boolean).length || 1;
  const words = text.split(/\s+/).filter(Boolean).length || 1;
  const syllables = text.split(/\s+/).reduce((count, word) => {
    return count + countSyllables(word);
  }, 0);

  const score = 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function countSyllables(word: string): number {
  const lower = word.toLowerCase().replace(/[^a-z]/g, '');
  if (lower.length <= 3) return 1;

  const vowels = lower.match(/[aeiouy]+/g);
  let count = vowels ? vowels.length : 1;

  if (lower.endsWith('e')) count--;
  return Math.max(1, count);
}

// Determine engagement level based on score and comments
export function getEngagementLevel(score: number, numComments: number): 'low' | 'medium' | 'high' {
  const engagement = score + numComments * 2;
  if (engagement > 100) return 'high';
  if (engagement > 20) return 'medium';
  return 'low';
}

// Analyze a single post
export function analyzePost(post: SubredditPost): PostAnalysis {
  const text = `${post.title} ${post.selftext}`;

  return {
    post,
    sentiment: analyzeSentiment(text),
    topics: extractTopics(text),
    readabilityScore: calculateReadability(text),
    engagementLevel: getEngagementLevel(post.score, post.num_comments),
  };
}

// Analyze subreddit trends from a collection of posts
export function analyzeSubredditTrends(subreddit: string, posts: SubredditPost[]): SubredditTrend {
  const allTopics = posts.flatMap((p) => extractTopics(`${p.title} ${p.selftext}`));
  const topicCount = new Map<string, number>();
  for (const topic of allTopics) {
    topicCount.set(topic, (topicCount.get(topic) || 0) + 1);
  }

  const topTopics = Array.from(topicCount.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([topic]) => topic);

  const avgScore = posts.reduce((sum, p) => sum + p.score, 0) / (posts.length || 1);
  const avgComments = posts.reduce((sum, p) => sum + p.num_comments, 0) / (posts.length || 1);

  // Analyze best posting hours (UTC)
  const hourCounts = new Map<number, { count: number; totalScore: number }>();
  for (const post of posts) {
    const hour = new Date(post.created_utc * 1000).getUTCHours();
    const existing = hourCounts.get(hour) || { count: 0, totalScore: 0 };
    hourCounts.set(hour, {
      count: existing.count + 1,
      totalScore: existing.totalScore + post.score,
    });
  }

  const bestHours = Array.from(hourCounts.entries())
    .sort((a, b) => b[1].totalScore / b[1].count - a[1].totalScore / a[1].count)
    .slice(0, 3)
    .map(([hour]) => hour);

  return {
    subreddit,
    topTopics,
    averageScore: Math.round(avgScore),
    averageComments: Math.round(avgComments),
    postFrequency: posts.length,
    bestPostingHours: bestHours,
  };
}
