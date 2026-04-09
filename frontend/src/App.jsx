import React, { useState, useEffect } from 'react';
import axios from 'axios';
import StockTable from './components/StockTable';
import StockDetail from './components/StockDetail';
import './App.css';

export default function App() {
  const [stocks, setStocks]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [selected, setSelected]     = useState(null);

  useEffect(() => {
    axios.get('/api/stocks/top10')
      .then(r => { setStocks(r.data); setLoading(false); })
      .catch(() => { setError('Failed to load stocks. Is the backend running?'); setLoading(false); });
  }, []);

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="logo">
          <span className="logo-bracket">[</span>
          REAL<span className="logo-accent">TICKER</span>
          <span className="logo-bracket">]</span>
        </div>
        <p className="tagline">AI-Powered Stock Insights Platform</p>
        <div className="live-badge"><span className="dot" />LIVE DATA</div>
      </header>

      <main className="main">
        {loading && (
          <div className="state-box">
            <div className="spinner" />
            <p>Fetching market data…</p>
          </div>
        )}

        {error && (
          <div className="state-box error">
            <p>⚠ {error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <section className="section">
              <h2 className="section-title">
                <span className="title-num">01 /</span> Top 10 Stocks
              </h2>
              <StockTable stocks={stocks} onSelect={setSelected} selected={selected} />
            </section>

            {selected && (
              <section className="section">
                <h2 className="section-title">
                  <span className="title-num">02 /</span> {selected} – Detail & AI Analysis
                </h2>
                <StockDetail ticker={selected} />
              </section>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        ⚡ RealTicker &nbsp;·&nbsp; Hackathon Build &nbsp;·&nbsp; Data is mock/demo only
      </footer>
    </div>
  );
}
