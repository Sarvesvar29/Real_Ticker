import React, { useState } from 'react';
import axios from 'axios';
import './AIAnalysis.css';

/* Parse structured fields from AI text (works with both HF and fallback) */
function parseAnalysis(text) {
  const field = (label) => {
    const re = new RegExp(`${label}[:\\s]+([^\\n]+)`, 'i');
    const m  = text.match(re);
    return m ? m[1].trim() : null;
  };
  return {
    trend:     field('Trend'),
    risk:      field('Risk Level') || field('Risk'),
    action:    field('Suggested Action') || field('Action'),
    reasoning: field('Reasoning') || field('Reason'),
    raw:       text,
  };
}

const RISK_COLOR = { Low: '#00e676', Medium: '#ffab40', High: '#ff1744' };
const TREND_ICON = { Upward: '↑', Downward: '↓', Sideways: '→' };

export default function AIAnalysis({ ticker }) {
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const run = async () => {
    setLoading(true); setError(null); setResult(null);
    try {
      const r = await axios.post(`/api/stocks/${ticker}/analyze`);
      setResult(r.data);
    } catch (e) {
      setError('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const parsed = result ? parseAnalysis(result.analysis) : null;
  const riskCol = parsed?.risk ? RISK_COLOR[parsed.risk] || '#ffab40' : '#ffab40';

  return (
    <div className="ai-card">
      <div className="ai-header">
        <div className="ai-title">
          <span className="ai-badge">AI</span>
          <span>Investment Analysis</span>
        </div>
        {!result && !loading && (
          <button className="btn-analyze" onClick={run}>
            ⚡ Run AI Analysis
          </button>
        )}
        {result && (
          <button className="btn-analyze secondary" onClick={run}>
            ↻ Re-analyze
          </button>
        )}
      </div>

      {loading && (
        <div className="ai-loading">
          <div className="ai-spinner" />
          <p>Consulting the AI…</p>
          <p className="ai-sub">Analyzing 6 months of price data</p>
        </div>
      )}

      {error && <p className="ai-error">⚠ {error}</p>}

      {result && parsed && (
        <div className="ai-body">
          {/* Structured fields */}
          <div className="ai-metrics">
            {parsed.trend && (
              <div className="metric-chip">
                <span className="metric-label">Trend</span>
                <span className="metric-val">
                  {TREND_ICON[parsed.trend] ?? ''} {parsed.trend}
                </span>
              </div>
            )}
            {parsed.risk && (
              <div className="metric-chip">
                <span className="metric-label">Risk</span>
                <span className="metric-val" style={{ color: riskCol }}>{parsed.risk}</span>
              </div>
            )}
            {parsed.action && (
              <div className="metric-chip wide">
                <span className="metric-label">Suggested Action</span>
                <span className="metric-val action-val">{parsed.action}</span>
              </div>
            )}
          </div>

          {/* Reasoning */}
          {parsed.reasoning && (
            <div className="ai-reasoning">
              <p className="reasoning-label">Reasoning</p>
              <p>{parsed.reasoning}</p>
            </div>
          )}

          {/* Raw fallback if parse missed everything */}
          {!parsed.trend && !parsed.risk && (
            <pre className="ai-raw">{result.analysis}</pre>
          )}

          {/* Disclaimer */}
          <p className="disclaimer">⚠ {result.disclaimer}</p>
        </div>
      )}

      {!result && !loading && (
        <p className="ai-prompt-hint">
          Click "Run AI Analysis" to get trend, risk, and investment insights for {ticker}.
        </p>
      )}
    </div>
  );
}
