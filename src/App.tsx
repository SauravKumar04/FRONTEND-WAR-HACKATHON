"use client";

import {
  Activity,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  CirclePlus,
  Command,
  CreditCard,
  Download,
  Ellipsis,
  Eye,
  EyeOff,
  Filter,
  Goal,
  House,
  Landmark,
  LayoutDashboard,
  Lightbulb,
  LockKeyhole,
  Menu,
  Moon,
  MoreHorizontal,
  Pencil,
  PieChart,
  Plus,
  ReceiptText,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Split,
  Sun,
  Target,
  TrendingDown,
  TrendingUp,
  Upload,
  Users,
  WalletCards,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  accounts,
  cashflow,
  goals as seededGoals,
  initialBudgets,
  navItems,
  transactions,
  type BudgetCategory,
  type NavId,
} from "./data/financeData";
import {
  clamp,
  compactCurrency,
  currency,
  formatDate,
  maskAccount,
  relativeDate,
  simplifyDebts,
} from "./lib/finance";

const iconMap: Record<NavId, LucideIcon> = {
  dashboard: LayoutDashboard,
  accounts: WalletCards,
  budget: PieChart,
  transactions: ReceiptText,
  split: Users,
  analytics: BarChart3,
  goals: Target,
  settings: Settings,
};

const pageTitles: Record<NavId, { eyebrow: string; title: string; description: string }> = {
  dashboard: {
    eyebrow: "Saturday, 25 July",
    title: "Your money, in motion.",
    description: "A clear view of what arrived, what moved, and what needs your attention.",
  },
  accounts: {
    eyebrow: "Six local accounts",
    title: "Every balance, one horizon.",
    description: "Simulated accounts update locally. No bank connection is made.",
  },
  budget: {
    eyebrow: "July allocation",
    title: "Give every rupee a purpose.",
    description: "Shape this month’s plan. Every change updates your orbit instantly.",
  },
  transactions: {
    eyebrow: "192 records · 6 months",
    title: "Find the story behind a spend.",
    description: "Search, filter, recategorise, and export your local transaction history.",
  },
  split: {
    eyebrow: "Five active groups",
    title: "Shared, without the awkward.",
    description: "Track who paid, simplify debts, and settle the fewest possible transfers.",
  },
  analytics: {
    eyebrow: "February — July 2026",
    title: "Patterns worth noticing.",
    description: "See where momentum is building and where spending is quietly drifting.",
  },
  goals: {
    eyebrow: "Four active goals",
    title: "Make future money feel real.",
    description: "Small contributions, visible momentum, and an honest path to each target.",
  },
  settings: {
    eyebrow: "Local workspace",
    title: "Make Orbit yours.",
    description: "Set your appearance, financial rules, notifications, and local data controls.",
  },
};

function useLocalTheme() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const stored = localStorage.getItem("orbit-theme");
    const next =
      stored === "light" || stored === "dark"
        ? stored
        : window.matchMedia("(prefers-color-scheme: light)").matches
          ? "light"
          : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }, []);
  const toggle = () =>
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("orbit-theme", next);
      return next;
    });
  return { theme, toggle };
}

function OrbitMark({
  compact = false,
  onClick,
}: {
  compact?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <span />
      </span>
      {!compact && (
        <span className="brand-type">
          Orbit <b>Finance</b>
        </span>
      )}
    </>
  );
  if (onClick) {
    return (
      <button
        className={`brand brand-button ${compact ? "compact" : ""}`}
        aria-label="Open Orbit Finance landing page"
        title="Back to landing page"
        type="button"
        onClick={onClick}
      >
        {content}
      </button>
    );
  }
  return (
    <div className={`brand ${compact ? "compact" : ""}`} aria-label="Orbit Finance">
      {content}
    </div>
  );
}

function Button({
  children,
  icon: Icon,
  variant = "primary",
  onClick,
  type = "button",
  disabled,
  className = "",
}: {
  children: React.ReactNode;
  icon?: LucideIcon;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      className={`button ${variant} ${className}`}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {Icon && <Icon size={17} strokeWidth={1.9} />}
      <span>{children}</span>
    </motion.button>
  );
}

function IconButton({
  label,
  icon: Icon,
  onClick,
  badge,
}: {
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  badge?: boolean;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      className="icon-button"
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon size={19} strokeWidth={1.8} />
      {badge && <span className="notification-dot" />}
    </motion.button>
  );
}

function Sparkline({ values, color = "var(--accent)" }: { values: number[]; color?: string }) {
  const max = Math.max(...values);
  return (
    <div className="sparkline" aria-label={`Trend: ${values.join(", ")}`}>
      {values.map((value, index) => (
        <motion.i
          key={`${value}-${index}`}
          initial={{ height: 0 }}
          animate={{ height: `${Math.max(12, (value / max) * 100)}%` }}
          transition={{ delay: index * 0.035 }}
          style={{ background: color }}
        />
      ))}
    </div>
  );
}

function Progress({
  value,
  color = "var(--accent)",
  label,
}: {
  value: number;
  color?: string;
  label: string;
}) {
  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.span
        initial={{ width: 0 }}
        animate={{ width: `${clamp(value)}%` }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        style={{ background: color }}
      />
    </div>
  );
}

function EntryPage({ onOpen }: { onOpen: (fresh?: boolean) => void }) {
  return (
    <main className="entry-page">
      <header className="entry-nav">
        <OrbitMark />
        <span className="local-pill">
          <ShieldCheck size={15} /> Local demo
        </span>
      </header>

      <section className="entry-grid">
        <motion.div
          className="entry-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <span className="kicker">
            <span /> A calmer relationship with money
          </span>
          <h1>
            Give every rupee
            <br />
            <em>a purpose.</em>
          </h1>
          <p>
            Accounts, budgets, shared expenses, and goals—arranged around the life you
            actually want to fund.
          </p>
          <div className="entry-actions">
            <Button icon={ArrowRight} onClick={() => onOpen(false)}>
              Open demo workspace
            </Button>
            <Button variant="secondary" onClick={() => onOpen(true)}>
              Start fresh
            </Button>
          </div>
          <div className="privacy-line">
            <LockKeyhole size={15} />
            <span>Your demo data stays in this browser. No bank account is connected.</span>
          </div>
        </motion.div>

        <motion.div
          className="entry-orbit-stage"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          aria-label="Preview of the monthly allocation orbit"
        >
          <div className="orbit-rings">
            <span className="ring ring-one" />
            <span className="ring ring-two" />
            <span className="ring ring-three" />
            <div className="orbit-core">
              <span>Monthly income</span>
              <strong>₹98,500</strong>
              <small>₹4,500 free</small>
            </div>
            {[
              { label: "Home", value: "₹18.5k", icon: House, className: "node-a" },
              { label: "Future", value: "₹14.5k", icon: Goal, className: "node-b" },
              { label: "Living", value: "₹31.2k", icon: Zap, className: "node-c" },
              { label: "Travel", value: "₹9k", icon: Sparkles, className: "node-d" },
            ].map((node, index) => (
              <motion.div
                className={`orbit-node ${node.className}`}
                key={node.label}
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, delay: index * 0.32 }}
              >
                <node.icon size={17} />
                <span>
                  <small>{node.label}</small>
                  <b>{node.value}</b>
                </span>
              </motion.div>
            ))}
          </div>
          <div className="entry-note">
            <span className="entry-note-icon">
              <TrendingUp size={18} />
            </span>
            <div>
              <b>Savings momentum</b>
              <small>Up 5% since last month</small>
            </div>
            <strong>19%</strong>
          </div>
        </motion.div>
      </section>
      <footer className="entry-footer">
        <span>Orbit Finance · Frontend experience</span>
        <span>Built for clarity, not financial advice.</span>
      </footer>
    </main>
  );
}

