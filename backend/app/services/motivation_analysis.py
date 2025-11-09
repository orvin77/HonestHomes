"""
Seller motivation calculation service
"""
from app.models import SellerMotivation, Listing
from typing import List


def calculate_seller_motivation(listing: Listing, neighborhood_avg_dom: int = 30) -> SellerMotivation:
    """
    Calculate seller motivation score (additive algorithm)
    
    Algorithm (additive):
    - DOM factor (40%): 3x+ avg = +4, 2-3x = +3, 1.5-2x = +2, 1-1.5x = +1
    - Price drops (30%): 3+ = +3, 2 = +2, 1 = +1
    - Reduction size (30%): 10%+ = +3, 5-10% = +2, 2-5% = +1
    """
    # Calculate DOM factor score
    if neighborhood_avg_dom == 0:
        neighborhood_avg_dom = 30  # Default
    
    dom_ratio = listing.daysOnMarket / neighborhood_avg_dom if neighborhood_avg_dom > 0 else 0
    
    if dom_ratio >= 3:
        dom_score = 4
    elif dom_ratio >= 2:
        dom_score = 3
    elif dom_ratio >= 1.5:
        dom_score = 2
    elif dom_ratio >= 1:
        dom_score = 1
    else:
        dom_score = 0
    
    # Calculate price drop count
    price_drop_count = 0
    if len(listing.priceHistory) > 1:
        # Count price reductions
        for i in range(1, len(listing.priceHistory)):
            if listing.priceHistory[i].price < listing.priceHistory[i-1].price:
                price_drop_count += 1
    
    # Price drop score
    if price_drop_count >= 3:
        drop_count_score = 3
    elif price_drop_count == 2:
        drop_count_score = 2
    elif price_drop_count == 1:
        drop_count_score = 1
    else:
        drop_count_score = 0
    
    # Calculate total reduction
    total_reduction = listing.originalPrice - listing.currentPrice
    reduction_percent = (total_reduction / listing.originalPrice * 100) if listing.originalPrice > 0 else 0
    
    # Reduction size score
    if reduction_percent >= 10:
        reduction_score = 3
    elif reduction_percent >= 5:
        reduction_score = 2
    elif reduction_percent >= 2:
        reduction_score = 1
    else:
        reduction_score = 0
    
    # Total score (additive, max 10)
    total_score = min(dom_score + drop_count_score + reduction_score, 10)
    
    # Generate explanation
    explanation = f"Listed {listing.daysOnMarket} days (avg: {neighborhood_avg_dom}). "
    if price_drop_count > 0:
        explanation += f"Reduced {price_drop_count} time{'s' if price_drop_count > 1 else ''} from ${listing.originalPrice:,.0f} → ${listing.currentPrice:,.0f} "
        if reduction_percent > 0:
            explanation += f"(-{reduction_percent:.1f}%)"
    else:
        explanation += "No price reductions."
    
    # Recommendation
    if total_score >= 8:
        recommendation = "High seller motivation - strong negotiating position. Consider aggressive offer."
    elif total_score >= 6:
        recommendation = "Moderate seller motivation - room for negotiation."
    elif total_score >= 4:
        recommendation = "Low seller motivation - seller may be patient. Consider fair market offer."
    else:
        recommendation = "Very low seller motivation - seller likely not desperate. Standard offer recommended."
    
    return SellerMotivation(
        score=total_score,
        daysOnMarket=listing.daysOnMarket,
        neighborhoodAvgDOM=neighborhood_avg_dom,
        priceDropCount=price_drop_count,
        totalReduction=total_reduction,
        explanation=explanation,
        recommendation=recommendation
    )

