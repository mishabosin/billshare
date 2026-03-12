import { describe, it, expect } from 'vitest';
import { simplifyDebts, type Transaction } from './simplifyDebts';

describe('simplifyDebts', () => {
  it('should return empty when no transactions', () => {
    expect(simplifyDebts([])).toEqual([]);
  });

  it('should handle simple A owes B', () => {
    const transactions: Transaction[] = [{ from: 'A', to: 'B', amount: 10 }];
    const result = simplifyDebts(transactions);
    expect(result).toEqual([{ from: 'A', to: 'B', amount: 10 }]);
  });

  it('should simplify A owes B, B owes C', () => {
    const transactions: Transaction[] = [
      { from: 'A', to: 'B', amount: 10 },
      { from: 'B', to: 'C', amount: 10 },
    ];
    // Expected: A owes C 10
    const result = simplifyDebts(transactions);
    expect(result.length).toBe(1);
    expect(result).toContainEqual({ from: 'A', to: 'C', amount: 10 });
  });

  it('should simplify cyclic debts (A owes B, B owes C, C owes A)', () => {
    const transactions: Transaction[] = [
      { from: 'A', to: 'B', amount: 10 },
      { from: 'B', to: 'C', amount: 10 },
      { from: 'C', to: 'A', amount: 10 },
    ];
    // Expected: No one owes anything
    const result = simplifyDebts(transactions);
    expect(result).toEqual([]);
  });

  it('should handle complex mixed debts', () => {
    const transactions: Transaction[] = [
      { from: 'A', to: 'B', amount: 20 },
      { from: 'B', to: 'C', amount: 15 },
      { from: 'C', to: 'A', amount: 5 },
      { from: 'D', to: 'A', amount: 10 },
    ];
    // Balances:
    // A: -20 + 5 + 10 = -5
    // B: 20 - 15 = 5
    // C: 15 - 5 = 10
    // D: -10

    // So D owes 10, A owes 5. B is owed 5, C is owed 10.
    // Minimum transactions could be D pays C 10, A pays B 5
    const result = simplifyDebts(transactions);
    expect(result.length).toBe(2);

    // The exact matches might vary based on greedy vs optimal, but
    // we can check if balances are preserved.
    const getBalances = (txs: Transaction[]) => {
      const balances: Record<string, number> = {};
      for (const tx of txs) {
        balances[tx.from] = (balances[tx.from] || 0) - tx.amount;
        balances[tx.to] = (balances[tx.to] || 0) + tx.amount;
      }
      return balances;
    };

    const originalBalances = getBalances(transactions);
    const newBalances = getBalances(result);

    // Ensure the net balances after simplification are identical
    Object.keys(originalBalances).forEach((person) => {
      expect(newBalances[person] || 0).toBe(originalBalances[person] || 0);
    });
  });
});
