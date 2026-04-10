import { useState } from 'react';
import { C, F, genId, today, cardStyle, inputStyle, selectStyle, btnStyle, labelStyle, smallBtnStyle, sectionTitle } from '../shared.js';

export default function LicensesView({ licenses, setLicenses }) {
  const [form, setForm] = useState({
    contractId: '', accountName: '', activationDate: today(), durationType: '30', customDays: '',
  });

  const handleAdd = () => {
    if (!form.contractId || !form.accountName || !form.activationDate) return;
    const days = form.durationType === 'custom' ? (Number(form.customDays) || 30) : Number(form.durationType);
    setLicenses([...licenses, {
      id: genId(),
      contractId: form.contractId,
      accountName: form.accountName,
      activationDate: form.activationDate,
      days,
    }]);
    setForm({ contractId: '', accountName: '', activationDate: today(), durationType: '30', customDays: '' });
  };

  const handleDelete = (id) => setLicenses(licenses.filter(l => l.id !== id));

  const now = new Date();

  const enriched = licenses.map(l => {
    const start = new Date(l.activationDate);
    const end = new Date(start);
    end.setDate(end.getDate() + (l.days || 30));
    const remaining = Math.ceil((end - now) / 86400000);
    return { ...l, end, remaining };
  }).sort((a, b) => a.remaining - b.remaining);

  const getStatusColor = (remaining) => {
    if (remaining <= 3) return C.red;
    if (remaining <= 7) return C.amber;
    return C.green;
  };

  const getStatusLabel = (remaining) => {
    if (remaining <= 0) return 'EXPIRED';
    if (remaining <= 3) return 'EXPIRING';
    if (remaining <= 7) return 'WARNING';
    return 'ACTIVE';
  };

  return (
    <div>
      <div style={sectionTitle}>Add Sales Nav License</div>
      <div style={{ ...cardStyle, marginBottom: 24, borderLeft: `3px solid ${C.cyan}` }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 160px' }}>
            <label style={labelStyle}>Contract ID</label>
            <input style={inputStyle} value={form.contractId}
              onChange={e => setForm({ ...form, contractId: e.target.value })} />
          </div>
          <div style={{ flex: '1 1 180px' }}>
            <label style={labelStyle}>Account Name</label>
            <input style={inputStyle} value={form.accountName}
              onChange={e => setForm({ ...form, accountName: e.target.value })} />
          </div>
          <div style={{ flex: '0 1 150px' }}>
            <label style={labelStyle}>Activation Date</label>
            <input type="date" style={inputStyle} value={form.activationDate}
              onChange={e => setForm({ ...form, activationDate: e.target.value })} />
          </div>
          <div style={{ flex: '0 1 120px' }}>
            <label style={labelStyle}>Duration</label>
            <select style={selectStyle} value={form.durationType}
              onChange={e => setForm({ ...form, durationType: e.target.value })}>
              <option value="15">15 days</option>
              <option value="28">28 days</option>
              <option value="30">30 days</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          {form.durationType === 'custom' && (
            <div style={{ flex: '0 1 90px' }}>
              <label style={labelStyle}>Days</label>
              <input type="number" style={inputStyle} value={form.customDays}
                onChange={e => setForm({ ...form, customDays: e.target.value })} />
            </div>
          )}
          <button style={btnStyle(C.cyan)} onClick={handleAdd}>+ Add</button>
        </div>
      </div>

      {/* License Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {enriched.map(l => {
          const color = getStatusColor(l.remaining);
          const status = getStatusLabel(l.remaining);
          const shouldPulse = l.remaining <= 3;

          return (
            <div key={l.id} style={{
              ...cardStyle,
              borderLeft: `3px solid ${color}`,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              flexWrap: 'wrap', gap: 12,
              animation: shouldPulse ? 'pulse 1.5s infinite' : 'none',
            }}>
              <div style={{ flex: '1 1 200px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%', background: color, display: 'inline-block',
                    animation: shouldPulse ? 'pulse 1.5s infinite' : 'none',
                  }} />
                  <span style={{ fontFamily: F.sans, fontSize: 15, fontWeight: 600, color: C.text }}>
                    {l.accountName}
                  </span>
                  <span style={{
                    fontFamily: F.mono, fontSize: 10, fontWeight: 700, padding: '2px 6px',
                    borderRadius: 4, color, border: `1px solid ${color}`,
                  }}>{status}</span>
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>
                  Contract: {l.contractId}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: F.mono, fontSize: 24, fontWeight: 600, color }}>
                    {l.remaining <= 0 ? 0 : l.remaining}
                  </div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, textTransform: 'uppercase' }}>
                    Days Left
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted }}>
                    {l.activationDate} → {l.end.toISOString().slice(0, 10)}
                  </div>
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted }}>
                    {l.days} day license
                  </div>
                </div>
                <button style={smallBtnStyle(C.red)} onClick={() => handleDelete(l.id)}>×</button>
              </div>
            </div>
          );
        })}
      </div>

      {licenses.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', color: C.muted, fontFamily: F.sans }}>
          No licenses tracked yet. Add your first license above.
        </div>
      )}
    </div>
  );
}
