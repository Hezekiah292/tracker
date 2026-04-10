import { useState } from 'react';
import { C, F, genId, today, cardStyle, inputStyle, selectStyle, btnStyle, labelStyle, thStyle, tdStyle, smallBtnStyle, sectionTitle } from '../shared.js';

export default function OutboundView({ entries, setEntries, weeklyGoals, setWeeklyGoals }) {
  const [form, setForm] = useState({
    date: today(), industry: '', campaign: '', sent: '', replies: '', positive: '', booked: ''
  });
  const [editingGoals, setEditingGoals] = useState(false);
  const [goalForm, setGoalForm] = useState({ ...weeklyGoals });

  const handleAdd = () => {
    if (!form.date) return;
    setEntries([{
      id: genId(),
      date: form.date,
      industry: form.industry || 'Unspecified',
      campaign: form.campaign || '',
      sent: Number(form.sent) || 0,
      replies: Number(form.replies) || 0,
      positive: Number(form.positive) || 0,
      booked: Number(form.booked) || 0,
    }, ...entries]);
    setForm({ date: today(), industry: '', campaign: '', sent: '', replies: '', positive: '', booked: '' });
  };

  const handleDelete = (id) => setEntries(entries.filter(e => e.id !== id));

  // Weekly totals
  const now = new Date();
  const dayOfWeek = now.getDay();
  const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - mondayOffset);
  weekStart.setHours(0, 0, 0, 0);

  const weekEntries = entries.filter(e => new Date(e.date) >= weekStart);
  const weekSent = weekEntries.reduce((s, e) => s + (e.sent || 0), 0);
  const weekReplies = weekEntries.reduce((s, e) => s + (e.replies || 0), 0);
  const weekPositive = weekEntries.reduce((s, e) => s + (e.positive || 0), 0);
  const weekBooked = weekEntries.reduce((s, e) => s + (e.booked || 0), 0);

  const goalPct = (current, goal) => goal > 0 ? Math.min((current / goal) * 100, 100) : 0;

  const progressBar = (current, goal, color) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
      <div style={{ flex: 1, background: C.input, borderRadius: 6, height: 8, overflow: 'hidden' }}>
        <div style={{ width: `${goalPct(current, goal)}%`, height: '100%', background: color, borderRadius: 6, transition: 'width 0.3s' }} />
      </div>
      <span style={{ fontFamily: F.mono, fontSize: 12, color: C.muted, minWidth: 60, textAlign: 'right' }}>
        {current}/{goal}
      </span>
    </div>
  );

  const saveGoals = () => {
    setWeeklyGoals({
      inmails: Number(goalForm.inmails) || 0,
      replies: Number(goalForm.replies) || 0,
      positive: Number(goalForm.positive) || 0,
      booked: Number(goalForm.booked) || 0,
    });
    setEditingGoals(false);
  };

  const industries = ['SaaS', 'Agency', 'E-commerce', 'Real Estate', 'Finance', 'Healthcare', 'Education', 'Other'];

  return (
    <div>
      {/* Weekly Goals */}
      <div style={{ ...cardStyle, borderLeft: `3px solid ${C.amber}`, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={sectionTitle}>Weekly Goals</div>
          <button style={smallBtnStyle(C.amber)} onClick={() => { setEditingGoals(!editingGoals); setGoalForm({ ...weeklyGoals }); }}>
            {editingGoals ? 'Cancel' : 'Edit Goals'}
          </button>
        </div>
        {editingGoals ? (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            {['inmails', 'replies', 'positive', 'booked'].map(key => (
              <div key={key} style={{ flex: '1 1 100px' }}>
                <label style={labelStyle}>{key}</label>
                <input type="number" style={inputStyle} value={goalForm[key]}
                  onChange={e => setGoalForm({ ...goalForm, [key]: e.target.value })} />
              </div>
            ))}
            <button style={btnStyle(C.amber)} onClick={saveGoals}>Save</button>
          </div>
        ) : (
          <div>
            <div style={labelStyle}>InMails Sent</div>
            {progressBar(weekSent, weeklyGoals.inmails, C.amber)}
            <div style={labelStyle}>Replies</div>
            {progressBar(weekReplies, weeklyGoals.replies, C.amber)}
            <div style={labelStyle}>Positive Replies</div>
            {progressBar(weekPositive, weeklyGoals.positive, C.green)}
            <div style={labelStyle}>Booked Calls</div>
            {progressBar(weekBooked, weeklyGoals.booked, C.purple)}
          </div>
        )}
      </div>

      {/* Add Entry */}
      <div style={sectionTitle}>Log Outbound Activity</div>
      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 140px' }}>
            <label style={labelStyle}>Date</label>
            <input type="date" style={inputStyle} value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <label style={labelStyle}>Industry</label>
            <select style={selectStyle} value={form.industry}
              onChange={e => setForm({ ...form, industry: e.target.value })}>
              <option value="">Select...</option>
              {industries.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div style={{ flex: '1 1 140px' }}>
            <label style={labelStyle}>Campaign</label>
            <input style={inputStyle} placeholder="Campaign name" value={form.campaign}
              onChange={e => setForm({ ...form, campaign: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 80px' }}>
            <label style={labelStyle}>Sent</label>
            <input type="number" style={inputStyle} value={form.sent}
              onChange={e => setForm({ ...form, sent: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 80px' }}>
            <label style={labelStyle}>Replies</label>
            <input type="number" style={inputStyle} value={form.replies}
              onChange={e => setForm({ ...form, replies: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 80px' }}>
            <label style={labelStyle}>Positive</label>
            <input type="number" style={inputStyle} value={form.positive}
              onChange={e => setForm({ ...form, positive: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 80px' }}>
            <label style={labelStyle}>Booked</label>
            <input type="number" style={inputStyle} value={form.booked}
              onChange={e => setForm({ ...form, booked: e.target.value })} />
          </div>
          <button style={btnStyle(C.amber)} onClick={handleAdd}>+ Add</button>
        </div>
      </div>

      {/* Entries Table */}
      {entries.length > 0 && (
        <div style={{ ...cardStyle, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Date</th>
                <th style={thStyle}>Industry</th>
                <th style={thStyle}>Campaign</th>
                <th style={thStyle}>Sent</th>
                <th style={thStyle}>Replies</th>
                <th style={thStyle}>Positive</th>
                <th style={thStyle}>Booked</th>
                <th style={thStyle}></th>
              </tr>
            </thead>
            <tbody>
              {entries.map(e => (
                <tr key={e.id}>
                  <td style={tdStyle}>{e.date}</td>
                  <td style={tdStyle}>{e.industry}</td>
                  <td style={tdStyle}>{e.campaign}</td>
                  <td style={{ ...tdStyle, color: C.amber }}>{e.sent}</td>
                  <td style={tdStyle}>{e.replies}</td>
                  <td style={{ ...tdStyle, color: C.green }}>{e.positive}</td>
                  <td style={{ ...tdStyle, color: C.purple }}>{e.booked}</td>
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
