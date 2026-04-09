"""
mock_data.py – Generates realistic mock stock data so the app works
without any paid API key.  Prices follow a seeded random walk so each
ticker's history looks believable and is reproducible.
"""

import math
import random
from datetime import date, timedelta

# ─── Stock universe ────────────────────────────────────────────────────────

STOCKS = [
    {"ticker": "AAPL",  "name": "Apple Inc.",           "base": 185.40, "volume": 78_000_000},
    {"ticker": "MSFT",  "name": "Microsoft Corp.",      "base": 412.30, "volume": 45_000_000},
    {"ticker": "GOOGL", "name": "Alphabet Inc.",        "base": 175.20, "volume": 30_000_000},
    {"ticker": "AMZN",  "name": "Amazon.com Inc.",      "base": 195.80, "volume": 55_000_000},
    {"ticker": "NVDA",  "name": "NVIDIA Corp.",         "base": 875.60, "volume": 90_000_000},
    {"ticker": "META",  "name": "Meta Platforms Inc.",  "base": 525.10, "volume": 35_000_000},
    {"ticker": "TSLA",  "name": "Tesla Inc.",           "base": 178.50, "volume": 120_000_000},
    {"ticker": "BRK.B", "name": "Berkshire Hathaway",  "base": 395.00, "volume": 5_000_000},
    {"ticker": "JPM",   "name": "JPMorgan Chase & Co.", "base": 210.40, "volume": 18_000_000},
    {"ticker": "V",     "name": "Visa Inc.",            "base": 275.30, "volume": 12_000_000},
]

STOCK_MAP = {s["ticker"]: s for s in STOCKS}


def _price_history(ticker: str, base_price: float, days: int = 126):
    """
    Generate `days` daily OHLCV bars using a seeded geometric random walk.
    Seed is derived from the ticker so values are stable across restarts.
    """
    rng = random.Random(hash(ticker) % (2**32))
    prices = []
    price  = base_price * 0.85          # start ~15 % below current to show growth
    today  = date.today()
    start  = today - timedelta(days=days)

    for i in range(days):
        day = start + timedelta(days=i)
        # Skip weekends
        if day.weekday() >= 5:
            continue

        daily_return = rng.gauss(0.0003, 0.015)   # slight upward drift, ±1.5 % σ
        price *= math.exp(daily_return)

        open_  = round(price * rng.uniform(0.995, 1.005), 2)
        high   = round(price * rng.uniform(1.000, 1.020),  2)
        low    = round(price * rng.uniform(0.980, 1.000),  2)
        close  = round(price, 2)
        volume = int(rng.uniform(0.7, 1.3) * STOCK_MAP[ticker]["volume"])

        prices.append({
            "date":   day.isoformat(),
            "open":   open_,
            "high":   high,
            "low":    low,
            "close":  close,
            "volume": volume,
        })

    return prices


def _daily_change(history):
    if len(history) < 2:
        return 0.0
    prev  = history[-2]["close"]
    curr  = history[-1]["close"]
    return round((curr - prev) / prev * 100, 2)


# ─── Public API ────────────────────────────────────────────────────────────

def get_top10_stocks():
    result = []
    for s in STOCKS:
        hist    = _price_history(s["ticker"], s["base"])
        change  = _daily_change(hist)
        current = hist[-1]["close"] if hist else s["base"]
        mktcap  = round(current * random.Random(s["ticker"]).uniform(5e9, 3e12) / 1e9, 2)

        result.append({
            "ticker":       s["ticker"],
            "name":         s["name"],
            "price":        current,
            "change_pct":   change,
            "volume":       hist[-1]["volume"] if hist else s["volume"],
            "market_cap_b": mktcap,           # in billions
        })

    # Sort by 6-month growth (highest first) to rank Top 10
    result.sort(key=lambda x: x["change_pct"], reverse=True)
    return result


def get_stock_history(ticker: str):
    if ticker not in STOCK_MAP:
        return None
    s    = STOCK_MAP[ticker]
    hist = _price_history(ticker, s["base"])
    return {
        "ticker":  ticker,
        "name":    s["name"],
        "history": hist,
    }
