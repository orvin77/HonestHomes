"""
Enhanced price fairness calculator with market intelligence
"""
from typing import Dict, List
from app.services.price_analysis import calculate_price_fairness
from app.services.market_analysis import calculate_list_to_sold_ratio, calculate_dom_trend, calculate_inventory_pressure
from app.models import Listing, Comparable


def calculate_enhanced_price_fairness(listing: Listing, comparables: List[Comparable], listing_dict: Dict) -> Dict:
    """
    Calculate enhanced price fairness score with market intelligence adjustments
    """
    # Step 1: Base calculation (existing logic)
    base_result = calculate_price_fairness(listing, comparables)
    base_score = base_result.score
    
    # Convert comparables to dict format for market analysis
    comparables_dict = [
        {
            "listPrice": getattr(comp, "listPrice", comp.soldPrice * 1.02),  # Estimate if not available
            "soldPrice": comp.soldPrice,
            "soldDate": comp.soldDate,
            "daysOnMarket": getattr(comp, "daysOnMarket", 30),
            "sqft": comp.sqft
        }
        for comp in comparables
    ]
    
    # Step 2: Market momentum analysis
    market_momentum = calculate_list_to_sold_ratio(comparables_dict)
    dom_trend = calculate_dom_trend(comparables_dict)
    
    # Determine market condition from momentum
    market_condition = "balanced"
    if market_momentum["marketStrength"] in ["BUYER_MARKET", "SLIGHT_BUYER"]:
        market_condition = "cooling"
    elif market_momentum["marketStrength"] in ["SELLER_MARKET", "SLIGHT_SELLER"]:
        market_condition = "hot"
    
    inventory = calculate_inventory_pressure(
        listing_dict.get("zip", "75080"),
        len(comparables),
        market_condition
    )
    
    # Step 3: Calculate adjustments
    adjustments = {
        "marketMomentum": 0,
        "domTrend": 0,
        "inventoryPressure": 0
    }
    
    # Adjust based on market momentum
    if market_momentum["marketStrength"] == "BUYER_MARKET":
        adjustments["marketMomentum"] = +1.0  # Boost score in buyer's market
    elif market_momentum["marketStrength"] == "SLIGHT_BUYER":
        adjustments["marketMomentum"] = +0.5
    elif market_momentum["marketStrength"] == "SELLER_MARKET":
        adjustments["marketMomentum"] = -1.0  # Penalize in hot market
    elif market_momentum["marketStrength"] == "SLIGHT_SELLER":
        adjustments["marketMomentum"] = -0.5
    
    # Adjust based on DOM trend
    if dom_trend["trend"] == "SLOWING" and dom_trend["percentChange"] > 30:
        adjustments["domTrend"] = +0.5  # Market cooling significantly
    elif dom_trend["trend"] == "SLOWING" and dom_trend["percentChange"] > 15:
        adjustments["domTrend"] = +0.25
    elif dom_trend["trend"] == "ACCELERATING" and dom_trend["percentChange"] < -30:
        adjustments["domTrend"] = -0.5  # Market heating up
    elif dom_trend["trend"] == "ACCELERATING" and dom_trend["percentChange"] < -15:
        adjustments["domTrend"] = -0.25
    
    # Adjust based on inventory
    if inventory["pressure"] == "OVERSUPPLY":
        adjustments["inventoryPressure"] = +0.5  # More negotiating power
    elif inventory["pressure"] == "HIGH_DEMAND":
        adjustments["inventoryPressure"] = -0.5  # Less negotiating power
    
    # Step 4: Calculate final score
    total_adjustment = sum(adjustments.values())
    final_score = max(1.0, min(10.0, base_score + total_adjustment))
    
    # Step 5: Generate enhanced explanation
    explanation = f"{base_result.explanation}\n\n"
    explanation += f"Market Context: {market_momentum['interpretation']}. "
    explanation += f"{dom_trend['interpretation']}. "
    explanation += f"{inventory['interpretation']}."
    
    return {
        "score": round(final_score, 1),
        "baseScore": base_score,
        "adjustedScore": round(final_score, 1),
        "adjustments": adjustments,
        "totalAdjustment": round(total_adjustment, 1),
        "listingPricePerSqft": base_result.listingPricePerSqft,
        "avgCompPricePerSqft": base_result.avgCompPricePerSqft,
        "percentAboveAverage": base_result.percentAboveAverage,
        "explanation": explanation,
        "caveat": base_result.caveat,
        "comparables": base_result.comparables,
        "marketIntelligence": {
            "marketMomentum": market_momentum,
            "domTrend": dom_trend,
            "inventoryPressure": inventory
        }
    }

