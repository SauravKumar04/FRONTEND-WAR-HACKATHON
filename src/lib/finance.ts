export const currency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export const compactCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export const relativeDate = (value: string) => {
  const days = Math.ceil(
    (new Date(value).getTime() - new Date("2026-07-25").getTime()) / 86_400_000,
  );
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `In ${days} days`;
  return `${Math.abs(days)} days ago`;
};

export const maskAccount = (digits: string) => `•••• ${digits.slice(-4)}`;

export const percentage = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 0 }).format(value);

export const clamp = (value: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, value));

export function simplifyDebts(
  balances: ReadonlyArray<{ name: string; balance: number }>,
) {
  const creditors = balances
    .filter((item) => item.balance > 0)
    .map((item) => ({ ...item }))
    .sort((a, b) => b.balance - a.balance);
  const debtors = balances
    .filter((item) => item.balance < 0)
    .map((item) => ({ ...item, balance: Math.abs(item.balance) }))
    .sort((a, b) => b.balance - a.balance);
  const settlements: Array<{ from: string; to: string; amount: number }> = [];
  let creditor = 0;
  let debtor = 0;
  while (creditor < creditors.length && debtor < debtors.length) {
    const amount = Math.min(creditors[creditor].balance, debtors[debtor].balance);
    if (amount > 0) {
      settlements.push({
        from: debtors[debtor].name,
        to: creditors[creditor].name,
        amount: Math.round(amount),
      });
    }
    creditors[creditor].balance -= amount;
    debtors[debtor].balance -= amount;
    if (creditors[creditor].balance < 1) creditor += 1;
    if (debtors[debtor].balance < 1) debtor += 1;
  }
  return settlements;
}
