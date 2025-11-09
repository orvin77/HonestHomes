"""
Claude AI service for generating analysis
"""
import os
import json
import asyncio
from typing import Dict
from app.config import CLAUDE_API_KEY, CLAUDE_MODEL
from app.models import Listing, PriceFairness, SellerMotivation, AIAnalysis


async def generate_ai_analysis(
    listing: Listing,
    price_fairness: PriceFairness,
    seller_motivation: SellerMotivation
) -> AIAnalysis:
    """
    Generate AI analysis using Claude API
    """
    if not CLAUDE_API_KEY:
        # Return default analysis if no API key
        return AIAnalysis(
            summary="AI analysis unavailable - Claude API key not configured.",
            negotiationTip="Review price fairness and seller motivation scores above.",
            suggestedOfferRange=f"${listing.currentPrice * 0.95:,.0f} - ${listing.currentPrice * 0.98:,.0f}",
            questionsForSeller=[
                "Why are you selling?",
                "Have you received any offers?",
                "What is your timeline for closing?"
            ]
        )
    
    try:
        import anthropic
        
        client = anthropic.Anthropic(api_key=CLAUDE_API_KEY)
        
        # Build market intelligence summary
        market_intel = price_fairness.marketIntelligence
        price_pattern = seller_motivation.priceDropPattern
        
        market_intel_text = ""
        if market_intel:
            market_intel_text = f"""
MARKET INTELLIGENCE:
- Market Strength: {market_intel.marketMomentum.interpretation} (List-to-sold ratio: {market_intel.marketMomentum.avgRatio})
- DOM Trend: {market_intel.domTrend.interpretation} ({market_intel.domTrend.percentChange:+.1f}% change)
- Inventory Pressure: {market_intel.inventoryPressure.interpretation} ({market_intel.inventoryPressure.monthsSupply} months supply)
"""
        
        price_pattern_text = ""
        if price_pattern:
            price_pattern_text = f"""
- Price Drop Pattern: {price_pattern.interpretation} (Urgency: {price_pattern.urgency})
- Total Reduction: {price_pattern.totalPercent:.1f}% over {price_pattern.dropCount} reduction(s)
"""
        
        prompt = f"""You are an expert real estate analyst. Analyze this property listing with advanced market intelligence:

LISTING DETAILS:
- Address: {listing.address}
- Current Price: ${listing.currentPrice:,.0f}
- Original Price: ${listing.originalPrice:,.0f}
- Days on Market: {listing.daysOnMarket}
- Specs: {listing.beds}BR/{listing.baths}BA, {listing.sqft:,} sqft

PRICE FAIRNESS ANALYSIS:
- Base Score: {price_fairness.baseScore}/10
- Adjusted Score: {price_fairness.adjustedScore}/10 (adjusted by {price_fairness.totalAdjustment:+.1f} for market conditions)
- Listing: ${price_fairness.listingPricePerSqft:.0f}/sqft
- Market Avg: ${price_fairness.avgCompPricePerSqft:.0f}/sqft
- Difference: {price_fairness.percentAboveAverage:.1f}% above average
- Adjustments: Market momentum {price_fairness.adjustments.get('marketMomentum', 0):+.1f}, DOM trend {price_fairness.adjustments.get('domTrend', 0):+.1f}, Inventory {price_fairness.adjustments.get('inventoryPressure', 0):+.1f}
{market_intel_text}
SELLER MOTIVATION:
- Score: {seller_motivation.score}/10
- {seller_motivation.explanation}
{price_pattern_text}
- Recommendation: {seller_motivation.recommendation}

Provide a comprehensive analysis in JSON format with these exact fields:
{{
  "summary": "3-4 paragraph analysis incorporating market intelligence, price positioning, and seller psychology. Explain how current market conditions affect negotiating power.",
  "negotiationTip": "Specific tactical advice using the market data and seller behavior patterns",
  "suggestedOfferRange": "$XXX,000 - $XXX,000",
  "questionsForSeller": ["question 1", "question 2", "question 3"],
  "competitiveAdvantage": "One simple sentence in plain language explaining why this analysis is better than Zestimate for home buyers. Focus on what buyers care about: negotiation power, real market conditions, and seller behavior - not technical terms."
}}

Be specific, data-driven, and actionable. Reference the exact numbers in your analysis.
Return ONLY valid JSON, no markdown formatting or code blocks."""

        # Use sync client and run in executor for async compatibility
        loop = asyncio.get_event_loop()
        
        def call_claude():
            message = client.messages.create(
                model=CLAUDE_MODEL,
                max_tokens=1000,
                messages=[{"role": "user", "content": prompt}]
            )
            return message.content[0].text.strip()
        
        response_text = await loop.run_in_executor(None, call_claude)
        
        # Remove markdown code blocks if present
        if response_text.startswith("```"):
            response_text = response_text.split("```")[1]
            if response_text.startswith("json"):
                response_text = response_text[4:]
            response_text = response_text.strip()
        
        # Parse JSON
        ai_data = json.loads(response_text)
        
        return AIAnalysis(
            summary=ai_data.get("summary", ""),
            negotiationTip=ai_data.get("negotiationTip", ""),
            suggestedOfferRange=ai_data.get("suggestedOfferRange", ""),
            questionsForSeller=ai_data.get("questionsForSeller", []),
            competitiveAdvantage=ai_data.get("competitiveAdvantage", "Unlike Zestimate which only looks at basic property features, our analysis considers real market conditions, seller behavior, and current inventory to give you actual negotiation power.")
        )
        
    except Exception as e:
        # Fallback if API call fails
        return AIAnalysis(
            summary=f"AI analysis generation failed: {str(e)}. Review the scores above for insights.",
            negotiationTip="Consider the price fairness and seller motivation scores when making an offer.",
            suggestedOfferRange=f"${listing.currentPrice * 0.95:,.0f} - ${listing.currentPrice * 0.98:,.0f}",
            questionsForSeller=[
                "Why are you selling?",
                "Have you received any offers?",
                "What is your timeline for closing?"
            ]
        )

