import { C, F, cardStyle, smallBtnStyle, sectionTitle, fmtCurrency } from '../shared.js';

export default function HistoryView({ expenses, setExpenses }) {
  const handleDelete = (id) => setExpenses(expenses.filter(e => e.id !== id));

  // Group by date
  const grouped = {};
  expenses.forEach(e => {
    if (!grouped[e.date]) grouped[e.date] = [];
    grouped[e.date].push(e);
  });
  const dates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const dayTotal = (items) => items.reduce((s, e) => s + (e.amount || 0), 0);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr + 'T00:00:00');
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  };

  return (
    <div>
      <div style={sectionTitle}>Expense History</div>

      {dates.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', color: C.muted, fontFamily: F.sans }}>
          No expenses recorded yet. Go to Log tab to add expenses.
        </div>
      )}

      {dates.map(date => (
        <div key={date} style={{ marginBottom: 20 }}>
          {/* Date Header */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '8px 0', marginBottom: 8,
            borderBottom: `1px solid ${C.border}`,
          }}>
            <span style={{ fontFamily: F.sans, fontSize: 14, fontWeight: 600, color: C.text }}>
              {formatDate(date)}
            </span>
            <span style={{ fontFamily: F.mono, fontSize: 14, fontWeight: 600, color: C.muted }}>
              {fmtCurrency(dayTotal(grouped[date]))}
            </span>
          </div>

          {/* Entries */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {grouped[date].map(e => (
              <div key={e.id} style={{
                ...cardStyle,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 16px', marginBottom: 0,
                borderLeft: `3px solid ${e.type === 'personal' ? C.green : C.purple}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontFamily: F.mono, fontSize: 16, fontWeight: 600, color: C.text, minWidth: 70,
                  }}>
                    {fmtCurrency(e.amount)}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontFamily: F.sans, fontSize: 13, color: C.text }}>{e.category}</span>
                      <span style={{
                        fontFamily: F.mono, fontSize: 9, padding: '1px 5px', borderRadius: 3,
                        color: e.type === 'personal' ? C.green : C.purple,
                        border: `1px solid ${e.type === 'personal' ? C.green : C.purple}`,
                        textTransform: 'uppercase',
                      }}>{e.type}</span>
                    </div>
                    {e.note && (
                      <div style={{
                        fontFamily: F.sans, fontSize: 11, color: C.muted, marginTop: 2,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>{e.note}</div>
                    )}
                  </div>
                </div>
                <button style={smallBtnStyle(C.red)} onClick={() => handleDelete(e.id)}>×</button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