function Sidebar({
  page,
  setPage,
  collapsed,
  setCollapsed,
  onOpenLanding,
}: {
  page: NavId;
  setPage: (page: NavId) => void;
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  onOpenLanding: () => void;
}) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-head">
        <OrbitMark compact={collapsed} onClick={onOpenLanding} />
        <button
          className="collapse-button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          type="button"
        >
          <Menu size={18} />
        </button>
      </div>

      <nav aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = iconMap[item.id];
          return (
            <button
              type="button"
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => setPage(item.id)}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              {!collapsed && <span>{item.label}</span>}
              {item.id === "budget" && !collapsed && <i>Signature</i>}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="health-mini">
            <div>
              <span>Orbit score</span>
              <strong>82</strong>
            </div>
            <Progress value={82} label="Financial health score: 82 out of 100" />
            <small>Strong · up 4 pts</small>
          </div>
        )}
        <button className="profile-chip" type="button">
          <span className="avatar">SK</span>
          {!collapsed && (
            <span>
              <b>Saurav Kumar</b>
              <small>Demo workspace</small>
            </span>
          )}
          {!collapsed && <MoreHorizontal size={18} />}
        </button>
      </div>
    </aside>
  );
}

function Topbar({
  onCommand,
  theme,
  toggleTheme,
  onNotifications,
}: {
  onCommand: () => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  onNotifications: () => void;
}) {
  return (
    <header className="topbar">
      <button className="search-trigger" onClick={onCommand} type="button">
        <Search size={17} />
        <span>Search anything</span>
        <kbd>⌘ K</kbd>
      </button>
      <div className="topbar-actions">
        <IconButton
          label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          icon={theme === "dark" ? Sun : Moon}
          onClick={toggleTheme}
        />
        <IconButton
          label="Open notifications"
          icon={Bell}
          badge
          onClick={onNotifications}
        />
      </div>
    </header>
  );
}

function PageHeader({
  page,
  action,
}: {
  page: NavId;
  action?: React.ReactNode;
}) {
  const content = pageTitles[page];
  return (
    <div className="page-header">
      <div>
        <span className="eyebrow">{content.eyebrow}</span>
        <h1>{content.title}</h1>
        <p>{content.description}</p>
      </div>
      {action && <div className="page-actions">{action}</div>}
    </div>
  );
}

