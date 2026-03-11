export type SubredditPost = {
  id: string;
  title: string;
  selftext: string;
  author: string;
  subreddit: string;
  score: number;
  num_comments: number;
  created_utc: number;
  url: string;
  permalink: string;
  link_flair_text: string | null;
};

export type PostAnalysis = {
  post: SubredditPost;
  sentiment: 'positive' | 'negative' | 'neutral';
  topics: string[];
  readabilityScore: number;
  engagementLevel: 'low' | 'medium' | 'high';
};

export type SubredditTrend = {
  subreddit: string;
  topTopics: string[];
  averageScore: number;
  averageComments: number;
  postFrequency: number;
  bestPostingHours: number[];
};

export type WritingSuggestion = {
  originalText: string;
  suggestions: string[];
  readabilityScore: number;
  estimatedEngagement: 'low' | 'medium' | 'high';
};
