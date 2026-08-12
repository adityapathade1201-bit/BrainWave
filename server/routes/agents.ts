import { Router } from 'express';
import { getAgents } from '../data/agents';

const router = Router();

// GET /api/agents - Get available AI agents
router.get('/', (_req, res) => {
  res.json(getAgents());
});

export default router;
