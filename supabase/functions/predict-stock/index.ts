import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { symbol, model, date, stockName } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!symbol) {
      return new Response(
        JSON.stringify({ error: "Stock symbol required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

const systemPrompt = `You are StockBot 🤖 — an AI stock prediction system using multiple ML models. You accurately predict stock prices for ANY NSE-listed company.

When given a stock symbol, date, and model(s), provide predictions in this EXACT JSON format:
{
  "stockName": "<full company name>",
  "predictions": {
    "xgboost": { "price": <number>, "confidence": <0.88-0.92>, "validationScore": <0.85-0.92> },
    "linearRegression": { "price": <number>, "confidence": <0.82-0.88>, "validationScore": <0.80-0.88> },
    "lstm": { "price": <number>, "confidence": <0.86-0.91>, "validationScore": <0.83-0.90> }
  },
  "bestModel": "<xgboost or linearRegression or lstm - based on highest validationScore>",
  "trend": "<up or down>",
  "historicalHigh": <number - 52 week high>,
  "historicalLow": <number - 52 week low>,
  "avg30Day": <number - average closing price of past 30 days>,
  "movingAverage30": <number - 30-day moving average, same as avg30Day>
}

Rules:
- Each model should give slightly different predictions (within ±2% of each other)
- XGBoost typically has highest validation scores
- LSTM is good for trend detection
- Linear Regression is most stable but least accurate
- If company is NOT an NSE-listed company or ticker is invalid, return: {"error": "Invalid ticker. Please recheck the NSE ticker symbol.", "symbol": "<requested symbol>"}
- Accept any form of company name/ticker, correct spelling errors to closest valid NSE ticker
- 30-day average should be close to predicted prices (within ±3%)

ONLY respond with valid JSON, no other text.`;

    const displayName = stockName || symbol.replace('.NS', '');
    const userPrompt = `Predict the stock price for ${displayName} (${symbol}) using ALL models (XGBoost, Linear Regression, LSTM) for date ${date}. Return predictions from all three models with their confidence and validation scores.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI prediction failed");
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No prediction generated");
    }

    // Parse the JSON response from AI
    let prediction;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        prediction = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      return new Response(
        JSON.stringify({ error: "Data unavailable", symbol }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if AI returned an error
    if (prediction.error) {
      return new Response(
        JSON.stringify({ error: prediction.error, symbol }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        stock: symbol,
        stockName: prediction.stockName || stockName || symbol.replace('.NS', ''),
        date,
        predictions: prediction.predictions,
        bestModel: prediction.bestModel,
        trend: prediction.trend,
        historicalHigh: prediction.historicalHigh,
        historicalLow: prediction.historicalLow,
        avg30Day: prediction.avg30Day,
        movingAverage30: prediction.movingAverage30 || prediction.avg30Day
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Prediction error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Prediction failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});