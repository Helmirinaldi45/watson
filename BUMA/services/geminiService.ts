
import { GoogleGenAI, Type } from "@google/genai";
import { ProductMetric, AIAnalysisResult } from "../types";
import {IamAuthenticator} from "ibm-cloud-sdk-core"
import {WatsonXAI, TextChatParams, TimeSeriesForecastParams} from "@ibm-cloud/watsonx-ai"

// Initialize the Gemini API client directly with process.env.API_KEY
const ai = WatsonXAI.newInstance({
    authenticator: new IamAuthenticator({
        apikey: "NPLk7LEz8yUpb27CPBJ3kZOE5vQO9R-VzgStF9Ba8Yit",
    }),
    version: '2024-05-31',
    serviceUrl: 'https://us-south.ml.cloud.ibm.com'
})
export const analyzeSalesData = async (metrics: ProductMetric[], totalRevenue: number, historicalDays: number): Promise<AIAnalysisResult> => {
  const totalCost = metrics.reduce((sum, m) => sum + m.totalCost, 0);
  
  const prompt = `
    Act as a Senior Business & Supply Chain Analyst. Analyze this sales and cost data:
    Total Overall Revenue: $${totalRevenue.toLocaleString()}
    Total Overall Cost: $${totalCost.toLocaleString()}
    Overall Margin: ${totalRevenue > 0 ? (((totalRevenue - totalCost) / totalRevenue) * 100).toFixed(2) : 0}%
    Number of unique items: ${metrics.length}
    Detailed Metrics: ${JSON.stringify(metrics)}

    Your tasks:
    1. "Analytic Summary": summarizing business health.
    2. "Sales Recommendations": strategies for growth.
    3. "Stock Management": reordering needs.
    4. "Trends & Seasonality": identify patterns.
    5. "Bundling Insights": item combinations.
    6. "Sales Forecast": Predict daily REVENUE and predicted daily COST for the NEXT 7 DAYS.
    7. "Category Forecasts": Categorize status and projected growth.
    8. "Item Cost Forecasts": For the top 5 most critical items, predict their UNIT COST for next month based on historical data and market trends. Provide "productName", "currentUnitCost", "predictedUnitCost", "confidence" (0-1), "impactLevel" (High/Medium/Low), and "reasoning".
    9. "Cost Efficiency Insight": A specific insight about procurement efficiency.

    Return a JSON object with: 
    "analyticSummary", "recommendations", "stockPredictions", "trendsAndSeasonality", "bundlingInsights", "salesForecast", "categoryForecasts", "itemCostForecasts", "costEfficiencyInsight".
    Each "salesForecast" point must include "date", "predictedRevenue", "predictedCost", and "expectedGrowth".
    Use professional English.
  `;

  try {
      const inputs: TextChatParams = {
          maxTokens: 1000,
          maxCompletionTokens: 1000,
          projectId:"5320d8bf-2f01-48fb-9f77-2eb140b1b02f",
          messages: [
              {
                  role: 'user',
                  content: 'Hi! My name Granite!',
              },
              {
                  role: 'assistant',
                  content: 'Hi Granite! How may I assist you?',
              },
              {
                  role: 'user',
                  content: prompt,
              },
          ], modelId: "openai/gpt-oss-120b"
      }
      let response = ""
      ai.generateText({input: prompt, modelId: "openai/gpt-oss-120b", parameters: inputs}).then((data) => {
          response += data.result.results[0].generated_text
      })
    const text = response;
    if (!text) throw new Error("Empty response");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      analyticSummary: "Forecast and analysis currently in fallback mode.",
      recommendations: ["Check CSV connectivity."],
      stockPredictions: [],
      trendsAndSeasonality: "No patterns detected in current batch.",
      bundlingInsights: [],
      salesForecast: [],
      categoryForecasts: [],
      itemCostForecasts: [],
      costEfficiencyInsight: "Procurement data insufficient for deep insight."
    };
  }
};

export const askBiAssistant = async (question: string, metrics: ProductMetric[], totalRevenue: number): Promise<string> => {
  const prompt = `
    Act as a World-Class Business Intelligence Consultant.
    You have access to the following dataset:
    - Total Revenue: $${totalRevenue.toLocaleString()}
    - Summary of Products: ${JSON.stringify(metrics.slice(0, 20))}
    
    The user is asking: "${question}"
    
    Provide a concise, data-driven response about performance or projected costs. 
    Use specific numbers from the dataset where possible.
    Keep it under 200 words.
  `;

  try {
      const inputs: TextChatParams = {
          maxTokens: 1000,
          maxCompletionTokens: 1000,
          projectId:"5320d8bf-2f01-48fb-9f77-2eb140b1b02f",
          messages: [
              {
                  role: 'user',
                  content: 'Hi! My name is Granite!',
              },
              {
                  role: 'assistant',
                  content: 'Hi Granite! How may I assist you?',
              },
              {
                  role: 'user',
                  content: prompt,
              },
          ], modelId: "openai/gpt-oss-120b"
      }
     let outputs = ""
      ai.generateText({input: prompt, modelId: "openai/gpt-oss-120b", parameters: inputs}).then((data) => {
          outputs += data.result.results[0].generated_text
    })
    return outputs || "I'm sorry, I couldn't generate an insight at this moment.";
  } catch (error) {
    console.error("BI Assistant Error:", error);
  }
};
