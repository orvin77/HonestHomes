"""
Pydantic models for API request/response validation
"""
from pydantic import BaseModel
from typing import List, Dict


class PriceHistoryEntry(BaseModel):
    date: str
    price: float


class Comparable(BaseModel):
    address: str
    soldPrice: float
    soldDate: str
    sqft: int
    pricePerSqft: float
    listPrice: float = 0  # Optional: original asking price
    daysOnMarket: int = 0  # Optional: how long it was listed


class Listing(BaseModel):
    address: str
    currentPrice: float
    originalPrice: float
    daysOnMarket: int
    beds: int
    baths: int
    sqft: int
    priceHistory: List[PriceHistoryEntry]


class MarketMomentum(BaseModel):
    avgRatio: float
    marketStrength: str
    interpretation: str
    sampleSize: int


class DOMTrend(BaseModel):
    recentAvgDOM: float
    olderAvgDOM: float
    percentChange: float
    trend: str
    interpretation: str


class InventoryPressure(BaseModel):
    activeListings: int
    monthsSupply: float
    pressure: str
    interpretation: str


class MarketIntelligence(BaseModel):
    marketMomentum: MarketMomentum
    domTrend: DOMTrend
    inventoryPressure: InventoryPressure


class PriceDropPattern(BaseModel):
    pattern: str
    urgency: str
    interpretation: str
    dropCount: int
    totalReduction: float
    totalPercent: float
    drops: List[dict] = []


class PriceFairness(BaseModel):
    score: float
    baseScore: int = 0
    adjustedScore: float = 0
    adjustments: Dict = {}
    totalAdjustment: float = 0
    listingPricePerSqft: float
    avgCompPricePerSqft: float
    percentAboveAverage: float
    explanation: str
    caveat: str
    comparables: List[Comparable]
    marketIntelligence: MarketIntelligence = None


class SellerMotivation(BaseModel):
    score: int
    daysOnMarket: int
    neighborhoodAvgDOM: int
    priceDropCount: int
    totalReduction: float
    explanation: str
    recommendation: str
    priceDropPattern: PriceDropPattern = None


class AIAnalysis(BaseModel):
    summary: str
    negotiationTip: str
    suggestedOfferRange: str
    questionsForSeller: List[str]
    competitiveAdvantage: str = ""


class AnalysisResponse(BaseModel):
    listing: Listing
    priceFairness: PriceFairness
    sellerMotivation: SellerMotivation
    aiAnalysis: AIAnalysis


class AnalyzeRequest(BaseModel):
    url: str


