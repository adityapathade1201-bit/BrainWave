import type { Transaction } from '../types';

export let transactionsHistory: Transaction[] = [];

export function getTransactions(): Transaction[] {
  return transactionsHistory;
}

export function addTransaction(tx: Transaction): Transaction {
  transactionsHistory.unshift(tx);
  return tx;
}

export function resetTransactionsData() {
  transactionsHistory = [];
}