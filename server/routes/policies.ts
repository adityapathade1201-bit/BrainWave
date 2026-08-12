import { Router } from 'express';
import { getPolicy, updatePolicy } from '../data/policies';

const router = Router();

// GET /api/policies - Get current active policies
router.get('/', (_req, res) => {
  res.json(getPolicy());
});

// PUT /api/policies - Update active policies
router.put('/', (req, res) => {
  try {
    const updated = updatePolicy(req.body);
    res.json(updated);
  } catch (error) {
    console.error('Error updating policies:', error);
    res.status(500).json({ error: 'Failed to update policy settings.' });
  }
});

export default router;
