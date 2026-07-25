import {
  Plane,
  ShoppingBasket,
  BookOpen,
  Bus,
  HeartPulse,
  Gamepad2,
  House,
  Zap,
  PiggyBank,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";

export type NavId =
  | "dashboard"
  | "accounts"
  | "budget"
  | "transactions"
  | "split"
  | "analytics"
  | "goals"
  | "settings";

export type Account = {
  id: string;
  name: string;
  type: string;
  number: string;
  balance: number;
  accent: string;
  flow: number[];
};

export type Transaction = {
  id: string;
  merchant: string;
  category: string;
  account: string;
  amount: number;
  date: string;
  status: "Completed" | "Pending";
  kind: "expense" | "income";
};

export type BudgetCategory = {
  id: string;
  name: string;
  allocated: number;
  spent: number;
  color: string;
  Icon: typeof House;
  locked?: boolean;
};

export const accounts: Account[] = [
  { id: "hdfc", name: "HDFC Salary", type: "Salary account", number: "1842", balance: 78240, accent: "#d7ff64", flow: [42, 48, 40, 60, 54, 72, 64] },
  { id: "sbi", name: "SBI Reserve", type: "Savings account", number: "5903", balance: 124600, accent: "#84a7ff", flow: [28, 32, 38, 36, 48, 52, 61] },
  { id: "icici", name: "ICICI Everyday", type: "Current account", number: "2871", balance: 36810, accent: "#ff9b72", flow: [62, 58, 48, 54, 39, 44, 36] },
  { id: "axis", name: "Axis Credit", type: "Credit card", number: "9034", balance: -12840, accent: "#d5a6ff", flow: [70, 68, 60, 53, 48, 44, 38] },
  { id: "cash", name: "Cash Pocket", type: "Cash wallet", number: "0107", balance: 4250, accent: "#64d8c1", flow: [31, 28, 24, 30, 24, 19, 22] },
  { id: "upi", name: "UPI Lite", type: "Digital wallet", number: "7741", balance: 2180, accent: "#ffd166", flow: [18, 24, 20, 30, 16, 26, 18] },
];

export const transactions: Transaction[] = [
  { id: "t1", merchant: "Swiggy", category: "Food", account: "HDFC Salary", amount: -640, date: "2026-07-25", status: "Completed", kind: "expense" },
  { id: "t2", merchant: "Salary · Orbit Labs", category: "Income", account: "HDFC Salary", amount: 86000, date: "2026-07-24", status: "Completed", kind: "income" },
  { id: "t3", merchant: "Bangalore Metro", category: "Transport", account: "UPI Lite", amount: -320, date: "2026-07-24", status: "Completed", kind: "expense" },
  { id: "t4", merchant: "Rent · July", category: "Housing", account: "HDFC Salary", amount: -18500, date: "2026-07-23", status: "Completed", kind: "expense" },
  { id: "t5", merchant: "Blinkit", category: "Groceries", account: "ICICI Everyday", amount: -2140, date: "2026-07-22", status: "Completed", kind: "expense" },
  { id: "t6", merchant: "Netflix", category: "Subscriptions", account: "Axis Credit", amount: -649, date: "2026-07-21", status: "Pending", kind: "expense" },
  { id: "t7", merchant: "Freelance · Studio Mono", category: "Income", account: "SBI Reserve", amount: 12500, date: "2026-07-20", status: "Completed", kind: "income" },
  { id: "t8", merchant: "Apollo Pharmacy", category: "Health", account: "ICICI Everyday", amount: -1860, date: "2026-07-19", status: "Completed", kind: "expense" },
  { id: "t9", merchant: "BookMyShow", category: "Entertainment", account: "Axis Credit", amount: -920, date: "2026-07-18", status: "Completed", kind: "expense" },
  { id: "t10", merchant: "MakeMyTrip", category: "Travel", account: "Axis Credit", amount: -6840, date: "2026-07-16", status: "Completed", kind: "expense" },
  { id: "t11", merchant: "Amazon", category: "Shopping", account: "Axis Credit", amount: -3280, date: "2026-07-15", status: "Completed", kind: "expense" },
  { id: "t12", merchant: "Cashback", category: "Refund", account: "UPI Lite", amount: 240, date: "2026-07-14", status: "Completed", kind: "income" },
];

export const initialBudgets: BudgetCategory[] = [
  { id: "housing", name: "Housing", allocated: 18500, spent: 18500, color: "#ff9b72", Icon: House, locked: true },
  { id: "food", name: "Food", allocated: 12000, spent: 9840, color: "#ffd166", Icon: ShoppingBasket },
  { id: "transport", name: "Transport", allocated: 6500, spent: 3820, color: "#84a7ff", Icon: Bus },
  { id: "education", name: "Learning", allocated: 5500, spent: 2150, color: "#d5a6ff", Icon: BookOpen },
  { id: "bills", name: "Bills", allocated: 7000, spent: 5780, color: "#64d8c1", Icon: Zap },
  { id: "health", name: "Health", allocated: 4000, spent: 1860, color: "#ff8d9a", Icon: HeartPulse },
  { id: "shopping", name: "Shopping", allocated: 6500, spent: 3280, color: "#f39dd8", Icon: ShoppingBag },
  { id: "fun", name: "Leisure", allocated: 4500, spent: 3790, color: "#a3d977", Icon: Gamepad2 },
  { id: "invest", name: "Investments", allocated: 8000, spent: 8000, color: "#8fc6ff", Icon: TrendingUp, locked: true },
  { id: "travel", name: "Travel", allocated: 9000, spent: 6840, color: "#ffb56b", Icon: Plane },
  { id: "emergency", name: "Emergency", allocated: 6500, spent: 0, color: "#72d5b0", Icon: PiggyBank, locked: true },
  { id: "other", name: "Flexible", allocated: 3000, spent: 1240, color: "#a7afc2", Icon: Wallet },
];

export const cashflow = [
  { month: "Feb", income: 82, expense: 58 },
  { month: "Mar", income: 86, expense: 62 },
  { month: "Apr", income: 86, expense: 73 },
  { month: "May", income: 94, expense: 68 },
  { month: "Jun", income: 86, expense: 66 },
  { month: "Jul", income: 99, expense: 63 },
];

export const goals = [
  { id: "g1", name: "Emergency runway", target: 300000, saved: 184600, due: "March 2027", monthly: 14500, color: "#d7ff64", status: "1 month ahead" },
  { id: "g2", name: "Japan, slowly", target: 180000, saved: 68400, due: "November 2027", monthly: 6200, color: "#ff9b72", status: "On track" },
  { id: "g3", name: "Studio laptop", target: 165000, saved: 112500, due: "December 2026", monthly: 8750, color: "#84a7ff", status: "On track" },
  { id: "g4", name: "Higher education", target: 600000, saved: 96000, due: "July 2029", monthly: 14000, color: "#d5a6ff", status: "Needs ₹1,800 more" },
];

export const navItems: Array<{ id: NavId; label: string }> = [
  { id: "dashboard", label: "Overview" },
  { id: "accounts", label: "Accounts" },
  { id: "budget", label: "Budget studio" },
  { id: "transactions", label: "Transactions" },
  { id: "split", label: "Shared" },
  { id: "analytics", label: "Analytics" },
  { id: "goals", label: "Goals" },
  { id: "settings", label: "Settings" },
];
