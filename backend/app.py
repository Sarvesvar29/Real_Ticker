from flask import Flask, jsonify, request
from flask_cors import CORS
from mock_data import get_top10_stocks, get_stock_history
import requests
import os

app = Flask(__name__)
CORS(app)

# ─── Optional: set your HuggingFace token as env variable ──────────────────
HF_TOKEN = os.environ.get("HF_TOKEN", "")          # export HF_TOKEN=hf_xxxx
HF_MODEL  = "mistralai/Mistral-7B-Instruct-v0.1"   # free serverless inference


# ─── Routes ────────────────────────────────────────────────────────────────

@app.route("/api/stocks/top10", methods=["GET"])
def top10():
    """Return the top-10 stocks with today's snapshot."""
    return jsonify(get_top10_stocks())


@app.route("/api/stocks/<ticker>/history", methods=["GET"])
def history(ticker):
    """Return 6 months of daily prices for <ticker>."""
    data = get_stock_history(ticker.upper())
    if data is None:
        return jsonify({"error": f"Ticker '{ticker}' not found"}), 404
    return jsonify(data)


@app.route("/api/stocks/<ticker>/analyze", methods=["POST"])
def analyze(ticker):
    """
    Call HuggingFace Inference API with 6-month price data and return
    an AI-generated investment insight.  Falls back to a rule-based
    summary when HF_TOKEN is not configured.
    """
    history_data = get_stock_history(ticker.upper())
    if history_data is None:
        return jsonify({"error": f"Ticker '{ticker}' not found"}), 404

    prices = [d["close"] for d in history_data["history"]]
    dates  = [d["date"]  for d in history_data["history"]]

    # Build a compact price series string (every 10th point to save tokens)
    sample = list(zip(dates[::10], prices[::10]))
    price_series = ", ".join(f"{d}: ${p:.2f}" for d, p in sample)

    prompt = (
        f"[INST] Analyze the following 6-month daily stock price data for {ticker}.\n"
        f"Price samples: {price_series}\n\n"
        "Provide:\n"
        "1. Trend: Upward / Downward / Sideways\n"
        "2. Risk Level: Low / Medium / High\n"
        "3. Suggested Action: Long-term investment / Short-term watch / Avoid\n"
        "4. Brief reasoning (2-3 sentences).\n"
        "Keep your answer concise and structured. [/INST]"
    )

    if HF_TOKEN:
        try:
            resp = requests.post(
                f"https://api-inference.huggingface.co/models/{HF_MODEL}",
                headers={"Authorization": f"Bearer {HF_TOKEN}"},
                json={"inputs": prompt, "parameters": {"max_new_tokens": 250}},
                timeout=30,
            )
            resp.raise_for_status()
            raw = resp.json()
            # HF returns list of generated_text
            if isinstance(raw, list) and raw:
                ai_text = raw[0].get("generated_text", "")
                # Strip the prompt echo if present
                if "[/INST]" in ai_text:
                    ai_text = ai_text.split("[/INST]", 1)[-1].strip()
            else:
                ai_text = str(raw)
        except Exception as e:
            ai_text = f"HuggingFace API error: {e}. Using rule-based fallback."
            ai_text += "\n\n" + _rule_based_analysis(ticker, prices)
    else:
        # No token – generate a deterministic rule-based insight
        ai_text = _rule_based_analysis(ticker, prices)

    return jsonify({
        "ticker": ticker.upper(),
        "analysis": ai_text,
        "disclaimer": "This is AI-generated analysis and not financial advice.",
    })


# ─── Rule-based fallback ───────────────────────────────────────────────────

def _rule_based_analysis(ticker: str, prices: list) -> str:
    if len(prices) < 2:
        return "Not enough data to analyze."

    start, end = prices[0], prices[-1]
    change_pct  = ((end - start) / start) * 100
    volatility  = max(prices) - min(prices)
    vol_pct     = (volatility / start) * 100

    trend  = "Upward" if change_pct > 2 else ("Downward" if change_pct < -2 else "Sideways")
    risk   = "High" if vol_pct > 20 else ("Medium" if vol_pct > 10 else "Low")

    if trend == "Upward" and risk in ("Low", "Medium"):
        action = "Long-term investment"
        reason = (f"{ticker} shows steady upward momentum (+{change_pct:.1f}%) with "
                  f"{risk.lower()} volatility, making it suitable for patient investors.")
    elif trend == "Downward":
        action = "Avoid"
        reason = (f"{ticker} is in a downtrend ({change_pct:.1f}%) over the period. "
                  "Wait for a confirmed reversal before entering.")
    else:
        action = "Short-term watch"
        reason = (f"{ticker} is moving sideways with {risk.lower()} risk. "
                  "Monitor for a breakout before committing capital.")

    return (
        f"Trend: {trend}\n"
        f"Risk Level: {risk}\n"
        f"Suggested Action: {action}\n"
        f"Reasoning: {reason}"
    )


if __name__ == "__main__":
    app.run(debug=True, port=5000)
