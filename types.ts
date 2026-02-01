
export interface StockInfo {
  symbol: string;
  name: string;
  price: number;
  peRatio: number;
  industry: string;
  marketCap: string;
  dividendYield: number;
  description?: string;
}

export interface MarketInsight {
  summary: string;
  recommendations: string[];
  risks: string[];
}

export interface SearchResult {
  stocks: StockInfo[];
  insight: MarketInsight;
  sources: { title: string; uri: string }[];
}
