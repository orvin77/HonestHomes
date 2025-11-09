/**
 * TypeScript interfaces for frontend data structures
 */

export interface PriceHistoryEntry {
  date: string;
  price: number;
}

export interface Comparable {
  address: string;
  soldPrice: number;
  soldDate: string;
  sqft: number;
  pricePerSqft: number;
  listPrice?: number;
  daysOnMarket?: number;
}

export interface Listing {
  address: string;
  currentPrice: number;
  originalPrice: number;
  daysOnMarket: number;
  beds: number;
  baths: number;
  sqft: number;
  priceHistory: PriceHistoryEntry[];
}

export interface MarketMomentum {
  avgRatio: number;
  marketStrength: string;
  interpretation: string;
  sampleSize: number;
}

export interface DOMTrend {
  recentAvgDOM: number;
  olderAvgDOM: number;
  percentChange: number;
  trend: string;
  interpretation: string;
}

export interface InventoryPressure {
  activeListings: number;
  monthsSupply: number;
  pressure: string;
  interpretation: string;
}

export interface MarketIntelligence {
  marketMomentum: MarketMomentum;
  domTrend: DOMTrend;
  inventoryPressure: InventoryPressure;
}

export interface PriceDropPattern {
  pattern: string;
  urgency: string;
  interpretation: string;
  dropCount: number;
  totalReduction: number;
  totalPercent: number;
  drops: any[];
}

export interface PriceFairness {
  score: number;
  baseScore?: number;
  adjustedScore?: number;
  adjustments?: {
    marketMomentum?: number;
    domTrend?: number;
    inventoryPressure?: number;
  };
  totalAdjustment?: number;
  listingPricePerSqft: number;
  avgCompPricePerSqft: number;
  percentAboveAverage: number;
  explanation: string;
  caveat: string;
  comparables: Comparable[];
  marketIntelligence?: MarketIntelligence;
}

export interface SellerMotivation {
  score: number;
  daysOnMarket: number;
  neighborhoodAvgDOM: number;
  priceDropCount: number;
  totalReduction: number;
  explanation: string;
  recommendation: string;
  priceDropPattern?: PriceDropPattern;
}

export interface AIAnalysis {
  summary: string;
  negotiationTip: string;
  suggestedOfferRange: string;
  questionsForSeller: string[];
  competitiveAdvantage?: string;
}

export interface AnalysisResponse {
  listing: Listing;
  priceFairness: PriceFairness;
  sellerMotivation: SellerMotivation;
  aiAnalysis: AIAnalysis;
}


