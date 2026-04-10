import { useState } from 'react';
import { C, F, genId, today, cardStyle, inputStyle, selectStyle, btnStyle, labelStyle, sectionTitle, fmtCurrency } from '../shared.js';

const PERSONAL_CATEGORIES = ['Cafe', 'Groceries', 'Ride', 'Food & Dining', 'Social', 'Family', 'Gym', 'Health', 'Housing', 'Other'];
const BUSINESS_CATEGORIES = ['SaaS Tools', 'Outreach', 'Ads', 'Dev Platform', 'Hosting', 'Subscriptions', 'WU Transfer', 'Other Biz'];

export default function FinanceLog({ expenses, setExpenses }) {
  const [form, setForm] = useState({
    amount: '', date: today(), type: 'personal', category: 'Cafe', note: '',
  });

  const categories = form.type === 'personal' ? PERSONAL_CATEGORIES : BUSINESS_CATEGORIES;

  const handleTypeChange = (type) => {
    const cats = type === 'personal' ? PERSONAL_CATEGORIES : BUSINESS_CATEGORIES;
    setForm({ ...form, type, category: cats[0] });
  };

  const handleAdd = () => {
    if (!form.amount || !form.date) return;
    setExpenses([{
      id: genId(),
      amount: Number(form.amount) || 0,
      date: form.date,
      type: form.type,
      category: form.category,
      note: form.note,
    }, ...expenses]);
    setForm({ ...form, amount: '', note: '' });
  };

  // Recent entries (last 5)
  const recent = expenses.slice(0, 5);

  return (
    <div>
      <div style={sectionTitle}>Quick Expense Log</div>
      <div style={{ ...cardStyle, marginBottom: 24 }}>
        {/* Type Toggle */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 16, background: C.input, borderRadius: 8, padding: 4 }}>
          <button
            onClick={() => handleTypeChange('personal')}
            style={{
              flex: 1, padding: '10px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
              fontFamily: F.sans, fontSize: 14, fontWeight: 600,
              background: form.type === 'personal' ? C.green : 'transparent',
              color: form.type === 'personal' ? '#fff' : C.muted,
              transition: 'all 0.15s',
            }}>
            Personal
          </button>
          <button
            onClick={() => handleTypeChange('business')}
            style={{
              flex: 1, padding: '10px 16px', borderRadius: 6, border: 'none', cursor: 'pointer',
              fontFamily: F.sans, fontSize: 14, fontWeight: 600,
              background: form.type === 'business' ? C.purple : 'transparent',
              color: form.type === 'business' ? '#fff' : C.muted,
              transition: 'all 0.15s',
            }}>
            Business
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 12 }}>
          <div style={{ flex: '0 1 120px' }}>
            <label style={labelStyle}>Amount</label>
            <input type="number" style={inputStyle} placeholder="$0" value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div style={{ flex: '0 1 150px' }}>
            <label style={labelStyle}>Date</label>
            <input type="date" style={inputStyle} value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 160px' }}>
            <label style={labelStyle}>Category</label>
            <select style={selectStyle} value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ flex: '1 1 180px' }}>
            <label style={labelStyle}>Note</label>
            <input style={inputStyle} placeholder="Optional note" value={form.note}
              onChange={e => setForm({ ...form, note: e.target.value })} />
          </div>
        </div>

        <button style={btnStyle(form.type === 'personal' ? C.green : C.purple)} onClick={handleAdd}>
          + Add Expense
        </button>
      </div>

      {/* Recent Entries */}
      {recent.length > 0 && (
        <>
          <div style={sectionTitle}>Recent Entries</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recent.map(e => (
              <div key={e.id} style={{
                ...cardStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 16px', marginBottom: 0,
                borderLeft: `3px solid ${e.type === 'personal' ? C.green : C.purple}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 18, fontWeight: 600, color: C.text }}>
                    {fmtCurrency(e.amount)}
                  </div>
                  <div>
                    <div style={{ fontFamily: F.sans, fontSize: 13, color: C.text }}>{e.category}</div>
                    {e.note && <div style={{ fontFamily: F.sans, fontSize: 11, color: C.muted }}>{e.note}</div>}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>{e.date}</div>
                  <span style={{
                    fontFamily: F.mono, fontSize: 10, padding: '1px 6px', borderRadius: 4,
                    color: e.type === 'personal' ? C.green : C.purple,
                    border: `1px solid ${e.type === 'personal' ? C.green : C.purple}`,
                  }}>{e.type}</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
