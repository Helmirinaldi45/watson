
export interface SaleRecord {
  date: string;
  productName: string;
  category: string;
  quantity: number;
  price: number;
  cost: number;
  total: number;
}

export interface ProductMetric {
  name: string;
  category: string;
  totalQuantity: number;
  totalRevenue: number;
  totalCost: number;
  saleCount: number;
  lastSaleDate?: string;
}

export interface StockPrediction {
  productName: string;
  predictedDaysUntilOut: number;
  urgency: 'Low' | 'Medium' | 'High';
  recommendedReorderQty: number;
}

export interface BundleSuggestion {
  items: string[];
  reason: string;
  suggestedPrice: number;
}

export interface ForecastPoint {
  date: string;
  predictedRevenue: number;
  predictedCost: number;
  expectedGrowth: number;
}

export interface CategoryForecast {
  category: string;
  projectedGrowth: number;
  marketStatus: 'Rising Star' | 'Steady' | 'Declining' | 'Volatile';
  reasoning: string;
}

export interface ItemCostForecast {
  productName: string;
  currentUnitCost: number;
  predictedUnitCost: number;
  confidence: number;
  impactLevel: 'High' | 'Medium' | 'Low';
  reasoning: string;
}

export interface AIAnalysisResult {
  analyticSummary: string;
  recommendations: string[];
  stockPredictions: StockPrediction[];
  trendsAndSeasonality: string;
  bundlingInsights: BundleSuggestion[];
  salesForecast: ForecastPoint[];
  categoryForecasts: CategoryForecast[];
  itemCostForecasts: ItemCostForecast[];
  costEfficiencyInsight: string;
}

export interface BiChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
