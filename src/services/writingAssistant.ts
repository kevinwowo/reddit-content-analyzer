import type { WritingSuggestion } from '../types/reddit';
import { calculateReadability } from './analyzer';

// Analyze draft content and provide writing suggestions
export function analyzeWriting(text: string, subreddit?: string): WritingSuggestion {
  const suggestions: string[] = [];

  // Check title length (if it looks like a title - single line, no periods)
  if (!text.includes('\n') && !text.includes('.') && text.length > 0) {
    if (text.length > 300) {
      suggestions.push('Title is too long. Keep it under 300 characters for better engagement.');
    }
    if (text.length < 20) {
      suggestions.push('Title is very short. More descriptive titles tend to get more engagement.');
    }
    if (text === text.toUpperCase() && text.length > 5) {
      suggestions.push('Avoid ALL CAPS in titles. It may be perceived as shouting.');
    }
  }

  // Check body content
  if (text.includes('\n')) {
    const readability = calculateReadability(text);

    if (readability < 30) {
      suggestions.push('Text may be difficult to read. Consider shorter sentences and simpler words.');
    }

    const paragraphs = text.split('\n\n').filter(Boolean);
    if (paragraphs.length === 1 && text.length > 500) {
      suggestions.push('Consider breaking your text into multiple paragraphs for better readability.');
    }

    const words = text.split(/\s+/).length;
    if (words > 1000) {
      suggestions.push('Long posts may lose reader attention. Consider adding a TL;DR summary at the top.');
    }

    // Check for common Reddit formatting
    if (text.includes('http') && !text.includes('[')) {
      suggestions.push('Consider using markdown links [text](url) instead of raw URLs.');
    }
  }

  // Estimate engagement based on content quality signals
  const readabilityScore = calculateReadability(text);
  let estimatedEngagement: 'low' | 'medium' | 'high' = 'medium';

  if (readabilityScore > 60 && suggestions.length <= 1) {
    estimatedEngagement = 'high';
  } else if (readabilityScore < 30 || suggestions.length > 3) {
    estimatedEngagement = 'low';
  }

  return {
    originalText: text,
    suggestions,
    readabilityScore,
    estimatedEngagement,
  };
}
