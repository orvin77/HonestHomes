"""
Mock data service for development and testing
Returns realistic sample data with market intelligence
"""
from datetime import datetime, timedelta
from app.models import (
    Listing, PriceHistoryEntry, Comparable, PriceFairness, SellerMotivation, 
    AIAnalysis, AnalysisResponse, MarketMomentum, DOMTrend, InventoryPressure,
    MarketIntelligence, PriceDropPattern
)
from app.mock_data.generator import generate_mock_listing, generate_mock_comparables
from app.services.pattern_analysis import analyze_price_drop_pattern
from app.services.enhanced_price_analysis import calculate_enhanced_price_fairness
from app.services.motivation_analysis import calculate_seller_motivation
import random


def generate_mock_analysis(url: str, scenario: str = None) -> AnalysisResponse:
    """
    Generate realistic mock analysis data with market intelligence
    
    Scenarios: overpriced_motivated, fair_price_hot_market, underpriced_new, 
               cooling_market, panic_seller
    """
    # Extract address from URL first
    from app.scrapers.zillow_scraper import _extract_address_from_url
    url_address = _extract_address_from_url(url)
    
    # Determine scenario from URL or use provided/default
    if not scenario:
        if "panic" in url.lower() or "desperate" in url.lower():
            scenario = "panic_seller"
        elif "hot" in url.lower() or "bidding" in url.lower():
            scenario = "fair_price_hot_market"
        elif "deal" in url.lower() or "under" in url.lower():
            scenario = "underpriced_new"
        elif "cool" in url.lower():
            scenario = "cooling_market"
        else:
            scenario = "overpriced_motivated"
    
    # Generate listing using enhanced generator
    listing_dict = generate_mock_listing(scenario)
    
    # Override address with URL address if available
    if url_address:
        listing_dict["address"] = url_address
    
    # Determine market condition for comparables
    market_condition = "cooling" if scenario in ["overpriced_motivated", "cooling_market", "panic_seller"] else "balanced"
    if scenario == "fair_price_hot_market":
        market_condition = "hot"
    
    # Generate comparables with market context
    comparables_dict = generate_mock_comparables(listing_dict, market_condition)
    
    # Convert price history to PriceHistoryEntry objects
    price_history_entries = [
        PriceHistoryEntry(date=entry["date"], price=entry["price"])
        for entry in listing_dict["priceHistory"]
    ]
    
    listing = Listing(
        address=listing_dict["address"],
        currentPrice=listing_dict["currentPrice"],
        originalPrice=listing_dict["originalPrice"],
        daysOnMarket=listing_dict["daysOnMarket"],
        beds=listing_dict["beds"],
        baths=listing_dict["baths"],
        sqft=listing_dict["sqft"],
        priceHistory=price_history_entries
    )
    
    # Convert comparables dict to Comparable objects
    comparables = [
        Comparable(
            address=comp["address"] if isinstance(comp, dict) else comp.address,
            soldPrice=comp["soldPrice"] if isinstance(comp, dict) else comp.soldPrice,
            soldDate=comp["soldDate"] if isinstance(comp, dict) else comp.soldDate,
            sqft=comp["sqft"] if isinstance(comp, dict) else comp.sqft,
            pricePerSqft=comp["pricePerSqft"] if isinstance(comp, dict) else comp.pricePerSqft,
            listPrice=comp.get("listPrice", comp["soldPrice"] * 1.02) if isinstance(comp, dict) else getattr(comp, "listPrice", comp.soldPrice * 1.02),
            daysOnMarket=comp.get("daysOnMarket", 30) if isinstance(comp, dict) else getattr(comp, "daysOnMarket", 30)
        )
        for comp in comparables_dict
    ]
    
    # Calculate enhanced price fairness with market intelligence
    enhanced_price = calculate_enhanced_price_fairness(listing, comparables, listing_dict)
    
    # Build market intelligence objects
    market_intelligence = MarketIntelligence(
        marketMomentum=MarketMomentum(**enhanced_price["marketIntelligence"]["marketMomentum"]),
        domTrend=DOMTrend(**enhanced_price["marketIntelligence"]["domTrend"]),
        inventoryPressure=InventoryPressure(**enhanced_price["marketIntelligence"]["inventoryPressure"])
    )
    
    price_fairness = PriceFairness(
        score=enhanced_price["score"],
        baseScore=int(enhanced_price["baseScore"]),
        adjustedScore=enhanced_price["adjustedScore"],
        adjustments=enhanced_price["adjustments"],
        totalAdjustment=enhanced_price["totalAdjustment"],
        listingPricePerSqft=enhanced_price["listingPricePerSqft"],
        avgCompPricePerSqft=enhanced_price["avgCompPricePerSqft"],
        percentAboveAverage=enhanced_price["percentAboveAverage"],
        explanation=enhanced_price["explanation"],
        caveat=enhanced_price["caveat"],
        comparables=comparables,
        marketIntelligence=market_intelligence
    )
    
    # Calculate seller motivation with pattern analysis
    seller_motivation_base = calculate_seller_motivation(listing)
    
    # Analyze price drop pattern
    price_drop_pattern = analyze_price_drop_pattern(listing_dict["priceHistory"])
    price_drop_pattern_obj = PriceDropPattern(**price_drop_pattern)
    
    seller_motivation = SellerMotivation(
        score=seller_motivation_base.score,
        daysOnMarket=seller_motivation_base.daysOnMarket,
        neighborhoodAvgDOM=seller_motivation_base.neighborhoodAvgDOM,
        priceDropCount=seller_motivation_base.priceDropCount,
        totalReduction=seller_motivation_base.totalReduction,
        explanation=seller_motivation_base.explanation,
        recommendation=seller_motivation_base.recommendation,
        priceDropPattern=price_drop_pattern_obj
    )
    
    # Generate AI analysis with enhanced market intelligence
    ai_analysis = generate_mock_ai_analysis(listing, price_fairness, seller_motivation, listing_dict)
    
    return AnalysisResponse(
        listing=listing,
        priceFairness=price_fairness,
        sellerMotivation=seller_motivation,
        aiAnalysis=ai_analysis
    )


