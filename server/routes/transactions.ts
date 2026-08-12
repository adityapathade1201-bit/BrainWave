import { Router } from 'express';

import { evaluateTransaction } from '../services/policyEngine';

import {
  findAgentByIdOrName,
  updateAgentStats,
  resetAgentsData,
} from '../data/agents';

import { getPolicy } from '../data/policies';

import {
  getTransactions,
  addTransaction,
  resetTransactionsData,
} from '../data/transactions';

const router = Router();

// =========================================================
// GET /api/transactions
// Return transaction history
// =========================================================

router.get('/', (_req, res) => {
  return res.json(getTransactions());
});

// =========================================================
// POST /api/transactions/check
// Evaluate payment request against policy engine
// =========================================================

router.post('/check', (req, res) => {
  try {
    const {
      agentId,
      agentName,
      merchant,
      amount,
    } = req.body;

    // ---------------------------------------------
    // Validate request
    // ---------------------------------------------

    if (
      !merchant ||
      amount === undefined ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        error:
          'Invalid payment request. Merchant and positive amount are required.',
      });
    }

    const numericAmount = Number(amount);

    // ---------------------------------------------
    // Find agent
    // ---------------------------------------------

    const targetAgentQuery =
      agentId || agentName;

    const agent =
      findAgentByIdOrName(targetAgentQuery);

    // ---------------------------------------------
    // Get current policy
    // ---------------------------------------------

    const policy = getPolicy();

    // ---------------------------------------------
    // Get transaction history
    // ---------------------------------------------

    const history = getTransactions();

    // ---------------------------------------------
    // Evaluate transaction
    // ---------------------------------------------

    const evaluation =
      evaluateTransaction(
        {
          agentId:
            agent?.id ||
            targetAgentQuery,

          agentName:
            agent?.name ||
            targetAgentQuery,

          merchant,

          amount: numericAmount,
        },

        agent,

        policy,

        history
      );

    // ---------------------------------------------
    // Save transaction
    // ---------------------------------------------

    addTransaction(
      evaluation.transaction
    );

    // ---------------------------------------------
    // Update agent statistics
    //
    // IMPORTANT:
    // Frequency counter increments for every attempt.
    // Spending only increases for APPROVED.
    // ---------------------------------------------

    if (
      evaluation.transaction.agentId
    ) {
      updateAgentStats(
        evaluation.transaction.agentId,

        evaluation.transaction.amount,

        evaluation.decision === 'APPROVED'
      );
    }

    // ---------------------------------------------
    // Return evaluation
    // ---------------------------------------------

    return res.json(evaluation);
  } catch (error) {
    console.error(
      'Error checking transaction:',
      error
    );

    return res.status(500).json({
      error:
        'Failed to evaluate transaction against policy engine.',
    });
  }
});

// =========================================================
// POST /api/transactions/reset
// Reset demo/runtime data
// =========================================================

router.post('/reset', (_req, res) => {
  try {
    resetTransactionsData();

    resetAgentsData();

    return res.json({
      success: true,
      message:
        'Demo transaction and agent data reset successfully.',
    });
  } catch (error) {
    console.error(
      'Error resetting demo data:',
      error
    );

    return res.status(500).json({
      success: false,
      error:
        'Failed to reset demo data.',
    });
  }
});

export default router;