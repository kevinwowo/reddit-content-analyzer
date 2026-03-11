# Reddit Content Analyzer

A content analysis and writing assistance tool for Reddit. Helps users understand subreddit trends, analyze post engagement, and improve their writing quality before publishing.

## Features

### Content Analysis (Read-Only)
- **Subreddit Trend Analysis** — Identifies trending topics, optimal posting times, and engagement patterns
- **Post Analysis** — Sentiment analysis, readability scoring, and topic extraction for individual posts
- **Search & Analyze** — Search across subreddits and analyze results for content research

### Writing Assistant (Offline)
- **Readability Scoring** — Flesch-Kincaid readability analysis for draft content
- **Writing Suggestions** — Formatting tips, length optimization, and Reddit-specific best practices
- **Engagement Estimation** — Predicts potential engagement level based on content quality signals

## How It Works

1. Users authenticate with their Reddit account via OAuth2
2. The tool reads publicly available posts and comments (read-only access)
3. Content is analyzed locally using NLP techniques
4. Writing suggestions are generated offline — no content is posted automatically
5. Users manually copy and publish their content through Reddit's native interface

## Reddit API Usage

### OAuth Scopes Requested
| Scope | Purpose |
|-------|---------|
| `read` | Read public posts and comments for analysis |
| `history` | Allow users to review their own posting history |
| `identity` | Identify the authenticated user |

**No write scopes are requested.** This application does not post, comment, vote, or take any write action on Reddit.

### Rate Limiting
- Respects Reddit's 100 requests/minute OAuth limit
- Implements conservative 60 requests/minute self-imposed limit
- Honors `X-Ratelimit-*` response headers
- Exponential backoff on 429/5xx errors

## Setup

### Prerequisites
- Node.js >= 18
- A Reddit OAuth application ([register here](https://www.reddit.com/prefs/apps))

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/reddit-content-analyzer.git
cd reddit-content-analyzer
npm install
cp .env.example .env
# Edit .env with your Reddit OAuth credentials
```

### Configuration

Edit `.env` with your Reddit app credentials:

```
REDDIT_CLIENT_ID=your_client_id
REDDIT_CLIENT_SECRET=your_client_secret
REDDIT_REDIRECT_URI=http://localhost:3000/auth/callback
REDDIT_USER_AGENT=ContentAnalyzer/1.0.0 (by /u/your_username)
```

### Running

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## API Endpoints

### Authentication
- `GET /auth/login` — Redirects to Reddit OAuth page
- `GET /auth/callback` — Handles OAuth callback

### Analysis (Read-Only)
- `GET /api/analysis/subreddit/:name` — Analyze subreddit trends
  - Query params: `limit` (max 100), `sort` (hot/new/top/rising)
- `GET /api/analysis/post/:id` — Analyze a specific post
- `GET /api/analysis/search` — Search and analyze posts
  - Query params: `q` (required), `subreddit`, `limit`

### Writing Assistant (No Reddit API calls)
- `POST /api/writing/analyze` — Analyze draft text
  - Body: `{ "text": "your draft content", "subreddit": "optional" }`

## Architecture

```
src/
├── index.ts                 # Express server entry point
├── routes/
│   ├── auth.ts              # Reddit OAuth2 flow
│   ├── analysis.ts          # Content analysis endpoints (read-only)
│   └── writing.ts           # Writing assistant (offline, no API calls)
├── services/
│   ├── redditClient.ts      # Snoowrap client with rate limiting
│   ├── analyzer.ts          # Content analysis logic
│   └── writingAssistant.ts  # Writing suggestion engine
├── middleware/
│   └── errorHandler.ts      # Global error handling
├── utils/
│   └── rateLimiter.ts       # Rate limiting & retry logic
└── types/
    └── reddit.ts            # TypeScript type definitions
```

## Privacy & Data Handling

- Only reads publicly available Reddit content
- Does not store or cache Reddit content in any database
- User authentication tokens are handled client-side
- No personal data of other Reddit users is collected
- All analysis is performed in-memory and discarded after response

## License

MIT
