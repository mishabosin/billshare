export interface Transaction {
  from: string;
  to: string;
  amount: number;
}

/**
 * Simplifies a list of transactions to the minimal number of payments.
 */
export function simplifyDebts(transactions: Transaction[]): Transaction[] {
  const balances: Record<string, number> = {};

  // Calculate net balances
  for (const tx of transactions) {
    balances[tx.from] = (balances[tx.from] || 0) - tx.amount;
    balances[tx.to] = (balances[tx.to] || 0) + tx.amount;
  }

  // Separate into debtors and creditors
  const debtors: { person: string; amount: number }[] = [];
  const creditors: { person: string; amount: number }[] = [];

  for (const [person, amount] of Object.entries(balances)) {
    if (amount < -0.001) debtors.push({ person, amount: -amount });
    else if (amount > 0.001) creditors.push({ person, amount });
  }

  const result: Transaction[] = [];
  let d = 0;
  let c = 0;

  // Greedily match debtors to creditors
  while (d < debtors.length && c < creditors.length) {
    const debtor = debtors[d];
    const creditor = creditors[c];

    // The amount to settle is the minimum of what debtor owes and creditor is owed
    const settledAmount = Math.min(debtor.amount, creditor.amount);

    // Record the transaction
    result.push({
      from: debtor.person,
      to: creditor.person,
      amount: Math.round(settledAmount * 100) / 100, // round to 2 decimals
    });

    // Update remaining balances
    debtor.amount -= settledAmount;
    creditor.amount -= settledAmount;

    // Move to next debtor/creditor if fully settled
    if (debtor.amount < 0.001) d++;
    if (creditor.amount < 0.001) c++;
  }

  return result;
}
