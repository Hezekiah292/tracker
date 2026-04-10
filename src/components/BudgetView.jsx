import { useState } from 'react';
import { C, F, cardStyle, inputStyle, btnStyle, labelStyle, sectionTitle, fmtCurrency } from '../shared.js';

const PERSONAL_CATEGORIES = ['Cafe', 'Groceries', 'Ride', 'Food & Dining', 'Social', 'Family', 'Gym', 'Health', 'Housing', 'Other'];
const BUSINESS_CATEGORIES = ['SaaS Tools', 'Outreach', 'Ads', 'Dev Platform', 'Hosting', 'Subscriptions', 'WU Transfer', 'Other Biz'];

export default function BudgetView({ budgets, setBudgets }) {
  const [editing, setEditing] = useState(null);

  const updateTotal = (type, value) => {
    setBudgets({
      ...budgets,
      [type]: { ...budgets[type], total: Number(value) || 0 },
    });
  };

  const updateCategory = (type, category, value) => {
    setBudgets({
      ...budgets,
      [type]: {
        ...budgets[type],
        categories: { ...(budgets[type]?.categories || {}), [category]: Number(value) || 0 },
      },
    });
  };

  const BudgetSection = ({ type, label, color, categories }) => {
    const budget = budgets[type] || { total: 0, categories: {} };
    const allocatedTotal = categories.reduce((s, c) => s + (budget.categories?.[c] || 0), 0);
    const unallocated = (budget.total || 0) - allocatedTotal;

    return (
      <div style={{ ...cardStyle, borderLeft: `3px solid ${color}`, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ ...sectionTitle, marginBottom: 0, color }}>{label} Budget</div>
        </div>

        {/* Total Budget */}
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Monthly Total</label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input type="number" style={{ ...inputStyle, maxWidth: 200 }}
              value={budget.total || ''}
              onChange={e => updateTotal(type, e.target.value)}
              placeholder="$0" />
            <span style={{ fontFamily: F.mono, fontSize: 14, color: C.muted }}>/month</span>
          </div>
        </div>

        {/* Category Budgets */}
        <label style={{ ...labelStyle, marginBottom: 12 }}>Category Allocation</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10, marginBottom: 12 }}>
          {categories.map(cat => (
            <div key={cat} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 12px', background: C.input, borderRadius: 8,
            }}>
              <span style={{ fontFamily: F.sans, fontSize: 13, color: C.text, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {cat}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>$</span>
                <input type="number" style={{
                  ...inputStyle, width: 70, padding: '6px 8px', fontSize: 13,
                  fontFamily: F.mono, textAlign: 'right',
                }}
                  value={budget.categories?.[cat] || ''}
                  onChange={e => updateCategory(type, cat, e.target.value)}
                  placeholder="0" />
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', padding: '12px',
          background: C.input, borderRadius: 8,
        }}>
          <div>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Allocated</div>
            <div style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 600, color }}>{fmtCurrency(allocatedTotal)}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Unallocated</div>
            <div style={{ fontFamily: F.mono, fontSize: 16, fontWeight: 600, color: unallocated >= 0 ? C.muted : C.red }}>
              {fmtCurrency(unallocated)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div style={sectionTitle}>Monthly Budgets</div>
      <BudgetSection type="personal" label="Personal" color={C.green} categories={PERSONAL_CATEGORIES} />
      <BudgetSection type="business" label="Business" color={C.purple} categories={BUSINESS_CATEGORIES} />

      {/* Total Overview */}
      <div style={{ ...cardStyle, borderLeft: `3px solid ${C.cyan}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 }}>
              Total Monthly Budget
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 28, fontWeight: 600, color: C.text }}>
              {fmtCurrency((budgets.personal?.total || 0) + (budgets.business?.total || 0))}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: F.mono, fontSize: 13, color: C.green }}>
              Personal: {fmtCurrency(budgets.personal?.total || 0)}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 13, color: C.purple }}>
              Business: {fmtCurrency(budgets.business?.total || 0)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