def generate_mock_ai_analysis(listing: Listing, price_fairness: PriceFairness, seller_motivation: SellerMotivation, listing_dict: dict) -> AIAnalysis:
    """Generate realistic AI analysis with market intelligence"""
    
    # Determine overall assessment
    if price_fairness.adjustedScore >= 8 and seller_motivation.score >= 7:
        assessment = "excellent"
        offer_multiplier = 0.92
    elif price_fairness.adjustedScore >= 6 and seller_motivation.score >= 5:
        assessment = "good"
        offer_multiplier = 0.95
    elif price_fairness.adjustedScore >= 4 or seller_motivation.score >= 4:
        assessment = "moderate"
        offer_multiplier = 0.97
    else:
        assessment = "fair"
        offer_multiplier = 0.98
    
    low_offer = int(listing.currentPrice * offer_multiplier)
    high_offer = int(listing.currentPrice * (offer_multiplier + 0.02))
    
    # Enhanced summary with market intelligence
    market_intel = price_fairness.marketIntelligence
    price_pattern = seller_motivation.priceDropPattern
    
    summary = f"""This {listing.beds}-bedroom, {listing.baths}-bathroom home at {listing.address} presents a {assessment} opportunity for negotiation.

PRICE POSITIONING: The property is priced at ${price_fairness.listingPricePerSqft:.2f} per square foot, which is {abs(price_fairness.percentAboveAverage):.1f}% {'above' if price_fairness.percentAboveAverage > 0 else 'below'} the neighborhood average of ${price_fairness.avgCompPricePerSqft:.2f}/sqft. The base price fairness score is {price_fairness.baseScore}/10, but after accounting for market conditions, the adjusted score is {price_fairness.adjustedScore}/10.

MARKET INTELLIGENCE: {market_intel.marketMomentum.interpretation}. {market_intel.domTrend.interpretation}. {market_intel.inventoryPressure.interpretation}. These market factors {'strengthen' if price_fairness.totalAdjustment > 0 else 'weaken' if price_fairness.totalAdjustment < 0 else 'maintain'} your negotiating position by {abs(price_fairness.totalAdjustment):.1f} points.

SELLER BEHAVIOR: The seller motivation score is {seller_motivation.score}/10. {price_pattern.interpretation if price_pattern else 'No clear pattern detected in price history'}. The property has been on the market for {listing.daysOnMarket} days, {'which is significantly above average' if listing.daysOnMarket > 60 else 'which is above average' if listing.daysOnMarket > 30 else 'which is relatively short'}. {f'There have been {seller_motivation.priceDropCount} price reduction(s), totaling ${seller_motivation.totalReduction:,.0f} ({price_pattern.totalPercent if price_pattern else 0:.1f}%).' if seller_motivation.priceDropCount > 0 else 'No price reductions have been made yet.'}

COMPETITIVE ADVANTAGE: Unlike Zillow's Zestimate which only considers property characteristics, this analysis factors in real-time market momentum ({market_intel.marketMomentum.marketStrength}), seller desperation signals (urgency: {price_pattern.urgency if price_pattern else 'MEDIUM'}), and current inventory pressure ({market_intel.inventoryPressure.pressure}) to provide actionable negotiation intelligence."""

    negotiation_tips = [
        f"Highlight that the property has been on the market for {listing.daysOnMarket} days, which is {'significantly above' if listing.daysOnMarket > 60 else 'above'} the neighborhood average.",
        f"Reference the comparable sales showing an average of ${price_fairness.avgCompPricePerSqft:.2f}/sqft to justify your offer.",
        f"Point out the {seller_motivation.priceDropCount} price reduction(s) as evidence the initial asking price was too high." if seller_motivation.priceDropCount > 0 else "Note that the property is priced above comparable sales in the area.",
        f"Use the market intelligence: {market_intel.marketMomentum.interpretation.lower()} to strengthen your negotiating position.",
        "Request a home inspection contingency to identify any issues that could justify a lower offer.",
        "Consider offering a quick close (30 days) in exchange for a lower price."
    ]
    
    negotiation_tip = random.choice(negotiation_tips)
    
    questions = [
        "Why are you selling?",
        "Have you received any offers?",
        "What is your timeline for closing?",
        "Are there any issues with the property we should know about?",
        "Would you consider a lower offer with a faster closing?"
    ]
    
    competitive_advantage = f"Unlike Zestimate which only looks at basic property features, our analysis considers real market conditions (homes selling above/below asking price), seller behavior (price drops and how long listed), and current inventory levels to give you actual negotiation power, not just a number."
    
    return AIAnalysis(
        summary=summary,
        negotiationTip=negotiation_tip,
        suggestedOfferRange=f"${low_offer:,} - ${high_offer:,}",
        questionsForSeller=questions[:3],
        competitiveAdvantage=competitive_advantage
    )
