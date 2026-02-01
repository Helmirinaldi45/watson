
import { GoogleGenAI, Type } from "@google/genai";
import { ProductMetric, AIAnalysisResult } from "../types";

export const analyzeSalesData = async (metrics: ProductMetric[], totalRevenue: number): Promise<AIAnalysisResult> => {
  // Initialize the Gemini API client directly with process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Act as a Senior Business & Supply Chain Analyst. Analyze this sales data for "Granite AI Insights":
    Total Overall Revenue: $${totalRevenue.toLocaleString()}
    Product Data: ${JSON.stringify(metrics)}

    Your tasks:
    1. Analytic Summary: A high-level overview of business health and top performance indicators.
    2. Sales Recommendations: Actionable strategies for revenue growth.
    3. Stock Management: Predict which items need reordering based on sales velocity. Provide "predictedDaysUntilOut" (1-30), "urgency" (High/Medium/Low), and "recommendedReorderQty".
    4. Trends & Seasonality: Identify patterns, seasonal surges, or effective promotion timings.
    5. Bundling Insights: Find items that would likely be bought together (bundles) and suggest a price.
    6. Sales Forecast: Predict daily REVENUE and predicted daily COST for the NEXT 7 DAYS. For each day, provide the "date" (YYYY-MM-DD), "predictedRevenue" (number), "predictedCost" (number), and "expectedGrowth" (percentage change from current average).
    7. Category Forecasts: Categorize each product category into one of these statuses: 'Rising Star', 'Steady', 'Declining', 'Volatile'. 
       Provide the "category" name, "projectedGrowth" (percentage), "marketStatus", and a brief "reasoning".
    8. Item Cost Forecasts: For the top 5 most critical items, predict their UNIT COST for next month based on historical data and market trends. Provide "productName", "currentUnitCost", "predictedUnitCost", "confidence" (0-1), "impactLevel" (High/Medium/Low), and "reasoning".
    9. Cost Efficiency Insight: A specific insight about procurement efficiency or potential cost-saving measures.

    Return a JSON object with:
    - analyticSummary (string)
    - recommendations (string array)
    - stockPredictions (array of {productName, predictedDaysUntilOut, urgency, recommendedReorderQty})
    - trendsAndSeasonality (string)
    - bundlingInsights (array of {items, reason, suggestedPrice})
    - salesForecast (array of {date, predictedRevenue, predictedCost, expectedGrowth})
    - categoryForecasts (array of {category, projectedGrowth, marketStatus, reasoning})
    - itemCostForecasts (array of {productName, currentUnitCost, predictedUnitCost, confidence, impactLevel, reasoning})
    - costEfficiencyInsight (string)

    Use professional English.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analyticSummary: { type: Type.STRING },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            stockPredictions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productName: { type: Type.STRING },
                  predictedDaysUntilOut: { type: Type.NUMBER },
                  urgency: { type: Type.STRING },
                  recommendedReorderQty: { type: Type.NUMBER }
                },
                required: ["productName", "predictedDaysUntilOut", "urgency", "recommendedReorderQty"]
              }
            },
            trendsAndSeasonality: { type: Type.STRING },
            bundlingInsights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  items: { type: Type.ARRAY, items: { type: Type.STRING } },
                  reason: { type: Type.STRING },
                  suggestedPrice: { type: Type.NUMBER }
                },
                required: ["items", "reason", "suggestedPrice"]
              }
            },
            salesForecast: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  date: { type: Type.STRING },
                  predictedRevenue: { type: Type.NUMBER },
                  predictedCost: { type: Type.NUMBER },
                  expectedGrowth: { type: Type.NUMBER }
                },
                required: ["date", "predictedRevenue", "predictedCost", "expectedGrowth"]
              }
            },
            categoryForecasts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  projectedGrowth: { type: Type.NUMBER },
                  marketStatus: { type: Type.STRING },
                  reasoning: { type: Type.STRING }
                },
                required: ["category", "projectedGrowth", "marketStatus", "reasoning"]
              }
            },
            itemCostForecasts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productName: { type: Type.STRING },
                  currentUnitCost: { type: Type.NUMBER },
                  predictedUnitCost: { type: Type.NUMBER },
                  confidence: { type: Type.NUMBER },
                  impactLevel: { type: Type.STRING },
                  reasoning: { type: Type.STRING }
                },
                required: ["productName", "currentUnitCost", "predictedUnitCost", "confidence", "impactLevel", "reasoning"]
              }
            },
            costEfficiencyInsight: { type: Type.STRING }
          },
          required: ["analyticSummary", "recommendations", "stockPredictions", "trendsAndSeasonality", "bundlingInsights", "salesForecast", "categoryForecasts", "itemCostForecasts", "costEfficiencyInsight"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    return JSON.parse(text);
  } catch (error) {
    console.error("Granite Analysis Error:", error);
    // Fixed: Added missing 'itemCostForecasts' property to satisfy AIAnalysisResult interface
    return {
      analyticSummary: "Standard analysis unavailable. Please check CSV format.",
      recommendations: ["Ensure data consistency."],
      stockPredictions: [],
      trendsAndSeasonality: "Trend analysis unavailable.",
      bundlingInsights: [],
      salesForecast: [],
      categoryForecasts: [],
      itemCostForecasts: [],
      costEfficiencyInsight: "Procurement data insufficient for deep insight."
    };
  }
};
