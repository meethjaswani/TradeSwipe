export type AssetType = 'stock' | 'coin';

export type RiskLevel = 'High' | 'Extreme';

export type Momentum = 'Bearish' | 'Neutral' | 'Bullish' | 'Mixed' | 'Neutral-Bullish';

export interface NewsItem {
  source: string;
  headline: string;
  publishedAt: string;
}

export interface Asset {
  id: string;
  type: AssetType;
  name: string;
  ticker: string;
  price: number;
  change24h: number;
  sparkline7d: number[];
  sentiment: number; // 0-100
  risk: RiskLevel;
  aiSummary: string;
  aiAnalysis: string; // AI analysis shown before View Details
  aiInsight: string;
  news: NewsItem[]; // News from LongBridge News
  socialQuotes: string[];
  stats: {
    marketCap: string;
    volume24h: string;
    volatility7d: number;
    shortInterest?: string; // stocks only
  };
  technicals: {
    rsi: number;
    momentum: Momentum;
  };
  related: string[];
  lastUpdated: string;
  imageUrl?: string;
}

export type SwipeAction = 'like' | 'nope' | 'superlike';

