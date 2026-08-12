import express from 'express';
import cors from 'cors';
import transactionRoutes from './routes/transactions';
import policyRoutes from './routes/policies';
import agentRoutes from './routes/agents';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());

// Routes
app.use('/api/transactions', transactionRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/agents', agentRoutes);

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'AgentGuard Policy Engine',
  });
});

// Start Express server
app.listen(PORT, () => {
  console.log(`🛡️ AgentGuard Policy Engine running on http://localhost:${PORT}`);
});
