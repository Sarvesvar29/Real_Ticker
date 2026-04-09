import React from 'react';
import './StockTable.css';

const fmt = (n, decimals = 2) =>
  n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export default function StockTable({ stocks, onSelect, selected }) {
  return (
    <div className="table-wrap">
      <table className="stock-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Ticker</th>
            <th>Company</th>
            <th>Price (USD)</th>
            <th>Change %</th>
            <th>Volume</th>
            <th>Mkt Cap (B)</th>
            <th>Analyze</th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((s, i) => {
            const up = s.change_pct >= 0;
            const active = selected === s.ticker;
            return (
              <tr
                key={s.ticker}
                className={active ? 'row-active' : ''}
                onClick={() => onSelect(s.ticker === selected ? null : s.ticker)}
              >
                <td className="col-rank">{i + 1}</td>
                <td className="col-ticker">{s.ticker}</td>
                <td className="col-name">{s.name}</td>
                <td className="col-price">${fmt(s.price)}</td>
                <td className={`col-change ${up ? 'up' : 'down'}`}>
                  {up ? '▲' : '▼'} {Math.abs(s.change_pct).toFixed(2)}%
                </td>
                <td className="col-volume">{(s.volume / 1_000_000).toFixed(1)}M</td>
                <td className="col-mktcap">${fmt(s.market_cap_b, 1)}B</td>
                <td>
                  <button
                    className={`btn-detail ${active ? 'active' : ''}`}
                    onClick={e => { e.stopPropagation(); onSelect(active ? null : s.ticker); }}
                  >
                    {active ? 'Close' : 'View →'}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
