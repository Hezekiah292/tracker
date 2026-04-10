import { useState, useEffect, useCallback } from 'react';
import { C, F, cardStyle, btnStyle, smallBtnStyle, sectionTitle } from './shared.js';
import PipelineDash from './components/PipelineDash.jsx';
import OutboundView from './components/OutboundView.jsx';
import SalesView from './components/SalesView.jsx';
import ClientsView from './components/ClientsView.jsx';
import LicensesView from './components/LicensesView.jsx';
import FinanceDash from './components/FinanceDash.jsx';
import FinanceLog from './components/FinanceLog.jsx';
import BudgetView from './components/BudgetView.jsx';
import HistoryView from './components/HistoryView.jsx';

/* ── localStorage helpers ───────────────────────────────────── */

function loadState(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveState(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or unavailable – silent fallback
  }
}

/* ── CSV helpers ────────────────────────────────────────────── */

function escapeCsv(val) {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function downloadCsv(filename, headers, rows) {
  const csv = [
    headers.map(escapeCsv).join(','),
    ...rows.map(r => r.map(escapeCsv).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* ── Storage keys ───────────────────────────────────────────── */

const KEYS = {
  outbound: 'cc_outbound',
  sales: 'cc_sales',
  clients: 'cc_clients',
  acqCosts: 'cc_acquisition_costs',
  licenses: 'cc_licenses',
  weeklyGoals: 'cc_weekly_goals',
  expenses: 'cc_expenses',
  budgets: 'cc_budgets',
};

const DEFAULT_GOALS = { inmails: 100, replies: 10, positive: 5, booked: 3 };
const DEFAULT_BUDGETS = {
  personal: { total: 0, categories: {} },
  business: { total: 0, categories: {} },
};

/* ── Tab definitions ────────────────────────────────────────── */

const PIPELINE_TABS = [
  { key: 'dash', label: 'Dash' },
  { key: 'outbound', label: 'Outbound' },
  { key: 'sales', label: 'Sales' },
  { key: 'clients', label: 'Clients' },
  { key: 'licenses', label: 'Licenses' },
];

const FINANCE_TABS = [
  { key: 'dash', label: 'Dash' },
  { key: 'log', label: 'Log' },
  { key: 'budget', label: 'Budget' },
  { key: 'history', label: 'History' },
];

/* ── Main App ───────────────────────────────────────────────── */

export default function App() {
  /* sheets & tabs */
  const [sheet, setSheet] = useState('pipeline');
  const [pipelineTab, setPipelineTab] = useState('dash');
  const [financeTab, setFinanceTab] = useState('dash');

  /* pipeline data */
  const [outbound, setOutbound] = useState(() => loadState(KEYS.outbound, []));
  const [sales, setSales] = useState(() => loadState(KEYS.sales, []));
  const [clients, setClients] = useState(() => loadState(KEYS.clients, []));
  const [acqCosts, setAcqCosts] = useState(() => loadState(KEYS.acqCosts, []));
  const [licenses, setLicenses] = useState(() => loadState(KEYS.licenses, []));
  const [weeklyGoals, setWeeklyGoals] = useState(() => loadState(KEYS.weeklyGoals, DEFAULT_GOALS));

  /* finance data */
  const [expenses, setExpenses] = useState(() => loadState(KEYS.expenses, []));
  const [budgets, setBudgets] = useState(() => loadState(KEYS.budgets, DEFAULT_BUDGETS));

  /* persist on change */
  useEffect(() => saveState(KEYS.outbound, outbound), [outbound]);
  useEffect(() => saveState(KEYS.sales, sales), [sales]);
  useEffect(() => saveState(KEYS.clients, clients), [clients]);
  useEffect(() => saveState(KEYS.acqCosts, acqCosts), [acqCosts]);
  useEffect(() => saveState(KEYS.licenses, licenses), [licenses]);
  useEffect(() => saveState(KEYS.weeklyGoals, weeklyGoals), [weeklyGoals]);
  useEffect(() => saveState(KEYS.expenses, expenses), [expenses]);
  useEffect(() => saveState(KEYS.budgets, budgets), [budgets]);

  /* ── CSV exports ──────────────────────────────────────────── */

  const exportOutbound = useCallback(() => {
    downloadCsv('outbound.csv',
      ['Date', 'Industry', 'Campaign', 'Sent', 'Replies', 'Positive', 'Booked'],
      outbound.map(e => [e.date, e.industry, e.campaign, e.sent, e.replies, e.positive, e.booked]),
    );
  }, [outbound]);

  const exportSales = useCallback(() => {
    downloadCsv('sales.csv',
      ['Date', 'Scheduled', 'Showed', 'Qualified', 'Closed', 'Revenue', 'Objections', 'Notes'],
      sales.map(e => [e.date, e.scheduled, e.showed, e.qualified, e.closed, e.revenue, (e.objections || []).join('; '), e.notes]),
    );
  }, [sales]);

  const exportClients = useCallback(() => {
    downloadCsv('clients.csv',
      ['Name', 'Revenue', 'Type', 'Status', 'Start Date', 'Fulfillment Costs'],
      clients.map(c => [
        c.name, c.revenue, c.type, c.status, c.startDate,
        (c.costs || []).map(x => `${x.name}: $${x.amount} (${x.billing})`).join('; '),
      ]),
    );
  }, [clients]);

  const exportLicenses = useCallback(() => {
    downloadCsv('licenses.csv',
      ['Contract ID', 'Account Name', 'Activation Date', 'Duration (days)'],
      licenses.map(l => [l.contractId, l.accountName, l.activationDate, l.days]),
    );
  }, [licenses]);

  const exportExpenses = useCallback(() => {
    downloadCsv('expenses.csv',
      ['Date', 'Amount', 'Type', 'Category', 'Note'],
      expenses.map(e => [e.date, e.amount, e.type, e.category, e.note]),
    );
  }, [expenses]);

  const exportAll = useCallback(() => {
    exportOutbound();
    exportSales();
    exportClients();
    exportLicenses();
    exportExpenses();
  }, [exportOutbound, exportSales, exportClients, exportLicenses, exportExpenses]);

  /* ── Render helpers ───────────────────────────────────────── */

  const tabs = sheet === 'pipeline' ? PIPELINE_TABS : FINANCE_TABS;
  const activeTab = sheet === 'pipeline' ? pipelineTab : financeTab;
  const setActiveTab = sheet === 'pipeline' ? setPipelineTab : setFinanceTab;

  const tabAccent = sheet === 'pipeline' ? C.purple : C.green;

  const renderContent = () => {
    if (sheet === 'pipeline') {
      switch (pipelineTab) {
        case 'dash':
          return <PipelineDash outbound={outbound} sales={sales} clients={clients} acquisitionCosts={acqCosts} licenses={licenses} />;
        case 'outbound':
          return <OutboundView entries={outbound} setEntries={setOutbound} weeklyGoals={weeklyGoals} setWeeklyGoals={setWeeklyGoals} />;
        case 'sales':
          return <SalesView entries={sales} setEntries={setSales} />;
        case 'clients':
          return <ClientsView clients={clients} setClients={setClients} acquisitionCosts={acqCosts} setAcquisitionCosts={setAcqCosts} />;
        case 'licenses':
          return <LicensesView licenses={licenses} setLicenses={setLicenses} />;
        default:
          return null;
      }
    }
    switch (financeTab) {
      case 'dash':
        return <FinanceDash expenses={expenses} budgets={budgets} />;
      case 'log':
        return <FinanceLog expenses={expenses} setExpenses={setExpenses} />;
      case 'budget':
        return <BudgetView budgets={budgets} setBudgets={setBudgets} />;
      case 'history':
        return <HistoryView expenses={expenses} setExpenses={setExpenses} />;
      default:
        return null;
    }
  };

  /* ── Styles ───────────────────────────────────────────────── */

  const containerStyle = {
    maxWidth: 960,
    margin: '0 auto',
    padding: '16px 16px 140px',
    minHeight: '100vh',
  };

  const navStyle = {
    display: 'flex',
    gap: 4,
    overflowX: 'auto',
    padding: '4px',
    background: C.card,
    borderRadius: 10,
    marginBottom: 24,
    WebkitOverflowScrolling: 'touch',
  };

  const tabBtnStyle = (isActive) => ({
    padding: '10px 18px',
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
    fontFamily: F.sans,
    fontSize: 14,
    fontWeight: isActive ? 600 : 400,
    background: isActive ? tabAccent : 'transparent',
    color: isActive ? '#fff' : C.muted,
    whiteSpace: 'nowrap',
    transition: 'all 0.15s',
  });

  const bottomBarStyle = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    background: C.card,
    borderTop: `1px solid ${C.border}`,
    padding: '8px 16px',
    zIndex: 100,
  };

  const sheetBtnStyle = (isActive, color) => ({
    flex: 1,
    padding: '12px 16px',
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
    fontFamily: F.sans,
    fontSize: 15,
    fontWeight: 600,
    background: isActive ? color : 'transparent',
    color: isActive ? '#fff' : C.muted,
    transition: 'all 0.15s',
  });

  const exportBarStyle = {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
    padding: '12px 0',
    justifyContent: 'center',
  };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h1 style={{
          fontFamily: F.sans, fontSize: 24, fontWeight: 700, color: C.text,
          letterSpacing: '-0.5px', marginBottom: 4,
        }}>
          Command Center
        </h1>
        <div style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>
          {sheet === 'pipeline' ? 'Pipeline Tracker' : 'Finance Tracker'}
        </div>
      </div>

      {/* Tab Navigation */}
      <nav style={navStyle}>
        {tabs.map(t => (
          <button key={t.key} style={tabBtnStyle(activeTab === t.key)}
            onClick={() => setActiveTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      {renderContent()}

      {/* CSV Export Bar */}
      <div style={exportBarStyle}>
        <button style={smallBtnStyle(C.muted)} onClick={exportOutbound}>CSV: Outbound</button>
        <button style={smallBtnStyle(C.muted)} onClick={exportSales}>CSV: Sales</button>
        <button style={smallBtnStyle(C.muted)} onClick={exportClients}>CSV: Clients</button>
        <button style={smallBtnStyle(C.muted)} onClick={exportLicenses}>CSV: Licenses</button>
        <button style={smallBtnStyle(C.muted)} onClick={exportExpenses}>CSV: Expenses</button>
        <button style={smallBtnStyle(C.cyan)} onClick={exportAll}>Export All CSVs</button>
      </div>

      {/* Bottom Sheet Switcher */}
      <div style={bottomBarStyle}>
        <div style={{ display: 'flex', gap: 8, maxWidth: 400, margin: '0 auto' }}>
          <button style={sheetBtnStyle(sheet === 'pipeline', C.purple)}
            onClick={() => setSheet('pipeline')}>
            Pipeline
          </button>
          <button style={sheetBtnStyle(sheet === 'finance', C.green)}
            onClick={() => setSheet('finance')}>
            Finance
          </button>
        </div>
      </div>
    </div>
  );
}
