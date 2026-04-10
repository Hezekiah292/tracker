import { C, F, cardStyle, metricCard, metricValue, metricLabel, sectionTitle, fmtCurrency, fmtPct, thStyle, tdStyle } from '../shared.js';

export default function PipelineDash({ outbound, sales, clients, acquisitionCosts, licenses }) {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  const monthStart = new Date(year, month, 1);

  const isThisMonth = (dateStr) => {
    const d = new Date(dateStr);
    return d.getMonth() === month && d.getFullYear() === year;
  };

  // Outbound metrics (this month)
  const mo = outbound.filter(e => isThisMonth(e.date));
  const totalSent = mo.reduce((s, e) => s + (e.sent || 0), 0);
  const totalReplies = mo.reduce((s, e) => s + (e.replies || 0), 0);
  const totalPositive = mo.reduce((s, e) => s + (e.positive || 0), 0);
  const totalBooked = mo.reduce((s, e) => s + (e.booked || 0), 0);
  const positiveRate = totalReplies > 0 ? (totalPositive / totalReplies) * 100 : 0;

  // Sales funnel (this month)
  const ms = sales.filter(e => isThisMonth(e.date));
  const scheduled = ms.reduce((s, e) => s + (e.scheduled || 0), 0);
  const showed = ms.reduce((s, e) => s + (e.showed || 0), 0);
  const qualified = ms.reduce((s, e) => s + (e.qualified || 0), 0);
  const closed = ms.reduce((s, e) => s + (e.closed || 0), 0);
  const totalRevenue = ms.reduce((s, e) => s + (e.revenue || 0), 0);

  // Client revenue & costs
  const activeClients = clients.filter(c => c.status === 'active');
  const grossRevenue = activeClients.reduce((s, c) => s + (c.revenue || 0), 0);

  const newClients = activeClients.filter(c => new Date(c.startDate) >= monthStart);
  const recurringClients = activeClients.filter(c => new Date(c.startDate) < monthStart);
  const newRevenue = newClients.reduce((s, c) => s + (c.revenue || 0), 0);
  const recurringRevenue = recurringClients.reduce((s, c) => s + (c.revenue || 0), 0);

  const totalFulfillment = activeClients.reduce((s, c) => {
    const mc = (c.costs || []).filter(x => x.billing === 'monthly').reduce((a, x) => a + (x.amount || 0), 0);
    return s + mc;
  }, 0);

  const grossProfit = grossRevenue - totalFulfillment;
  const totalAcquisition = acquisitionCosts.reduce((s, c) => s + (c.amount || 0), 0);
  const netProfit = grossProfit - totalAcquisition;

  const newClientCount = newClients.length;
  const cac = newClientCount > 0 ? totalAcquisition / newClientCount : 0;
  const avgClientProfit = activeClients.length > 0 ? grossProfit / activeClients.length : 0;
  const paybackMonths = avgClientProfit > 0 ? cac / avgClientProfit : 0;

  // Industry breakdown
  const industries = {};
  mo.forEach(e => {
    const ind = e.industry || 'Unspecified';
    if (!industries[ind]) industries[ind] = { sent: 0, replies: 0, positive: 0, booked: 0 };
    industries[ind].sent += e.sent || 0;
    industries[ind].replies += e.replies || 0;
    industries[ind].positive += e.positive || 0;
    industries[ind].booked += e.booked || 0;
  });

  // License status
  const licenseStats = licenses.map(l => {
    const start = new Date(l.activationDate);
    const end = new Date(start);
    end.setDate(end.getDate() + (l.days || 30));
    const remaining = Math.ceil((end - now) / 86400000);
    return { ...l, remaining };
  });
  const expiredCount = licenseStats.filter(l => l.remaining <= 0).length;
  const expiringCount = licenseStats.filter(l => l.remaining > 0 && l.remaining <= 3).length;
  const warningCount = licenseStats.filter(l => l.remaining > 3 && l.remaining <= 7).length;
  const activeCount = licenseStats.filter(l => l.remaining > 7).length;

  return (
    <div>
      {/* Outbound Metrics */}
      <div style={sectionTitle}>Outbound Metrics</div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={metricCard(C.amber)}>
          <div style={{ ...metricValue, color: C.amber }}>{totalSent}</div>
          <div style={metricLabel}>Sent</div>
        </div>
        <div style={metricCard(C.amber)}>
          <div style={{ ...metricValue, color: C.amber }}>{totalReplies}</div>
          <div style={metricLabel}>Replies</div>
        </div>
        <div style={metricCard(C.green)}>
          <div style={{ ...metricValue, color: C.green }}>{fmtPct(positiveRate)}</div>
          <div style={metricLabel}>Positive Rate</div>
        </div>
        <div style={metricCard(C.purple)}>
          <div style={{ ...metricValue, color: C.purple }}>{totalBooked}</div>
          <div style={metricLabel}>Booked Calls</div>
        </div>
      </div>

      {/* Sales Funnel */}
      <div style={sectionTitle}>Sales Funnel</div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={metricCard(C.purple)}>
          <div style={{ ...metricValue, color: C.purple }}>{scheduled}</div>
          <div style={metricLabel}>Scheduled</div>
        </div>
        <div style={metricCard(C.purple)}>
          <div style={{ ...metricValue, color: C.purple }}>{showed}</div>
          <div style={metricLabel}>Showed</div>
        </div>
        <div style={metricCard(C.cyan)}>
          <div style={{ ...metricValue, color: C.cyan }}>{qualified}</div>
          <div style={metricLabel}>Qualified</div>
        </div>
        <div style={metricCard(C.green)}>
          <div style={{ ...metricValue, color: C.green }}>{closed}</div>
          <div style={metricLabel}>Closed</div>
        </div>
      </div>

      {/* Monthly P&L */}
      <div style={sectionTitle}>Monthly P&L</div>
      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          <div style={{ flex: '1 1 200px' }}>
            <div style={metricLabel}>Gross Revenue</div>
            <div style={{ ...metricValue, fontSize: 22, color: C.green }}>{fmtCurrency(grossRevenue)}</div>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <div style={metricLabel}>Fulfillment Costs</div>
            <div style={{ ...metricValue, fontSize: 22, color: C.red }}>{fmtCurrency(totalFulfillment)}</div>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <div style={metricLabel}>Gross Profit</div>
            <div style={{ ...metricValue, fontSize: 22, color: grossProfit >= 0 ? C.green : C.red }}>{fmtCurrency(grossProfit)}</div>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <div style={metricLabel}>Acquisition Costs</div>
            <div style={{ ...metricValue, fontSize: 22, color: C.amber }}>{fmtCurrency(totalAcquisition)}</div>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <div style={metricLabel}>Net Profit</div>
            <div style={{ ...metricValue, fontSize: 24, color: netProfit >= 0 ? C.green : C.red, fontWeight: 700 }}>{fmtCurrency(netProfit)}</div>
          </div>
        </div>
      </div>

      {/* Recurring vs New */}
      <div style={sectionTitle}>Recurring vs New Revenue</div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={{ ...cardStyle, flex: '1 1 250px', borderLeft: `3px solid ${C.green}` }}>
          <div style={metricLabel}>Recurring ({recurringClients.length} clients)</div>
          <div style={{ ...metricValue, fontSize: 24, color: C.green }}>{fmtCurrency(recurringRevenue)}/mo</div>
          <div style={{ fontFamily: F.mono, fontSize: 12, color: C.muted, marginTop: 4 }}>$0 acquisition cost</div>
        </div>
        <div style={{ ...cardStyle, flex: '1 1 250px', borderLeft: `3px solid ${C.amber}` }}>
          <div style={metricLabel}>New ({newClients.length} clients)</div>
          <div style={{ ...metricValue, fontSize: 24, color: C.amber }}>{fmtCurrency(newRevenue)}/mo</div>
          <div style={{ fontFamily: F.mono, fontSize: 12, color: C.muted, marginTop: 4 }}>CAC: {fmtCurrency(cac)} per client</div>
        </div>
      </div>

      {/* CAC & Payback */}
      <div style={sectionTitle}>Unit Economics</div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        <div style={metricCard(C.amber)}>
          <div style={{ ...metricValue, fontSize: 22, color: C.amber }}>{fmtCurrency(cac)}</div>
          <div style={metricLabel}>CAC</div>
        </div>
        <div style={metricCard(C.cyan)}>
          <div style={{ ...metricValue, fontSize: 22, color: C.cyan }}>{paybackMonths.toFixed(1)} mo</div>
          <div style={metricLabel}>Payback Period</div>
        </div>
        <div style={metricCard(C.green)}>
          <div style={{ ...metricValue, fontSize: 22, color: C.green }}>{fmtCurrency(avgClientProfit)}</div>
          <div style={metricLabel}>Avg Profit/Client</div>
        </div>
      </div>

      {/* Industry Breakdown */}
      {Object.keys(industries).length > 0 && (
        <>
          <div style={sectionTitle}>Industry Breakdown</div>
          <div style={{ ...cardStyle, overflowX: 'auto', marginBottom: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={thStyle}>Industry</th>
                  <th style={thStyle}>Sent</th>
                  <th style={thStyle}>Replies</th>
                  <th style={thStyle}>Positive</th>
                  <th style={thStyle}>Booked</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(industries).map(([ind, data]) => (
                  <tr key={ind}>
                    <td style={tdStyle}>{ind}</td>
                    <td style={tdStyle}>{data.sent}</td>
                    <td style={tdStyle}>{data.replies}</td>
                    <td style={tdStyle}>{data.positive}</td>
                    <td style={tdStyle}>{data.booked}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* License Status */}
      <div style={sectionTitle}>License Status</div>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
        {expiredCount + expiringCount > 0 && (
          <div style={{ ...metricCard(C.red), animation: 'pulse 1.5s infinite' }}>
            <div style={{ ...metricValue, fontSize: 22, color: C.red }}>{expiredCount + expiringCount}</div>
            <div style={metricLabel}>Expired / Expiring</div>
          </div>
        )}
        {warningCount > 0 && (
          <div style={metricCard(C.amber)}>
            <div style={{ ...metricValue, fontSize: 22, color: C.amber }}>{warningCount}</div>
            <div style={metricLabel}>Warning (≤7d)</div>
          </div>
        )}
        <div style={metricCard(C.green)}>
          <div style={{ ...metricValue, fontSize: 22, color: C.green }}>{activeCount}</div>
          <div style={metricLabel}>Active</div>
        </div>
        <div style={metricCard(C.muted)}>
          <div style={{ ...metricValue, fontSize: 22 }}>{licenses.length}</div>
          <div style={metricLabel}>Total Licenses</div>
        </div>
      </div>

      {/* Sales Revenue */}
      {totalRevenue > 0 && (
        <div style={{ ...cardStyle, borderLeft: `3px solid ${C.green}` }}>
          <div style={metricLabel}>Closed Revenue This Month</div>
          <div style={{ ...metricValue, fontSize: 24, color: C.green }}>{fmtCurrency(totalRevenue)}</div>
        </div>
      )}
    </div>
  );
}
