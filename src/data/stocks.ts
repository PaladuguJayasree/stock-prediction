export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  change: number;
  changePercent: number;
}

export const STOCKS: Stock[] = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries", sector: "Energy", currentPrice: 2456.75, change: 23.45, changePercent: 0.96 },
  { symbol: "TCS.NS", name: "Tata Consultancy Services", sector: "Technology", currentPrice: 3845.50, change: 45.20, changePercent: 1.19 },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank", sector: "Banking", currentPrice: 1678.90, change: 15.60, changePercent: 0.94 },
  { symbol: "ICICIBANK.NS", name: "ICICI Bank", sector: "Banking", currentPrice: 1089.45, change: -8.90, changePercent: -0.81 },
  { symbol: "BHARTIARTL.NS", name: "Bharti Airtel", sector: "Telecom", currentPrice: 1234.50, change: -15.70, changePercent: -1.26 },
  { symbol: "SBIN.NS", name: "State Bank of India", sector: "Banking", currentPrice: 634.20, change: 12.80, changePercent: 2.06 },
  { symbol: "INFY.NS", name: "Infosys", sector: "Technology", currentPrice: 1567.80, change: -12.30, changePercent: -0.78 },
  { symbol: "LICI.NS", name: "Life Insurance Corporation", sector: "Insurance", currentPrice: 892.30, change: 8.50, changePercent: 0.96 },
  { symbol: "HINDUNILVR.NS", name: "Hindustan Unilever", sector: "FMCG", currentPrice: 2567.80, change: 8.90, changePercent: 0.35 },
  { symbol: "ITC.NS", name: "ITC Limited", sector: "FMCG", currentPrice: 456.70, change: 3.20, changePercent: 0.71 },
  { symbol: "LT.NS", name: "Larsen & Toubro", sector: "Infrastructure", currentPrice: 3456.90, change: -28.40, changePercent: -0.81 },
  { symbol: "HCLTECH.NS", name: "HCL Technologies", sector: "Technology", currentPrice: 1345.60, change: 12.30, changePercent: 0.92 },
  { symbol: "BAJFINANCE.NS", name: "Bajaj Finance", sector: "Financial Services", currentPrice: 6789.30, change: 89.50, changePercent: 1.34 },
  { symbol: "SUNPHARMA.NS", name: "Sun Pharmaceutical", sector: "Pharma", currentPrice: 1456.70, change: -23.40, changePercent: -1.58 },
  { symbol: "M&M.NS", name: "Mahindra & Mahindra", sector: "Automobile", currentPrice: 2890.40, change: 34.20, changePercent: 1.20 },
  { symbol: "MARUTI.NS", name: "Maruti Suzuki", sector: "Automobile", currentPrice: 10567.80, change: 156.40, changePercent: 1.50 },
  { symbol: "KOTAKBANK.NS", name: "Kotak Mahindra Bank", sector: "Banking", currentPrice: 1789.30, change: 22.10, changePercent: 1.25 },
  { symbol: "AXISBANK.NS", name: "Axis Bank", sector: "Banking", currentPrice: 1123.45, change: 18.90, changePercent: 1.71 },
  { symbol: "ULTRACEMCO.NS", name: "UltraTech Cement", sector: "Cement", currentPrice: 11234.50, change: 123.40, changePercent: 1.11 },
  { symbol: "TATAMOTORS.NS", name: "Tata Motors", sector: "Automobile", currentPrice: 876.50, change: 15.30, changePercent: 1.78 },
  { symbol: "ONGC.NS", name: "Oil & Natural Gas Corp", sector: "Energy", currentPrice: 256.70, change: -3.20, changePercent: -1.23 },
  { symbol: "NTPC.NS", name: "NTPC Limited", sector: "Utilities", currentPrice: 345.60, change: -5.70, changePercent: -1.62 },
  { symbol: "TITAN.NS", name: "Titan Company", sector: "Consumer Durables", currentPrice: 3234.50, change: 67.80, changePercent: 2.14 },
  { symbol: "ADANIENT.NS", name: "Adani Enterprises", sector: "Conglomerate", currentPrice: 2456.80, change: -45.60, changePercent: -1.82 },
  { symbol: "COALINDIA.NS", name: "Coal India", sector: "Mining", currentPrice: 423.50, change: 8.90, changePercent: 2.15 },
];

