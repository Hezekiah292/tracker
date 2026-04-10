import { useState } from 'react';
import { C, F, genId, today, cardStyle, inputStyle, selectStyle, btnStyle, labelStyle, smallBtnStyle, sectionTitle, fmtCurrency } from '../shared.js';

export default function ClientsView({ clients, setClients, acquisitionCosts, setAcquisitionCosts }) {
  const [costForm, setCostForm] = useState({ name: '', amount: '' });
  const [clientForm, setClientForm] = useState({
    name: '', revenue: '', type: 'SaaS', status: 'active', startDate: today(),
  });
  const [costItemForm, setCostItemForm] = useState({});
  const [showAddCost, setShowAddCost] = useState(null);

  const handleAddAcqCost = () => {
    if (!costForm.name || !costForm.amount) return;
    setAcquisitionCosts([...acquisitionCosts, {
      id: genId(), name: costForm.name, amount: Number(costForm.amount) || 0,
    }]);
    setCostForm({ name: '', amount: '' });
  };

  const handleDeleteAcqCost = (id) => setAcquisitionCosts(acquisitionCosts.filter(c => c.id !== id));

  const handleAddClient = () => {
    if (!clientForm.name) return;
    setClients([...clients, {
      id: genId(),
      name: clientForm.name,
      revenue: Number(clientForm.revenue) || 0,
      type: clientForm.type,
      status: clientForm.status,
      startDate: clientForm.startDate,
      costs: [],
    }]);
    setClientForm({ name: '', revenue: '', type: 'SaaS', status: 'active', startDate: today() });
  };

  const handleDeleteClient = (id) => setClients(clients.filter(c => c.id !== id));

  const handleAddFulfillmentCost = (clientId) => {
    const item = costItemForm[clientId];
    if (!item || !item.name || !item.amount) return;
    setClients(clients.map(c =>
      c.id === clientId ? {
        ...c,
        costs: [...(c.costs || []), {
          id: genId(), name: item.name, amount: Number(item.amount) || 0, billing: item.billing || 'monthly',
        }],
      } : c
    ));
    setCostItemForm({ ...costItemForm, [clientId]: { name: '', amount: '', billing: 'monthly' } });
    setShowAddCost(null);
  };

  const handleDeleteFulfillmentCost = (clientId, costId) => {
    setClients(clients.map(c =>
      c.id === clientId ? { ...c, costs: (c.costs || []).filter(x => x.id !== costId) } : c
    ));
  };

  const toggleClientStatus = (clientId, status) => {
    setClients(clients.map(c => c.id === clientId ? { ...c, status } : c));
  };

  const totalAcqCost = acquisitionCosts.reduce((s, c) => s + (c.amount || 0), 0);

  const now = new Date();
  const isNewThisMonth = (dateStr) => {
    const d = new Date(dateStr);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  const statusColors = { active: C.green, churned: C.red, paused: C.amber };

  return (
    <div>
      {/* Section 1: Acquisition Costs */}
      <div style={sectionTitle}>Acquisition Costs (Fixed Monthly)</div>
      <div style={{ ...cardStyle, marginBottom: 24, borderLeft: `3px solid ${C.amber}` }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 16 }}>
          <div style={{ flex: '1 1 200px' }}>
            <label style={labelStyle}>Cost Name</label>
            <input style={inputStyle} placeholder="e.g. Sales Nav, GoLogin, Apify" value={costForm.name}
              onChange={e => setCostForm({ ...costForm, name: e.target.value })} />
          </div>
          <div style={{ flex: '0 1 120px' }}>
            <label style={labelStyle}>Monthly $</label>
            <input type="number" style={inputStyle} value={costForm.amount}
              onChange={e => setCostForm({ ...costForm, amount: e.target.value })} />
          </div>
          <button style={btnStyle(C.amber)} onClick={handleAddAcqCost}>+ Add</button>
        </div>

        {acquisitionCosts.length > 0 && (
          <div>
            {acquisitionCosts.map(c => (
              <div key={c.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 12px', borderBottom: `1px solid ${C.border}`,
              }}>
                <span style={{ fontFamily: F.sans, fontSize: 14, color: C.text }}>{c.name}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontFamily: F.mono, fontSize: 14, color: C.amber }}>{fmtCurrency(c.amount)}/mo</span>
                  <button style={smallBtnStyle(C.red)} onClick={() => handleDeleteAcqCost(c.id)}>×</button>
                </div>
              </div>
            ))}
            <div style={{
              display: 'flex', justifyContent: 'space-between', padding: '12px',
              fontFamily: F.mono, fontSize: 14, fontWeight: 600,
            }}>
              <span style={{ color: C.muted }}>TOTAL MONTHLY BURN</span>
              <span style={{ color: C.amber }}>{fmtCurrency(totalAcqCost)}/mo</span>
            </div>
          </div>
        )}
      </div>

      {/* Section 2: Add Client */}
      <div style={sectionTitle}>Clients</div>
      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 180px' }}>
            <label style={labelStyle}>Client Name</label>
            <input style={inputStyle} value={clientForm.name}
              onChange={e => setClientForm({ ...clientForm, name: e.target.value })} />
          </div>
          <div style={{ flex: '0 1 110px' }}>
            <label style={labelStyle}>Revenue/mo</label>
            <input type="number" style={inputStyle} placeholder="$" value={clientForm.revenue}
              onChange={e => setClientForm({ ...clientForm, revenue: e.target.value })} />
          </div>
          <div style={{ flex: '0 1 110px' }}>
            <label style={labelStyle}>Type</label>
            <select style={selectStyle} value={clientForm.type}
              onChange={e => setClientForm({ ...clientForm, type: e.target.value })}>
              <option value="SaaS">SaaS</option>
              <option value="DFY">DFY</option>
              <option value="DWY">DWY</option>
            </select>
          </div>
          <div style={{ flex: '0 1 110px' }}>
            <label style={labelStyle}>Status</label>
            <select style={selectStyle} value={clientForm.status}
              onChange={e => setClientForm({ ...clientForm, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="churned">Churned</option>
              <option value="paused">Paused</option>
            </select>
          </div>
          <div style={{ flex: '0 1 140px' }}>
            <label style={labelStyle}>Start Date</label>
            <input type="date" style={inputStyle} value={clientForm.startDate}
              onChange={e => setClientForm({ ...clientForm, startDate: e.target.value })} />
          </div>
          <button style={btnStyle(C.cyan)} onClick={handleAddClient}>+ Add Client</button>
        </div>
      </div>

      {/* Client Cards */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        {clients.map(c => {
          const monthlyCosts = (c.costs || []).filter(x => x.billing === 'monthly').reduce((s, x) => s + (x.amount || 0), 0);
          const profit = (c.revenue || 0) - monthlyCosts;
          const isNew = isNewThisMonth(c.startDate);

          return (
            <div key={c.id} style={{
              ...cardStyle,
              flex: '1 1 320px', maxWidth: 500,
              borderLeft: `3px solid ${statusColors[c.status] || C.muted}`,
              position: 'relative',
            }}>
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontFamily: F.sans, fontSize: 16, fontWeight: 600, color: C.text }}>{c.name}</span>
                    {isNew && (
                      <span style={{
                        background: C.green, color: '#fff', fontSize: 10, fontWeight: 700,
                        padding: '2px 6px', borderRadius: 4, fontFamily: F.mono,
                      }}>NEW</span>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <span style={{
                      background: C.input, padding: '2px 8px', borderRadius: 4,
                      fontSize: 11, fontFamily: F.mono, color: C.cyan,
                    }}>{c.type}</span>
                    <span style={{
                      padding: '2px 8px', borderRadius: 4, fontSize: 11, fontFamily: F.mono,
                      color: statusColors[c.status], border: `1px solid ${statusColors[c.status]}`,
                    }}>{c.status}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {c.status !== 'active' && (
                    <button style={smallBtnStyle(C.green)} onClick={() => toggleClientStatus(c.id, 'active')}>Activate</button>
                  )}
                  {c.status !== 'paused' && c.status !== 'churned' && (
                    <button style={smallBtnStyle(C.amber)} onClick={() => toggleClientStatus(c.id, 'paused')}>Pause</button>
                  )}
                  <button style={smallBtnStyle(C.red)} onClick={() => handleDeleteClient(c.id)}>×</button>
                </div>
              </div>

              {/* Revenue & Profit */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Revenue</div>
                  <div style={{ fontFamily: F.mono, fontSize: 20, fontWeight: 600, color: C.green }}>{fmtCurrency(c.revenue)}</div>
                </div>
                <div>
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Profit</div>
                  <div style={{ fontFamily: F.mono, fontSize: 20, fontWeight: 600, color: profit >= 0 ? C.green : C.red }}>{fmtCurrency(profit)}</div>
                </div>
              </div>

              {/* Fulfillment Costs */}
              {(c.costs || []).length > 0 && (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Fulfillment Costs</div>
                  {(c.costs || []).map(cost => (
                    <div key={cost.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '4px 8px', fontSize: 12,
                    }}>
                      <span style={{ fontFamily: F.sans, color: C.text }}>{cost.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontFamily: F.mono, color: C.red }}>
                          {fmtCurrency(cost.amount)}{cost.billing === 'monthly' ? '/mo' : ' (once)'}
                        </span>
                        <button style={{ ...smallBtnStyle(C.red), padding: '2px 6px', fontSize: 10 }}
                          onClick={() => handleDeleteFulfillmentCost(c.id, cost.id)}>×</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Fulfillment Cost */}
              {showAddCost === c.id ? (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'flex-end', marginTop: 8 }}>
                  <input style={{ ...inputStyle, flex: '1 1 100px' }} placeholder="Cost name"
                    value={costItemForm[c.id]?.name || ''}
                    onChange={e => setCostItemForm({ ...costItemForm, [c.id]: { ...costItemForm[c.id], name: e.target.value } })} />
                  <input type="number" style={{ ...inputStyle, flex: '0 1 80px' }} placeholder="$"
                    value={costItemForm[c.id]?.amount || ''}
                    onChange={e => setCostItemForm({ ...costItemForm, [c.id]: { ...costItemForm[c.id], amount: e.target.value } })} />
                  <select style={{ ...selectStyle, flex: '0 1 100px' }}
                    value={costItemForm[c.id]?.billing || 'monthly'}
                    onChange={e => setCostItemForm({ ...costItemForm, [c.id]: { ...costItemForm[c.id], billing: e.target.value } })}>
                    <option value="monthly">Monthly</option>
                    <option value="one-time">One-time</option>
                  </select>
                  <button style={smallBtnStyle(C.cyan)} onClick={() => handleAddFulfillmentCost(c.id)}>Add</button>
                  <button style={smallBtnStyle(C.muted)} onClick={() => setShowAddCost(null)}>Cancel</button>
                </div>
              ) : (
                <button style={{ ...smallBtnStyle(C.cyan), marginTop: 4, width: '100%' }}
                  onClick={() => { setShowAddCost(c.id); setCostItemForm({ ...costItemForm, [c.id]: { name: '', amount: '', billing: 'monthly' } }); }}>
                  + Add Fulfillment Cost
                </button>
              )}

              <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, marginTop: 8 }}>
                Started: {c.startDate}
              </div>
            </div>
          );
        })}
      </div>

      {clients.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', color: C.muted, fontFamily: F.sans }}>
          No clients added yet. Add your first client above.
        </div>
      )}
    </div>
  );
}
