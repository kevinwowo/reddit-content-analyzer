import { Router } from 'express';
import { getRedditClient } from '../services/redditClient';
import { analyzePost, analyzeSubredditTrends } from '../services/analyzer';
import { withRetry } from '../utils/rateLimiter';
import type { SubredditPost } from '../types/reddit';

const router = Router();

// GET /api/analysis/subreddit/:name
// Analyze trending content in a subreddit
router.get('/subreddit/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 25, 100);
    const sort = (req.query.sort as string) || 'hot';

    const reddit = getRedditClient();
    const subreddit = reddit.getSubreddit(name);

    let posts;
    switch (sort) {
      case 'new':
        posts = await withRetry(() => subreddit.getNew({ limit }));
        break;
      case 'top':
        posts = await withRetry(() => subreddit.getTop({ limit, time: 'week' }));
        break;
      case 'rising':
        posts = await withRetry(() => subreddit.getRising({ limit }));
        break;
      default:
        posts = await withRetry(() => subreddit.getHot({ limit }));
    }

    const normalizedPosts: SubredditPost[] = posts.map((p: any) => ({
      id: p.id,
      title: p.title,
      selftext: p.selftext || '',
      author: p.author?.name || '[deleted]',
      subreddit: p.subreddit?.display_name || name,
      score: p.score,
      num_comments: p.num_comments,
      created_utc: p.created_utc,
      url: p.url,
      permalink: p.permalink,
      link_flair_text: p.link_flair_text,
    }));

    const trends = analyzeSubredditTrends(name, normalizedPosts);
    const analyzedPosts = normalizedPosts.map(analyzePost);

    res.json({
      trends,
      posts: analyzedPosts,
      meta: {
        subreddit: name,
        sort,
        count: analyzedPosts.length,
        fetchedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/analysis/post/:id
// Analyze a specific post and its comments
router.get('/post/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const reddit = getRedditClient();

    const submission: any = await withRetry(async () => {
      const s = reddit.getSubmission(id);
      return s.fetch() as Promise<any>;
    });

    const post: SubredditPost = {
      id: submission.id,
      title: submission.title,
      selftext: submission.selftext || '',
      author: submission.author?.name || '[deleted]',
      subreddit: submission.subreddit?.display_name || '',
      score: submission.score,
      num_comments: submission.num_comments,
      created_utc: submission.created_utc,
      url: submission.url,
      permalink: submission.permalink,
      link_flair_text: submission.link_flair_text,
    };

    const analysis = analyzePost(post);

    res.json({
      analysis,
      meta: {
        fetchedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/analysis/search
// Search and analyze posts matching a query
router.get('/search', async (req, res, next) => {
  try {
    const query = req.query.q as string;
    const subreddit = req.query.subreddit as string;
    const limit = Math.min(parseInt(req.query.limit as string) || 25, 100);

    if (!query) {
      res.status(400).json({ error: 'Query parameter "q" is required' });
      return;
    }

    const reddit = getRedditClient();

    const searchOptions: any = {
      query,
      limit,
      sort: 'relevance',
      time: 'month',
    };

    if (subreddit) {
      searchOptions.subreddit = reddit.getSubreddit(subreddit);
    }

    const results = await withRetry(() => reddit.search(searchOptions));

    const normalizedPosts: SubredditPost[] = results.map((p: any) => ({
      id: p.id,
      title: p.title,
      selftext: p.selftext || '',
      author: p.author?.name || '[deleted]',
      subreddit: p.subreddit?.display_name || '',
      score: p.score,
      num_comments: p.num_comments,
      created_utc: p.created_utc,
      url: p.url,
      permalink: p.permalink,
      link_flair_text: p.link_flair_text,
    }));

    const analyzedPosts = normalizedPosts.map(analyzePost);

    res.json({
      posts: analyzedPosts,
      meta: {
        query,
        subreddit: subreddit || 'all',
        count: analyzedPosts.length,
        fetchedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

export { router as analysisRouter };