export const PREDICTION_MODELS = [
  { id: "linear_regression", name: "Linear Regression", description: "Simple linear model for trend prediction" },
  { id: "random_forest", name: "Random Forest", description: "Ensemble method with multiple decision trees" },
  { id: "xgboost", name: "XGBoost", description: "Gradient boosting for high accuracy predictions" },
];

export interface PredictionResult {
  stock: Stock;
  model: string;
  date: string;
  predictedPrice: number;
  confidence: number;
  historicalHigh: number;
  historicalLow: number;
  trend: 'up' | 'down' | 'neutral';
}

export interface HistoricalData {
  date: string;
  price: number;
  ma50?: number;
  ma100?: number;
  ma200?: number;
  predicted?: number;
}

// Generate mock historical data
export const generateHistoricalData = (basePrice: number, days: number = 365): HistoricalData[] => {
  const data: HistoricalData[] = [];
  let price = basePrice * 0.8;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Random walk with slight upward trend
    const change = (Math.random() - 0.48) * (basePrice * 0.03);
    price = Math.max(price + change, basePrice * 0.5);
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: Math.round(price * 100) / 100,
    });
  }
  
  // Calculate moving averages
  for (let i = 0; i < data.length; i++) {
    if (i >= 49) {
      data[i].ma50 = Math.round(data.slice(i - 49, i + 1).reduce((sum, d) => sum + d.price, 0) / 50 * 100) / 100;
    }
    if (i >= 99) {
      data[i].ma100 = Math.round(data.slice(i - 99, i + 1).reduce((sum, d) => sum + d.price, 0) / 100 * 100) / 100;
    }
    if (i >= 199) {
      data[i].ma200 = Math.round(data.slice(i - 199, i + 1).reduce((sum, d) => sum + d.price, 0) / 200 * 100) / 100;
    }
  }
  
  return data;
};

// Generate mock forecast data
export const generateForecastData = (basePrice: number, days: number = 30): HistoricalData[] => {
  const data: HistoricalData[] = [];
  let price = basePrice;
  
  for (let i = 1; i <= days; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    
    const change = (Math.random() - 0.45) * (basePrice * 0.02);
    price = Math.max(price + change, basePrice * 0.8);
    
    data.push({
      date: date.toISOString().split('T')[0],
      price: 0,
      predicted: Math.round(price * 100) / 100,
    });
  }
  
  return data;
};

// Deterministic prediction function - ensures same inputs produce same outputs
export const getPrediction = (stock: Stock, model: string, date: string): PredictionResult => {
  // Create a deterministic seed from stock symbol, model, and date
  const seed = `${stock.symbol}-${model}-${date}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  // Generate deterministic variance based on hash
  const pseudoRandom = Math.abs(Math.sin(hash)) * 10000;
  const normalizedRandom = (pseudoRandom % 1000) / 1000; // 0-1 range
  
  const baseVariance = model === 'xgboost' ? 0.02 : model === 'random_forest' ? 0.03 : 0.04;
  const variance = (normalizedRandom - 0.5) * stock.currentPrice * baseVariance;
  const predictedPrice = Math.round((stock.currentPrice + variance) * 100) / 100;
  
  const confidence = model === 'xgboost' ? 0.92 : model === 'random_forest' ? 0.87 : 0.78;
  const confidenceVariance = ((normalizedRandom * 0.05) - 0.025);
  
  return {
    stock,
    model,
    date,
    predictedPrice,
    confidence: confidence + confidenceVariance,
    historicalHigh: Math.round(stock.currentPrice * 1.3 * 100) / 100,
    historicalLow: Math.round(stock.currentPrice * 0.7 * 100) / 100,
    trend: predictedPrice > stock.currentPrice ? 'up' : predictedPrice < stock.currentPrice ? 'down' : 'neutral',
  };
};

// Model comparison data
export const generateModelComparison = (stock: Stock) => {
  const data = [];
  const basePrice = stock.currentPrice;
  
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const actual = basePrice + (Math.random() - 0.5) * basePrice * 0.1;
    const lr = actual + (Math.random() - 0.5) * basePrice * 0.08;
    const rf = actual + (Math.random() - 0.5) * basePrice * 0.05;
    const xgb = actual + (Math.random() - 0.5) * basePrice * 0.03;
    
    data.push({
      date: date.toISOString().split('T')[0],
      actual: Math.round(actual * 100) / 100,
      linearRegression: Math.round(lr * 100) / 100,
      randomForest: Math.round(rf * 100) / 100,
      xgboost: Math.round(xgb * 100) / 100,
    });
  }
  
  return data;
};