function Dashboard({
  setPage,
  onAdd,
}: {
  setPage: (page: NavId) => void;
  onAdd: () => void;
}) {
  return (
    <div className="page">
      <PageHeader
        page="dashboard"
        action={
          <>
            <button className="month-select" type="button">
              July 2026 <ChevronDown size={15} />
            </button>
            <Button icon={Plus} onClick={onAdd}>
              Add transaction
            </Button>
          </>
        }
      />

      <section className="balance-hero">
        <div className="balance-main">
          <span className="section-label">Total net balance</span>
          <div className="balance-line">
            <h2>{currency(233240)}</h2>
            <span className="positive">
              <ArrowUpRight size={15} /> 8.4%
            </span>
          </div>
          <p>Across 6 simulated accounts · updated just now</p>
          <Sparkline values={[34, 40, 38, 54, 46, 62, 58, 68, 73, 70, 82, 88]} />
        </div>
        <div className="balance-stat">
          <span>Income</span>
          <strong>{currency(98740)}</strong>
          <small className="positive">+14.8% vs June</small>
        </div>
        <div className="balance-stat">
          <span>Spent</span>
          <strong>{currency(62910)}</strong>
          <small>64% of income</small>
        </div>
        <div className="balance-stat">
          <span>Saved</span>
          <strong>{currency(18830)}</strong>
          <small className="positive">19.1% savings rate</small>
        </div>
      </section>

      <section className="dashboard-grid">
        <div className="panel cashflow-panel">
          <div className="panel-head">
            <div>
              <span className="section-label">Cash flow</span>
              <h3>More arrived than left.</h3>
            </div>
            <button className="text-button" onClick={() => setPage("analytics")} type="button">
              Full analysis <ArrowRight size={15} />
            </button>
          </div>
          <CashflowChart />
          <div className="chart-legend">
            <span>
              <i className="income-key" /> Income
            </span>
            <span>
              <i className="expense-key" /> Spending
            </span>
            <b>July surplus {currency(35830)}</b>
          </div>
        </div>

        <div className="panel health-panel">
          <div className="panel-head">
            <div>
              <span className="section-label">Financial health</span>
              <h3>Strong momentum</h3>
            </div>
            <CircleHelp size={18} className="muted-icon" />
          </div>
          <div className="score-wrap">
            <div className="score-ring" style={{ "--score": "82%" } as React.CSSProperties}>
              <span>
                <strong>82</strong>
                <small>/ 100</small>
              </span>
            </div>
            <div className="score-factors">
              <div>
                <span>Savings rhythm</span>
                <b>92</b>
              </div>
              <Progress value={92} label="Savings rhythm: 92" />
              <div>
                <span>Budget control</span>
                <b>78</b>
              </div>
              <Progress value={78} color="#84a7ff" label="Budget control: 78" />
              <div>
                <span>Safety buffer</span>
                <b>71</b>
              </div>
              <Progress value={71} color="#ff9b72" label="Safety buffer: 71" />
            </div>
          </div>
          <button className="insight-strip" type="button" onClick={() => setPage("budget")}>
            <Lightbulb size={18} />
            <span>
              <b>A ₹2,000 shift could help.</b>
              <small>Move leisure money toward your emergency fund.</small>
            </span>
            <ArrowRight size={17} />
          </button>
        </div>

        <div className="panel budget-preview">
          <div className="panel-head">
            <div>
              <span className="section-label">Budget orbit</span>
              <h3>{currency(4500)} still unassigned</h3>
            </div>
            <button className="text-button" type="button" onClick={() => setPage("budget")}>
              Open studio <ArrowRight size={15} />
            </button>
          </div>
          <div className="budget-preview-body">
            <div className="mini-orbit">
              <span className="mini-core">
                <small>Used</small>
                <strong>64%</strong>
              </span>
              {initialBudgets.slice(0, 7).map((budget, index) => (
                <i
                  key={budget.id}
                  style={
                    {
                      "--angle": `${index * 51}deg`,
                      "--color": budget.color,
                      "--size": `${9 + (budget.allocated / 18500) * 10}px`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
            <div className="budget-list">
              {initialBudgets.slice(0, 4).map((budget) => (
                <div key={budget.id}>
                  <span>
                    <i style={{ background: budget.color }} />
                    {budget.name}
                  </span>
                  <b>{Math.round((budget.spent / budget.allocated) * 100)}%</b>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel upcoming-panel">
          <div className="panel-head">
            <div>
              <span className="section-label">Next seven days</span>
              <h3>Three payments due</h3>
            </div>
            <CalendarDays size={19} />
          </div>
          {[
            ["Electricity", "27 Jul", 2180, Zap],
            ["Wi-Fi", "29 Jul", 999, Activity],
            ["Axis card", "1 Aug", 12840, CreditCard],
          ].map(([name, date, amount, Icon]) => {
            const PaymentIcon = Icon as LucideIcon;
            return (
              <div className="payment-row" key={String(name)}>
                <span className="payment-icon">
                  <PaymentIcon size={17} />
                </span>
                <span>
                  <b>{String(name)}</b>
                  <small>{String(date)}</small>
                </span>
                <strong>{currency(Number(amount))}</strong>
              </div>
            );
          })}
        </div>

        <div className="panel recent-panel">
          <div className="panel-head">
            <div>
              <span className="section-label">Recent activity</span>
              <h3>Latest transactions</h3>
            </div>
            <button className="text-button" onClick={() => setPage("transactions")} type="button">
              View all <ArrowRight size={15} />
            </button>
          </div>
          <TransactionRows items={transactions.slice(0, 5)} />
        </div>

        <div className="panel shared-panel">
          <div className="shared-top">
            <span className="section-label">Shared expenses</span>
            <span className="avatars">
              <i>AM</i>
              <i>RM</i>
              <i>KS</i>
            </span>
          </div>
          <h3>You’re owed {currency(1270)}</h3>
          <p>Across Goa Trip and Flat Expenses.</p>
          <div className="shared-balance">
            <span>
              <ArrowDownLeft size={16} /> You are owed
            </span>
            <strong>{currency(2670)}</strong>
          </div>
          <div className="shared-balance muted">
            <span>
              <ArrowUpRight size={16} /> You owe
            </span>
            <strong>{currency(1400)}</strong>
          </div>
          <Button variant="secondary" icon={Split} onClick={() => setPage("split")}>
            Review settlements
          </Button>
        </div>
      </section>
    </div>
  );
}

function CashflowChart() {
  const max = Math.max(...cashflow.flatMap((item) => [item.income, item.expense]));
  return (
    <div className="cashflow-chart" aria-label="Income versus expenses from February to July">
      <div className="chart-grid">
        {[100, 75, 50, 25, 0].map((value) => (
          <span key={value}>
            <b>{value === 0 ? "₹0" : `₹${value}k`}</b>
          </span>
        ))}
      </div>
      <div className="bar-groups">
        {cashflow.map((item) => (
          <div className="bar-group" key={item.month}>
            <span className="bars">
              <motion.i
                className="income"
                initial={{ height: 0 }}
                animate={{ height: `${(item.income / max) * 100}%` }}
              />
              <motion.i
                className="expense"
                initial={{ height: 0 }}
                animate={{ height: `${(item.expense / max) * 100}%` }}
              />
            </span>
            <small>{item.month}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function TransactionRows({
  items,
  detailed = false,
}: {
  items: typeof transactions;
  detailed?: boolean;
}) {
  return (
    <div className={`transaction-list ${detailed ? "detailed" : ""}`}>
      {items.map((transaction) => (
        <button className="transaction-row" key={transaction.id} type="button">
          <span className={`transaction-icon ${transaction.kind}`}>
            {transaction.kind === "income" ? (
              <ArrowDownLeft size={18} />
            ) : (
              <ArrowUpRight size={18} />
            )}
          </span>
          <span className="transaction-name">
            <b>{transaction.merchant}</b>
            <small>
              {transaction.category} · {transaction.account}
            </small>
          </span>
          {detailed && (
            <span className="transaction-date">
              <b>{formatDate(transaction.date)}</b>
              <small>{transaction.status}</small>
            </span>
          )}
          <span className={`transaction-amount ${transaction.kind}`}>
            {transaction.amount > 0 ? "+" : ""}
            {currency(transaction.amount)}
            <small>{relativeDate(transaction.date)}</small>
          </span>
          <Ellipsis size={18} className="row-more" />
        </button>
      ))}
    </div>
  );
}

function AccountsPage({ toast }: { toast: (message: string) => void }) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [transfer, setTransfer] = useState(false);
  return (
    <div className="page">
      <PageHeader
        page="accounts"
        action={
          <>
            <Button variant="secondary" icon={ArrowLeftRight} onClick={() => setTransfer(true)}>
              Transfer
            </Button>
            <Button icon={Plus} onClick={() => toast("New simulated account ready to configure.")}>
              Add account
            </Button>
          </>
        }
      />
      <div className="account-total-line">
        <div>
          <span>Combined net balance</span>
          <strong>{currency(233240)}</strong>
        </div>
        <div>
          <span>This month</span>
          <b className="positive">+{currency(35830)}</b>
        </div>
        <p>
          <ShieldCheck size={16} /> These accounts are simulated and stored only on this
          device.
        </p>
      </div>
      <section className="account-grid">
        {accounts.map((account, index) => {
          const isHidden = hidden.includes(account.id);
          return (
            <motion.article
              className="account-card"
              key={account.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.045 }}
              style={{ "--account": account.accent } as React.CSSProperties}
            >
              <div className="account-head">
                <span className="account-monogram">{account.name.slice(0, 1)}</span>
                <span>
                  <b>{account.name}</b>
                  <small>
                    {account.type} · {maskAccount(account.number)}
                  </small>
                </span>
                <button
                  type="button"
                  aria-label={isHidden ? "Show balance" : "Hide balance"}
                  onClick={() =>
                    setHidden((current) =>
                      current.includes(account.id)
                        ? current.filter((id) => id !== account.id)
                        : [...current, account.id],
                    )
                  }
                >
                  {isHidden ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="account-balance">
                <span>Available</span>
                <strong>{isHidden ? "₹ ••••••" : currency(account.balance)}</strong>
              </div>
              <Sparkline values={account.flow} color={account.accent} />
              <div className="account-foot">
                <span>Updated 2 min ago</span>
                <button type="button">
                  Details <ArrowRight size={14} />
                </button>
              </div>
            </motion.article>
          );
        })}
      </section>
      <AnimatePresence>
        {transfer && (
          <Modal title="Move money locally" onClose={() => setTransfer(false)}>
            <div className="transfer-flow">
              <label>
                From
                <select defaultValue="hdfc">
                  {accounts.slice(0, 3).map((account) => (
                    <option value={account.id} key={account.id}>
                      {account.name} · {currency(account.balance)}
                    </option>
                  ))}
                </select>
              </label>
              <ArrowDownLeft size={20} />
              <label>
                To
                <select defaultValue="sbi">
                  {accounts.slice(0, 3).map((account) => (
                    <option value={account.id} key={account.id}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Amount
                <div className="currency-input">
                  <span>₹</span>
                  <input type="number" defaultValue="5000" min="1" />
                </div>
              </label>
            </div>
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setTransfer(false)}>
                Cancel
              </Button>
              <Button
                icon={ArrowLeftRight}
                onClick={() => {
                  setTransfer(false);
                  toast("₹5,000 moved to SBI Reserve. Undo");
                }}
              >
                Confirm transfer
              </Button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function BudgetPage({ toast }: { toast: (message: string) => void }) {
  const monthlyIncome = 98500;
  const [budgets, setBudgets] = useState(initialBudgets);
  const [history, setHistory] = useState<BudgetCategory[][]>([]);
  const total = budgets.reduce((sum, item) => sum + item.allocated, 0);
  const unallocated = monthlyIncome - total;
  const updateBudget = (id: string, amount: number) => {
    setHistory((current) => [...current.slice(-9), budgets]);
    setBudgets((current) =>
      current.map((item) =>
        item.id === id ? { ...item, allocated: Math.max(0, amount) } : item,
      ),
    );
  };
  const undo = () => {
    const previous = history.at(-1);
    if (!previous) return;
    setBudgets(previous);
    setHistory((current) => current.slice(0, -1));
    toast("Last allocation restored.");
  };
  return (
    <div className="page budget-page">
      <PageHeader
        page="budget"
        action={
          <>
            <Button variant="secondary" icon={RotateCcw} onClick={undo} disabled={!history.length}>
              Undo
            </Button>
            <Button icon={Check} onClick={() => toast("July budget saved locally.")}>
              Save plan
            </Button>
          </>
        }
      />
      <div className="budget-toolbar">
        <div>
          <span>Income to allocate</span>
          <strong>{currency(monthlyIncome)}</strong>
          <button type="button" aria-label="Edit monthly income">
            <Pencil size={14} />
          </button>
        </div>
        <span className={unallocated < 0 ? "allocation-danger" : "allocation-free"}>
          {unallocated < 0
            ? `${currency(Math.abs(unallocated))} overallocated`
            : `${currency(unallocated)} unallocated`}
        </span>
        <div className="budget-toolbar-actions">
          <button type="button">Copy June</button>
          <button type="button">
            <SlidersHorizontal size={15} /> Actual vs planned
          </button>
        </div>
      </div>
      <section className="studio-grid">
        <div className="studio-orbit-panel">
          <div className="orbit-guide">
            <span>
              Select a category, then use its slider or amount input. Keyboard controls work
              everywhere.
            </span>
          </div>
          <div className="budget-orbit" aria-label="Interactive allocation orbit">
            <div className="orbit-track track-a" />
            <div className="orbit-track track-b" />
            <div className={`budget-core ${unallocated < 0 ? "danger" : ""}`}>
              <small>Available</small>
              <strong>{currency(Math.max(0, unallocated))}</strong>
              <span>{Math.round((total / monthlyIncome) * 100)}% assigned</span>
            </div>
            {budgets.slice(0, 8).map((item, index) => (
              <button
                type="button"
                className={`budget-node budget-node-${index + 1}`}
                key={item.id}
                style={{ "--category": item.color } as React.CSSProperties}
                onClick={() => updateBudget(item.id, item.allocated + 500)}
                aria-label={`Add 500 rupees to ${item.name}`}
              >
                <item.Icon size={18} />
                <span>
                  <b>{item.name}</b>
                  <small>{compactCurrency(item.allocated)}</small>
                </span>
                {item.locked && <LockKeyhole size={12} />}
              </button>
            ))}
          </div>
          <div className="orbit-summary">
            <span>
              <b>{currency(total)}</b>
              <small>Allocated</small>
            </span>
            <span>
              <b>{currency(budgets.reduce((sum, item) => sum + item.spent, 0))}</b>
              <small>Spent</small>
            </span>
            <span>
              <b>{budgets.filter((item) => item.spent / item.allocated > 0.8).length}</b>
              <small>Near limits</small>
            </span>
          </div>
        </div>
        <div className="allocation-panel">
          <div className="panel-head">
            <div>
              <span className="section-label">Allocation map</span>
              <h3>Fine-tune your plan</h3>
            </div>
            <Button
              variant="ghost"
              icon={CirclePlus}
              onClick={() => toast("Custom category editor opened.")}
            >
              Category
            </Button>
          </div>
          <div className="allocation-list">
            {budgets.map((item) => {
              const usage = item.allocated ? (item.spent / item.allocated) * 100 : 0;
              return (
                <div
                  className={`allocation-row ${usage > 100 ? "over" : usage > 80 ? "near" : ""}`}
                  key={item.id}
                >
                  <span className="category-icon" style={{ background: item.color }}>
                    <item.Icon size={16} />
                  </span>
                  <div className="allocation-info">
                    <div>
                      <span>
                        <b>{item.name}</b>
                        {item.locked && <LockKeyhole size={12} />}
                      </span>
                      <span>
                        {currency(item.spent)} spent · {Math.round(usage)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="24000"
                      step="500"
                      value={item.allocated}
                      aria-label={`${item.name} budget`}
                      onChange={(event) => updateBudget(item.id, Number(event.target.value))}
                      style={{ "--range": `${(item.allocated / 24000) * 100}%`, "--category": item.color } as React.CSSProperties}
                    />
                  </div>
                  <div className="amount-stepper">
                    <button
                      type="button"
                      aria-label={`Reduce ${item.name} by 500 rupees`}
                      onClick={() => updateBudget(item.id, item.allocated - 500)}
                    >
                      −
                    </button>
                    <input
                      value={item.allocated}
                      type="number"
                      aria-label={`${item.name} allocation in rupees`}
                      onChange={(event) => updateBudget(item.id, Number(event.target.value))}
                    />
                    <button
                      type="button"
                      aria-label={`Increase ${item.name} by 500 rupees`}
                      onClick={() => updateBudget(item.id, item.allocated + 500)}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <div className="budget-insight">
        <Lightbulb size={20} />
        <div>
          <span className="section-label">Orbit suggestion</span>
          <b>Food spending is 18% higher than June.</b>
          <p>Shift ₹2,000 from leisure to savings to keep your emergency goal ahead.</p>
        </div>
        <Button variant="secondary" onClick={() => toast("Suggested shift applied.")}>
          Apply shift
        </Button>
      </div>
    </div>
  );
}

function TransactionsPage({ toast }: { toast: (message: string) => void }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | "income" | "expense">("all");
  const [view, setView] = useState<"table" | "timeline">("table");
  const filtered = useMemo(
    () =>
      transactions.filter(
        (item) =>
          (kind === "all" || item.kind === kind) &&
          `${item.merchant} ${item.category} ${item.account}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [query, kind],
  );
  const exportCsv = () => {
    const csv = [
      "Merchant,Category,Account,Amount,Date,Status",
      ...filtered.map((item) =>
        [item.merchant, item.category, item.account, item.amount, item.date, item.status].join(","),
      ),
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "orbit-transactions.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    toast(`${filtered.length} transactions exported as CSV.`);
  };
  return (
    <div className="page">
      <PageHeader
        page="transactions"
        action={
          <>
            <Button variant="secondary" icon={Download} onClick={exportCsv}>
              Export
            </Button>
            <Button icon={Plus} onClick={() => toast("Transaction composer opened.")}>
              Add transaction
            </Button>
          </>
        }
      />
      <section className="transaction-workspace">
        <div className="transaction-tools">
          <label className="filter-search">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Merchant, category, account…"
              aria-label="Search transactions"
            />
            {query && (
              <button onClick={() => setQuery("")} type="button" aria-label="Clear search">
                <X size={15} />
              </button>
            )}
          </label>
          <div className="segmented">
            {(["all", "income", "expense"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setKind(item)}
                className={kind === item ? "active" : ""}
                type="button"
              >
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
          <button className="filter-button" type="button">
            <Filter size={16} /> More filters <span>2</span>
          </button>
          <div className="view-switch">
            <button
              className={view === "table" ? "active" : ""}
              onClick={() => setView("table")}
              type="button"
              aria-label="Table view"
            >
              <ReceiptText size={17} />
            </button>
            <button
              className={view === "timeline" ? "active" : ""}
              onClick={() => setView("timeline")}
              type="button"
              aria-label="Timeline view"
            >
              <Activity size={17} />
            </button>
          </div>
        </div>
        <div className="active-filters">
          <span>
            July 2026 <X size={12} />
          </span>
          <span>
            All accounts <X size={12} />
          </span>
          <small>{filtered.length} matching transactions</small>
        </div>
        {filtered.length ? (
          <TransactionRows items={filtered} detailed />
        ) : (
          <EmptyState
            icon={Search}
            title="No matching transactions"
            text="Try removing a filter or use a broader search."
            action="Clear search"
            onAction={() => {
              setQuery("");
              setKind("all");
            }}
          />
        )}
      </section>
    </div>
  );
}

function SplitPage({ toast }: { toast: (message: string) => void }) {
  const [selected, setSelected] = useState("flat");
  const [settled, setSettled] = useState<string[]>([]);
  const groups = [
    { id: "flat", name: "Flat expenses", count: 4, you: 1270, color: "#d7ff64", icon: House },
    { id: "goa", name: "Goa trip", count: 5, you: 850, color: "#ff9b72", icon: Sparkles },
    { id: "dinner", name: "Weekend dinner", count: 6, you: -560, color: "#84a7ff", icon: ReceiptText },
    { id: "office", name: "Office lunch", count: 7, you: 0, color: "#d5a6ff", icon: Users },
  ];
  const balances = [
    { name: "Meera", balance: 1270 },
    { name: "Aarav", balance: 280 },
    { name: "Kabir", balance: -420 },
    { name: "Riya", balance: -1130 },
  ];
  const suggestions = simplifyDebts(balances);
  const current = groups.find((group) => group.id === selected)!;
  return (
    <div className="page">
      <PageHeader
        page="split"
        action={
          <>
            <Button variant="secondary" icon={Download} onClick={() => toast("Group summary exported.")}>
              Export
            </Button>
            <Button icon={Plus} onClick={() => toast("New shared expense is ready.")}>
              Add expense
            </Button>
          </>
        }
      />
      <section className="split-layout">
        <div className="group-rail">
          <div className="group-rail-head">
            <span>Your groups</span>
            <button type="button" aria-label="Create group">
              <Plus size={17} />
            </button>
          </div>
          {groups.map((group) => (
            <button
              type="button"
              key={group.id}
              className={selected === group.id ? "active" : ""}
              onClick={() => setSelected(group.id)}
              style={{ "--group": group.color } as React.CSSProperties}
            >
              <span className="group-icon">
                <group.icon size={18} />
              </span>
              <span>
                <b>{group.name}</b>
                <small>{group.count} members</small>
              </span>
              <strong className={group.you < 0 ? "negative" : group.you > 0 ? "positive" : ""}>
                {group.you === 0 ? "Settled" : currency(Math.abs(group.you))}
              </strong>
            </button>
          ))}
        </div>
        <div className="group-main">
          <div className="group-header">
            <div>
              <span className="group-identity" style={{ background: current.color }}>
                <current.icon size={22} />
              </span>
              <span>
                <h3>{current.name}</h3>
                <p>July 2026 · 12 expenses</p>
              </span>
            </div>
            <button className="icon-button" type="button" aria-label="Group options">
              <MoreHorizontal size={18} />
            </button>
          </div>
          <div className="split-summary">
            <div>
              <span>You are owed</span>
              <strong>{currency(1270)}</strong>
              <small>From 2 people</small>
            </div>
            <div>
              <span>Total group spend</span>
              <strong>{currency(18460)}</strong>
              <small>This month</small>
            </div>
            <div className="settlement-meter">
              <span>Settlement progress</span>
              <strong>68%</strong>
              <Progress value={68} label="Settlement progress: 68 percent" />
            </div>
          </div>
          <div className="member-balance-row">
            {balances.map((person) => (
              <span key={person.name}>
                <i>{person.name.slice(0, 1)}</i>
                <b>{person.name}</b>
                <small className={person.balance >= 0 ? "positive" : "negative"}>
                  {person.balance >= 0 ? "+" : "−"}
                  {currency(Math.abs(person.balance))}
                </small>
              </span>
            ))}
          </div>
          <div className="split-content-grid">
            <div className="expense-timeline">
              <div className="panel-head">
                <div>
                  <span className="section-label">Activity</span>
                  <h3>Expense timeline</h3>
                </div>
                <button className="text-button" type="button">
                  Filter <Filter size={14} />
                </button>
              </div>
              {[
                ["Groceries · Blinkit", "Paid by Meera", "25 Jul", 3240],
                ["Electricity", "Paid by Saurav", "22 Jul", 2180],
                ["Wi-Fi", "Paid by Kabir", "18 Jul", 999],
                ["House supplies", "Paid by Riya", "12 Jul", 1460],
              ].map(([title, paid, date, amount], index) => (
                <div className="timeline-row" key={String(title)}>
                  <span className="timeline-line">
                    <i />
                    {index < 3 && <b />}
                  </span>
                  <span>
                    <strong>{String(title)}</strong>
                    <small>
                      {String(paid)} · {String(date)}
                    </small>
                  </span>
                  <b>{currency(Number(amount))}</b>
                </div>
              ))}
            </div>
            <div className="settlement-card">
              <div className="panel-head">
                <div>
                  <span className="section-label">Smart simplify</span>
                  <h3>Suggested settlements</h3>
                </div>
                <ArrowLeftRight size={18} />
              </div>
              <p>Three transfers settle four balances—the fewest payments possible.</p>
              {suggestions.map((item, index) => {
                const id = `${item.from}-${item.to}`;
                const isSettled = settled.includes(id);
                return (
                  <div className={`settlement-row ${isSettled ? "done" : ""}`} key={id}>
                    <span className="settlement-avatars">
                      <i>{item.from.slice(0, 1)}</i>
                      <ArrowRight size={12} />
                      <i>{item.to.slice(0, 1)}</i>
                    </span>
                    <span>
                      <b>
                        {item.from} pays {item.to}
                      </b>
                      <small>{currency(item.amount)}</small>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSettled((currentSet) =>
                          currentSet.includes(id)
                            ? currentSet.filter((itemId) => itemId !== id)
                            : [...currentSet, id],
                        );
                        toast(isSettled ? "Settlement restored." : "Payment marked as settled.");
                      }}
                    >
                      {isSettled ? <RotateCcw size={15} /> : <Check size={15} />}
                      {isSettled ? "Undo" : "Settle"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function AnalyticsPage() {
  const categories = initialBudgets
    .slice()
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6);
  return (
    <div className="page">
      <PageHeader
        page="analytics"
        action={
          <button className="month-select" type="button">
            Last 6 months <ChevronDown size={15} />
          </button>
        }
      />
      <div className="analytics-kpis">
        {[
          ["Net cash flow", "+₹35,830", "+₹11,240", TrendingUp],
          ["Savings rate", "19.1%", "+5.1 pts", Goal],
          ["Average daily spend", "₹2,097", "−8.4%", TrendingDown],
          ["Recurring burden", "11.8%", "Healthy", RotateCcw],
        ].map(([label, value, change, Icon]) => {
          const MetricIcon = Icon as LucideIcon;
          return (
            <div key={String(label)}>
              <span>
                <MetricIcon size={17} /> {String(label)}
              </span>
              <strong>{String(value)}</strong>
              <small>{String(change)}</small>
            </div>
          );
        })}
      </div>
      <section className="analytics-grid">
        <div className="panel analytics-cashflow">
          <div className="panel-head">
            <div>
              <span className="section-label">Money in vs money out</span>
              <h3>Your margin is widening.</h3>
            </div>
            <span className="positive">+18% surplus</span>
          </div>
          <CashflowChart />
          <div className="insight-inline">
            <Lightbulb size={18} />
            <span>
              July spending fell by 4.5% while income grew by 14.8%.
            </span>
          </div>
        </div>
        <div className="panel category-analysis">
          <div className="panel-head">
            <div>
              <span className="section-label">Category share</span>
              <h3>Where July went</h3>
            </div>
            <PieChart size={18} />
          </div>
          <div className="category-donut">
            <div className="donut">
              <span>
                <b>{currency(62910)}</b>
                <small>Total spend</small>
              </span>
            </div>
            <div className="donut-legend">
              {categories.map((item) => (
                <div key={item.id}>
                  <span>
                    <i style={{ background: item.color }} /> {item.name}
                  </span>
                  <b>{Math.round((item.spent / 62910) * 100)}%</b>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="panel heatmap-panel">
          <div className="panel-head">
            <div>
              <span className="section-label">Spending rhythm</span>
              <h3>Weekends run warmer</h3>
            </div>
            <span className="muted-text">July 2026</span>
          </div>
          <div className="heatmap" aria-label="Daily spending heatmap for July 2026">
            {Array.from({ length: 35 }, (_, index) => (
              <i
                key={index}
                data-level={(index * 7 + index * index) % 5}
                title={`Day ${index + 1}`}
              />
            ))}
          </div>
          <div className="heatmap-foot">
            <span>Low</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <i key={level} data-level={level} />
            ))}
            <span>High</span>
          </div>
        </div>
        <div className="panel health-breakdown">
          <div className="panel-head">
            <div>
              <span className="section-label">Score composition</span>
              <h3>82 · Strong</h3>
            </div>
            <Activity size={18} />
          </div>
          {[
            ["Savings rhythm", 92, "#d7ff64"],
            ["Budget adherence", 78, "#84a7ff"],
            ["Emergency buffer", 71, "#ff9b72"],
            ["Payment coverage", 88, "#64d8c1"],
          ].map(([label, value, color]) => (
            <div className="health-row" key={String(label)}>
              <span>
                <b>{String(label)}</b>
                <small>{String(value)} / 100</small>
              </span>
              <Progress value={Number(value)} color={String(color)} label={`${label}: ${value}`} />
            </div>
          ))}
          <p>
            Your score is a local estimate based on savings, budgets, recurring costs, and
            coverage. It is not financial advice.
          </p>
        </div>
      </section>
    </div>
  );
}

function GoalsPage({ toast }: { toast: (message: string) => void }) {
  const [goalData, setGoalData] = useState(seededGoals);
  const contribute = (id: string) => {
    setGoalData((current) =>
      current.map((goal) =>
        goal.id === id ? { ...goal, saved: Math.min(goal.target, goal.saved + goal.monthly) } : goal,
      ),
    );
    toast("Monthly contribution added from HDFC Salary.");
  };
  return (
    <div className="page">
      <PageHeader
        page="goals"
        action={
          <Button icon={Plus} onClick={() => toast("New goal planner opened.")}>
            Create goal
          </Button>
        }
      />
      <div className="goals-overview">
        <div>
          <span>Total saved toward goals</span>
          <strong>{currency(goalData.reduce((sum, goal) => sum + goal.saved, 0))}</strong>
          <small>of {currency(goalData.reduce((sum, goal) => sum + goal.target, 0))}</small>
        </div>
        <div className="goal-orbit-summary">
          <span>
            <Target size={21} />
            <b>3 of 4</b>
            <small>Goals on track</small>
          </span>
          <Progress value={46} label="Overall goal funding: 46 percent" />
        </div>
      </div>
      <section className="goals-grid">
        {goalData.map((goal, index) => {
          const progress = (goal.saved / goal.target) * 100;
          const rotations = ["8deg", "-7deg", "10deg", "-9deg"];
          return (
            <motion.article
              className="goal-card"
              key={goal.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              style={{ "--goal": goal.color } as React.CSSProperties}
            >
              <div className="goal-card-top">
                <span className="goal-art">
                  <i style={{ transform: `rotate(${rotations[index]})` }} />
                  <Target size={24} />
                </span>
                <button type="button" aria-label={`Options for ${goal.name}`}>
                  <MoreHorizontal size={18} />
                </button>
              </div>
              <span className="goal-status">
                <Check size={13} /> {goal.status}
              </span>
              <h3>{goal.name}</h3>
              <p>{goal.due}</p>
              <div className="goal-money">
                <strong>{currency(goal.saved)}</strong>
                <span>of {currency(goal.target)}</span>
              </div>
              <Progress value={progress} color={goal.color} label={`${goal.name}: ${Math.round(progress)} percent`} />
              <div className="goal-card-foot">
                <span>
                  <small>Monthly</small>
                  <b>{currency(goal.monthly)}</b>
                </span>
                <span>
                  <small>Progress</small>
                  <b>{Math.round(progress)}%</b>
                </span>
              </div>
              <Button variant="secondary" icon={Plus} onClick={() => contribute(goal.id)}>
                Add contribution
              </Button>
            </motion.article>
          );
        })}
      </section>
    </div>
  );
}

function SettingsPage({
  theme,
  toggleTheme,
  toast,
}: {
  theme: "dark" | "light";
  toggleTheme: () => void;
  toast: (message: string) => void;
}) {
  const [notifications, setNotifications] = useState(true);
  return (
    <div className="page settings-page">
      <PageHeader page="settings" />
      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {[
            ["Appearance", Sun],
            ["Financial rules", SlidersHorizontal],
            ["Notifications", Bell],
            ["Data & privacy", ShieldCheck],
          ].map(([label, Icon], index) => {
            const SettingIcon = Icon as LucideIcon;
            return (
              <button className={index === 0 ? "active" : ""} type="button" key={String(label)}>
                <SettingIcon size={17} /> {String(label)}
              </button>
            );
          })}
        </nav>
        <div className="settings-main">
          <section className="settings-section">
            <div>
              <span className="section-label">Appearance</span>
              <h3>Choose your atmosphere</h3>
              <p>Both themes are tuned for contrast, density, and long financial sessions.</p>
            </div>
            <div className="theme-options">
              <button className={theme === "light" ? "active" : ""} type="button" onClick={() => theme !== "light" && toggleTheme()}>
                <span className="theme-preview light-preview">
                  <i />
                  <b />
                  <small />
                </span>
                <span>
                  <Sun size={17} /> Daylight
                </span>
                {theme === "light" && <Check size={16} />}
              </button>
              <button className={theme === "dark" ? "active" : ""} type="button" onClick={() => theme !== "dark" && toggleTheme()}>
                <span className="theme-preview dark-preview">
                  <i />
                  <b />
                  <small />
                </span>
                <span>
                  <Moon size={17} /> After dark
                </span>
                {theme === "dark" && <Check size={16} />}
              </button>
            </div>
          </section>
          <section className="settings-section">
            <div>
              <span className="section-label">Preferences</span>
              <h3>Financial rules</h3>
            </div>
            <div className="setting-row">
              <span>
                <b>Budget warning threshold</b>
                <small>Notify when a category reaches this amount.</small>
              </span>
              <select defaultValue="80">
                <option value="70">70%</option>
                <option value="80">80%</option>
                <option value="90">90%</option>
              </select>
            </div>
            <div className="setting-row">
              <span>
                <b>Monthly budget begins</b>
                <small>Used for recurring budget periods.</small>
              </span>
              <select defaultValue="1">
                <option value="1">1st of month</option>
                <option value="salary">Salary date</option>
              </select>
            </div>
            <div className="setting-row">
              <span>
                <b>Smart notifications</b>
                <small>Budget limits, payments, milestones, and shared balances.</small>
              </span>
              <button
                className={`switch ${notifications ? "on" : ""}`}
                type="button"
                role="switch"
                aria-checked={notifications}
                onClick={() => setNotifications(!notifications)}
              >
                <span />
              </button>
            </div>
          </section>
          <section className="settings-section data-section">
            <div>
              <span className="section-label">Data & privacy</span>
              <h3>Your browser is the vault.</h3>
              <p>
                Demo financial data and preferences stay on this device. Orbit makes no real
                bank connection and sends no financial records to a server.
              </p>
            </div>
            <div className="data-actions">
              <Button variant="secondary" icon={Download} onClick={() => toast("Workspace archive prepared.")}>
                Export all data
              </Button>
              <Button variant="secondary" icon={Upload} onClick={() => toast("Choose an Orbit JSON archive.")}>
                Import data
              </Button>
              <Button variant="danger" icon={RotateCcw} onClick={() => toast("Demo reset requires confirmation.")}>
                Reset demo
              </Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  text,
  action,
  onAction,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div className="empty-state">
      <span>
        <Icon size={24} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      <Button variant="secondary" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [onClose]);
  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => event.currentTarget === event.target && onClose()}
    >
      <motion.div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
      >
        <div className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <IconButton label="Close dialog" icon={X} onClick={onClose} />
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
}

function AddTransactionModal({
  onClose,
  toast,
}: {
  onClose: () => void;
  toast: (message: string) => void;
}) {
  return (
    <Modal title="Add a transaction" onClose={onClose}>
      <form
        className="transaction-form"
        onSubmit={(event) => {
          event.preventDefault();
          onClose();
          toast("Transaction added to your local workspace.");
        }}
      >
        <div className="type-switch">
          <button className="active" type="button">
            Expense
          </button>
          <button type="button">Income</button>
          <button type="button">Transfer</button>
        </div>
        <label className="amount-field">
          Amount
          <span>
            ₹ <input required type="number" min="1" placeholder="0" autoFocus />
          </span>
        </label>
        <div className="form-grid">
          <label>
            Merchant
            <input required placeholder="e.g. Swiggy" />
          </label>
          <label>
            Category
            <select defaultValue="food">
              <option value="food">Food</option>
              <option value="transport">Transport</option>
              <option value="shopping">Shopping</option>
              <option value="health">Health</option>
            </select>
          </label>
          <label>
            Account
            <select defaultValue="hdfc">
              <option value="hdfc">HDFC Salary</option>
              <option value="icici">ICICI Everyday</option>
              <option value="axis">Axis Credit</option>
            </select>
          </label>
          <label>
            Date
            <input type="date" defaultValue="2026-07-25" />
          </label>
        </div>
        <label>
          Note
          <textarea placeholder="Optional context" rows={3} />
        </label>
        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" icon={Check}>
            Save transaction
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function CommandPalette({
  onClose,
  setPage,
  toggleTheme,
}: {
  onClose: () => void;
  setPage: (page: NavId) => void;
  toggleTheme: () => void;
}) {
  const [query, setQuery] = useState("");
  const commands = [
    ...navItems.map((item) => ({
      label: `Go to ${item.label}`,
      icon: iconMap[item.id],
      shortcut: item.id === "budget" ? "B" : item.id === "split" ? "S" : "",
      action: () => setPage(item.id),
    })),
    { label: "Toggle appearance", icon: Sun, shortcut: "T", action: toggleTheme },
    { label: "Export transactions", icon: Download, shortcut: "", action: () => setPage("transactions") },
    { label: "Open keyboard guide", icon: Command, shortcut: "?", action: () => undefined },
  ].filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <Modal title="Command centre" onClose={onClose}>
      <label className="command-search">
        <Search size={19} />
        <input
          autoFocus
          placeholder="Type a command or search…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <kbd>Esc</kbd>
      </label>
      <div className="command-list">
        <span className="command-group">Navigate & act</span>
        {commands.map((item) => (
          <button
            type="button"
            key={item.label}
            onClick={() => {
              item.action();
              onClose();
            }}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
            {item.shortcut && <kbd>{item.shortcut}</kbd>}
          </button>
        ))}
      </div>
      <div className="command-foot">
        <span>↑↓ Navigate</span>
        <span>↵ Select</span>
        <span>Esc Close</span>
      </div>
    </Modal>
  );
}

function NotificationsDrawer({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="drawer"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ ease: [0.16, 1, 0.3, 1], duration: 0.35 }}
    >
      <div className="drawer-head">
        <div>
          <span className="section-label">Updates</span>
          <h2>Notifications</h2>
        </div>
        <IconButton label="Close notifications" icon={X} onClick={onClose} />
      </div>
      <div className="notification-list">
        {[
          ["Food is close to its limit", "82% used · ₹2,160 remains", Zap, "warning"],
          ["Axis card payment due", "₹12,840 on 1 August", CreditCard, "neutral"],
          ["Emergency runway milestone", "You crossed 60% of your target", Goal, "positive"],
          ["Flat expenses need settling", "You are owed ₹1,270", Users, "neutral"],
        ].map(([title, text, Icon, tone]) => {
          const NoticeIcon = Icon as LucideIcon;
          return (
            <button type="button" key={String(title)} className={String(tone)}>
              <span className="notice-icon">
                <NoticeIcon size={18} />
              </span>
              <span>
                <b>{String(title)}</b>
                <small>{String(text)}</small>
              </span>
              <i />
            </button>
          );
        })}
      </div>
      <button className="clear-all" type="button">
        Mark all as read
      </button>
    </motion.div>
  );
}

function AppShell({ onOpenLanding }: { onOpenLanding: () => void }) {
  const [page, setPageState] = useState<NavId>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const { theme, toggle } = useLocalTheme();
  const toast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => setToastMessage(""), 3200);
  }, []);
  const setPage = useCallback((next: NavId) => {
    setPageState(next);
    const url = next === "dashboard" ? "/dashboard" : `/${next}`;
    window.history.pushState({ page: next }, "", url);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const fromPath = window.location.pathname.replace("/", "") as NavId;
    if (navItems.some((item) => item.id === fromPath)) setPageState(fromPath);
    const keyboard = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (!isTyping && !event.metaKey && !event.ctrlKey) {
        const key = event.key.toLowerCase();
        if (key === "b") setPage("budget");
        if (key === "s") setPage("split");
        if (key === "g") setPage("goals");
        if (key === "n") setAddOpen(true);
      }
    };
    const pop = () => {
      const next = window.location.pathname.replace("/", "") as NavId;
      setPageState(navItems.some((item) => item.id === next) ? next : "dashboard");
    };
    window.addEventListener("keydown", keyboard);
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("popstate", pop);
    };
  }, [setPage]);

  const renderPage = () => {
    if (page === "dashboard") return <Dashboard setPage={setPage} onAdd={() => setAddOpen(true)} />;
    if (page === "accounts") return <AccountsPage toast={toast} />;
    if (page === "budget") return <BudgetPage toast={toast} />;
    if (page === "transactions") return <TransactionsPage toast={toast} />;
    if (page === "split") return <SplitPage toast={toast} />;
    if (page === "analytics") return <AnalyticsPage />;
    if (page === "goals") return <GoalsPage toast={toast} />;
    return <SettingsPage theme={theme} toggleTheme={toggle} toast={toast} />;
  };

  return (
    <div className={`app-shell ${collapsed ? "nav-collapsed" : ""}`}>
      <Sidebar
        page={page}
        setPage={setPage}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        onOpenLanding={onOpenLanding}
      />
      <div className="app-main">
        <Topbar
          onCommand={() => setCommandOpen(true)}
          theme={theme}
          toggleTheme={toggle}
          onNotifications={() => setNotificationsOpen(true)}
        />
        <AnimatePresence mode="wait">
          <motion.main
            key={page}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.22 }}
          >
            {renderPage()}
          </motion.main>
        </AnimatePresence>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {(["dashboard", "budget", "transactions", "split", "goals"] as NavId[]).map((item) => {
          const Icon = iconMap[item];
          return (
            <button
              type="button"
              key={item}
              className={page === item ? "active" : ""}
              onClick={() => setPage(item)}
            >
              <Icon size={20} />
              <span>{navItems.find((nav) => nav.id === item)?.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>
      <AnimatePresence>
        {commandOpen && (
          <CommandPalette
            onClose={() => setCommandOpen(false)}
            setPage={setPage}
            toggleTheme={toggle}
          />
        )}
        {notificationsOpen && <NotificationsDrawer onClose={() => setNotificationsOpen(false)} />}
        {addOpen && (
          <AddTransactionModal
            onClose={() => setAddOpen(false)}
            toast={toast}
          />
        )}
        {toastMessage && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            role="status"
          >
            <span>
              <Check size={15} />
            </span>
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Page() {
  const [entered, setEntered] = useState<boolean | null>(null);
  useEffect(() => {
    const current = window.location.pathname;
    setEntered(current !== "/" || localStorage.getItem("orbit-mode") === "demo");
    const syncEntryState = () => setEntered(window.location.pathname !== "/");
    window.addEventListener("popstate", syncEntryState);
    return () => window.removeEventListener("popstate", syncEntryState);
  }, []);
  const enter = (fresh = false) => {
    localStorage.setItem("orbit-mode", fresh ? "fresh" : "demo");
    window.history.pushState({ page: "dashboard" }, "", "/dashboard");
    setEntered(true);
  };
  const openLanding = () => {
    localStorage.removeItem("orbit-mode");
    window.history.pushState({ page: "landing" }, "", "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setEntered(false);
  };
  if (entered === null) return <div className="boot-screen"><OrbitMark /></div>;
  return entered ? <AppShell onOpenLanding={openLanding} /> : <EntryPage onOpen={enter} />;
}
