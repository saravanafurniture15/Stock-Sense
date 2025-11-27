export interface InventoryItem {
  id: string;
  name: string;
  grossWt: number;
  pcs: number;
  category?: string;
  lastUpdated: string;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  INVENTORY = 'INVENTORY',
  LOW_STOCK = 'LOW_STOCK',
  AI_INSIGHTS = 'AI_INSIGHTS'
}

export interface StockThresholds {
  minPcs: number;
  minWt: number;
}

export interface AnalysisResult {
  summary: string;
  recommendations: string[];
  anomalies: string[];
}
