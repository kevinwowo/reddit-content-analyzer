import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { analysisRouter } from './routes/analysis';
import { writingRouter } from './routes/writing';
import { authRouter } from './routes/auth';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

// Routes
app.use('/auth', authRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/writing', writingRouter);

// Error handling
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Reddit Content Analyzer running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  GET  /health');
  console.log('  GET  /auth/login');
  console.log('  GET  /auth/callback');
  console.log('  GET  /api/analysis/subreddit/:name');
  console.log('  GET  /api/analysis/post/:id');
  console.log('  GET  /api/analysis/search?q=query');
  console.log('  POST /api/writing/analyze');
});
