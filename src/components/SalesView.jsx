import { useState } from 'react';
import { C, F, genId, today, cardStyle, inputStyle, btnStyle, labelStyle, thStyle, tdStyle, smallBtnStyle, sectionTitle } from '../shared.js';

const OBJECTIONS = [
  'No budget',
  'Not the right time',
  'Need to think about it',
  'Using another solution',
  'Need to talk to partner/team',
  'Too expensive',
  "Don't see the value",
  'Had bad experience before',
];

export default function SalesView({ entries, setEntries }) {
  const [form, setForm] = useState({
    date: today(), scheduled: '', showed: '', qualified: '', closed: '',
    revenue: '', objections: [], notes: ''
  });

  const toggleObjection = (obj) => {
    setForm(prev => ({
      ...prev,
      objections: prev.objections.includes(obj)
        ? prev.objections.filter(o => o !== obj)
        : [...prev.objections, obj],
    }));
  };

  const handleAdd = () => {
    if (!form.date) return;
    setEntries([{
      id: genId(),
      date: form.date,
      scheduled: Number(form.scheduled) || 0,
      showed: Number(form.showed) || 0,
      qualified: Number(form.qualified) || 0,
      closed: Number(form.closed) || 0,
      revenue: Number(form.revenue) || 0,
      objections: form.objections,
      notes: form.notes,
    }, ...entries]);
    setForm({ date: today(), scheduled: '', showed: '', qualified: '', closed: '', revenue: '', objections: [], notes: '' });
  };

  const handleDelete = (id) => setEntries(entries.filter(e => e.id !== id));

  return (
    <div>
      <div style={sectionTitle}>Log Sales Activity</div>
      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 12 }}>
          <div style={{ flex: '1 1 140px' }}>
            <label style={labelStyle}>Date</label>
            <input type="date" style={inputStyle} value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 90px' }}>
            <label style={labelStyle}>Scheduled</label>
            <input type="number" style={inputStyle} value={form.scheduled}
              onChange={e => setForm({ ...form, scheduled: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 90px' }}>
            <label style={labelStyle}>Showed</label>
            <input type="number" style={inputStyle} value={form.showed}
              onChange={e => setForm({ ...form, showed: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 90px' }}>
            <label style={labelStyle}>Qualified</label>
            <input type="number" style={inputStyle} value={form.qualified}
              onChange={e => setForm({ ...form, qualified: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 90px' }}>
            <label style={labelStyle}>Closed</label>
            <input type="number" style={inputStyle} value={form.closed}
              onChange={e => setForm({ ...form, closed: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 110px' }}>
            <label style={labelStyle}>Revenue</label>
            <input type="number" style={inputStyle} placeholder="$" value={form.revenue}
              onChange={e => setForm({ ...form, revenue: e.target.value })} />
          </div>
        </div>

        {/* Objections Multi-select */}
        <label style={{ ...labelStyle, marginBottom: 8 }}>Objections</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {OBJECTIONS.map(obj => (
            <button key={obj} onClick={() => toggleObjection(obj)}
              style={{
                padding: '6px 12px', borderRadius: 20, border: 'none', cursor: 'pointer',
                fontSize: 12, fontFamily: F.sans,
                background: form.objections.includes(obj) ? C.red : C.input,
                color: form.objections.includes(obj) ? '#fff' : C.muted,
                transition: 'all 0.15s',
              }}>
              {obj}
            </button>
          ))}
        </div>

        <label style={labelStyle}>Notes</label>
        <textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical', marginBottom: 12 }}
          value={form.notes}
          onChange={e => setForm({ ...form, notes: e.target.value })} />

        <button style={btnStyle(C.purple)} onClick={handleAdd}>+ Add Entry</button>
      </div>

      {/* Entries Table */}
      {entries.length > 0 && (
        <div style={{ ...cardStyle, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Sched</th>
                <th style={thStyle}>Showed</th>
                <th style={thStyle}>Qual</th>
                <th style={thStyle}>Closed</th>
                <th style={thStyle}>Revenue</th>
                <th style={thStyle}>Objections</th>
                <th style={thStyle}>Notes</th>
                <th style={thStyle}></th>
              </tr>
            </thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id}>
                  <td style={tdStyle}>{e.date}</td>
                  <td style={tdStyle}>{e.scheduled}</td>
                  <td style={tdStyle}>{e.showed}</td>
                  <td style={{ ...tdStyle, color: C.cyan }}>{e.qualified}</td>
                  <td style={{ ...tdStyle, color: C.green }}>{e.closed}</td>
                  <td style={{ ...tdStyle, color: C.green }}>${e.revenue}</td>
                  <td style={{ ...tdStyle, fontSize: 11, color: C.red, maxWidth: 200 }}>
                    {e.objections.length > 0 ? e.objections.join(', ') : '—'}
                  </td>
                  <td style={{ ...tdStyle, fontSize: 11, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: F.sans }}>
                    {e.notes || '—'}
                  </td>
                  <td style={tdStyle}>
                    <button style={smallBtnStyle(C.red)} onClick={() => handleDelete(e.id)}>×</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
