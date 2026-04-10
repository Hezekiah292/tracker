export const C = {
  bg: '#0a0a0b',
  card: '#111113',
  input: '#1a1a1e',
  border: '#2a2a2e',
  text: '#e4e4e7',
  muted: '#71717a',
  green: '#10b981',
  purple: '#6366f1',
  amber: '#f59e0b',
  red: '#ef4444',
  cyan: '#06b6d4',
};

export const F = {
  mono: "'JetBrains Mono', monospace",
  sans: "'Instrument Sans', sans-serif",
};

export const genId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const today = () => new Date().toISOString().slice(0, 10);

export const cardStyle = {
  background: C.card,
  borderRadius: 12,
  padding: 20,
  marginBottom: 16,
};

export const inputStyle = {
  background: C.input,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: '10px 14px',
  color: C.text,
  fontFamily: F.sans,
  fontSize: 14,
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

export const selectStyle = {
  ...inputStyle,
  appearance: 'none',
  cursor: 'pointer',
};

export const btnStyle = (color) => ({
  padding: '10px 20px',
  borderRadius: 8,
  border: 'none',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14,
  fontFamily: F.sans,
  background: color,
  color: '#fff',
});

export const labelStyle = {
  fontFamily: F.mono,
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: 1,
  color: C.muted,
  marginBottom: 6,
  display: 'block',
};

export const thStyle = {
  fontFamily: F.mono,
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: 1,
  color: C.muted,
  padding: '8px 12px',
  textAlign: 'left',
  borderBottom: `1px solid ${C.border}`,
};

export const tdStyle = {
  padding: '8px 12px',
  borderBottom: `1px solid ${C.border}`,
  fontFamily: F.mono,
  fontSize: 13,
  color: C.text,
};

export const metricCard = (accent) => ({
  background: C.card,
  borderRadius: 12,
  padding: 16,
  flex: '1 1 150px',
  minWidth: 150,
  borderLeft: `3px solid ${accent || C.muted}`,
});

export const metricValue = {
  fontFamily: F.mono,
  fontSize: 28,
  fontWeight: 600,
  lineHeight: 1.2,
  color: C.text,
};

export const metricLabel = {
  fontFamily: F.mono,
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: 1,
  color: C.muted,
  marginTop: 4,
};

export const sectionTitle = {
  fontFamily: F.sans,
  fontSize: 18,
  fontWeight: 600,
  color: C.text,
  marginBottom: 16,
};

export const fmtCurrency = (n) => {
  const num = Number(n) || 0;
  return num < 0
    ? `-$${Math.abs(num).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
    : `$${num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

export const fmtPct = (n) => `${(Number(n) || 0).toFixed(1)}%`;

export const smallBtnStyle = (color) => ({
  padding: '4px 10px',
  borderRadius: 6,
  border: 'none',
  cursor: 'pointer',
  fontWeight: 500,
  fontSize: 12,
  fontFamily: F.sans,
  background: color || C.input,
  color: '#fff',
});
