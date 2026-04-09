import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import AIAnalysis from './AIAnalysis';
import './StockDetail.css';

const fmt = n => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ── Custom Tooltip ── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tt-date">{label}</p>
      <p className="tt-price">${fmt(payload[0].value)}</p>
    </div>
  );
}

export default function StockDetail({ ticker }) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    setLoading(true); setError(null); setData(null);
    axios.get(`/api/stocks/${ticker}/history`)
      .then(r => { setData(r.data); setLoading(false); })
      .catch(() => { setError('Failed to load history.'); setLoading(false); });
  }, [ticker]);

  if (loading) return <div className="detail-state"><div className="spinner" /><p>Loading chart…</p></div>;
  if (error)   return <div className="detail-state error"><p>⚠ {error}</p></div>;

  const history   = data.history;
  const first     = history[0]?.close ?? 0;
  const last      = history[history.length - 1]?.close ?? 0;
  const totalChg  = ((last - first) / first * 100).toFixed(2);
  const positive  = totalChg >= 0;

  // Show every 5th label on X axis to avoid clutter
  const chartData = history.map((h, i) => ({
    date:  i % 15 === 0 ? h.date.slice(5) : '',  // MM-DD
    close: h.close,
    fullDate: h.date,
  }));

  return (
    <div className="detail-wrap">
      {/* ── Stats bar ── */}
      <div className="stats-bar">
        <div className="stat">
          <span className="stat-label">Company</span>
          <span className="stat-val">{data.name}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Current Price</span>
          <span className="stat-val">${fmt(last)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">6-Month Change</span>
          <span className={`stat-val ${positive ? 'up' : 'down'}`}>
            {positive ? '▲' : '▼'} {Math.abs(totalChg)}%
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Data Points</span>
          <span className="stat-val">{history.length} trading days</span>
        </div>
      </div>

      {/* ── Chart ── */}
      <div className="chart-card">
        <h3 className="chart-title">{ticker} — 6-Month Price History</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={positive ? '#00e676' : '#ff1744'} stopOpacity={0.25} />
                <stop offset="95%" stopColor={positive ? '#00e676' : '#ff1744'} stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e2d4a" strokeDasharray="4 4" />
            <XAxis dataKey="date" tick={{ fill: '#546e8a', fontSize: 11 }} tickLine={false} />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: '#546e8a', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={v => `$${v}`}
              width={68}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="close"
              stroke={positive ? '#00e676' : '#ff1744'}
              strokeWidth={2}
              fill="url(#grad)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ── AI Analysis ── */}
      <AIAnalysis ticker={ticker} />
    </div>
  );
}
