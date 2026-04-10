import { C, F, cardStyle, metricCard, metricValue, metricLabel, sectionTitle, fmtCurrency } from '../shared.js';

export default function FinanceDash({ expenses, budgets }) {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  const dayOfMonth = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const totalSpend = monthExpenses.reduce((s, e) => s + (e.amount || 0), 0);
  const personalSpend = monthExpenses.filter(e => e.type === 'personal').reduce((s, e) => s + (e.amount || 0), 0);
  const businessSpend = monthExpenses.filter(e => e.type === 'business').reduce((s, e) => s + (e.amount || 0), 0);

  const dailyAvg = dayOfMonth > 0 ? totalSpend / dayOfMonth : 0;
  const projected = dailyAvg * daysInMonth;

  const personalBudget = budgets.personal?.total || 0;
  const businessBudget = budgets.business?.total || 0;
  const totalBudget = personalBudget + businessBudget;
  const remaining = totalBudget - totalSpend;

  // Top categories
  const catSpend = {};
  monthExpenses.forEach(e => {
    const cat = e.category || 'Other';
    catSpend[cat] = (catSpend[cat] || 0) + (e.amount || 0);
  });
  const topCats = Object.entries(catSpend).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxCatSpend = topCats.length > 0 ? topCats[0][1] : 1;

  const progressBar = (current, total, color) => {
    const pct = total > 0 ? Math.min((current / total) * 100, 100) : 0;
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1, background: C.input, borderRadius: 6, height: 10, overflow: 'hidden' }}>
          <div style={{
            width: `${pct}%`, height: '100%', background: color, borderRadius: 6,
            transition: 'width 0.3s',
          }} />
        </div>
        <span style={{ fontFamily: F.mono, fontSize: 12, color: C.muted, minWidth: 45, textAlign: 'right' }}>
          {pct.toFixed(0)}%
        </span>
      </div>
    );
  };

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div>
      <div style={sectionTitle}>{monthNames[month]} {year} Overview</div>

      {/* Key Metrics */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={metricCard(C.text)}>
          <div style={{ ...metricValue, color: C.text }}>{fmtCurrency(totalSpend)}</div>
          <div style={metricLabel}>Total Spend</div>
        </div>
        <div style={metricCard(C.amber)}>
          <div style={{ ...metricValue, color: C.amber }}>{fmtCurrency(dailyAvg)}</div>
          <div style={metricLabel}>Daily Average</div>
        </div>
        <div style={metricCard(C.purple)}>
          <div style={{ ...metricValue, color: C.purple }}>{fmtCurrency(projected)}</div>
          <div style={metricLabel}>Projected EOM</div>
        </div>
        <div style={metricCard(remaining >= 0 ? C.green : C.red)}>
          <div style={{ ...metricValue, color: remaining >= 0 ? C.green : C.red }}>{fmtCurrency(remaining)}</div>
          <div style={metricLabel}>Remaining</div>
        </div>
      </div>

      {/* Personal vs Business */}
      <div style={sectionTitle}>Personal vs Business</div>
      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontFamily: F.sans, fontSize: 14, color: C.green }}>Personal</span>
            <span style={{ fontFamily: F.mono, fontSize: 13, color: C.muted }}>
              {fmtCurrency(personalSpend)} / {fmtCurrency(personalBudget)}
            </span>
          </div>
          {progressBar(personalSpend, personalBudget, C.green)}
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontFamily: F.sans, fontSize: 14, color: C.purple }}>Business</span>
            <span style={{ fontFamily: F.mono, fontSize: 13, color: C.muted }}>
              {fmtCurrency(businessSpend)} / {fmtCurrency(businessBudget)}
            </span>
          </div>
          {progressBar(businessSpend, businessBudget, C.purple)}
        </div>
      </div>

      {/* Top Categories */}
      {topCats.length > 0 && (
        <>
          <div style={sectionTitle}>Top Categories</div>
          <div style={cardStyle}>
            {topCats.map(([cat, amount]) => (
              <div key={cat} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontFamily: F.sans, fontSize: 13, color: C.text }}>{cat}</span>
                  <span style={{ fontFamily: F.mono, fontSize: 13, color: C.muted }}>{fmtCurrency(amount)}</span>
                </div>
                <div style={{ background: C.input, borderRadius: 4, height: 6, overflow: 'hidden' }}>
                  <div style={{
                    width: `${(amount / maxCatSpend) * 100}%`, height: '100%',
                    background: C.cyan, borderRadius: 4,
                  }} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {monthExpenses.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', color: C.muted, fontFamily: F.sans }}>
          No expenses logged this month. Go to Log tab to add expenses.
        </div>
      )}
    </div>
  );
}
