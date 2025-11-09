"""
Price fairness calculation service
"""
from typing import List, Dict
from app.models import PriceFairness, Comparable, Listing


def calculate_price_fairness(listing: Listing, comparables: List[Comparable]) -> PriceFairness:
    """
    Calculate price fairness score based on comparables
    
    Algorithm:
    - 10 = at/below avg
    - 8 = 0-5% above
    - 6 = 5-10% above
    - 4 = 10-15% above
    - 2 = 15-20% above
    - 1 = 20%+ above
    """
    if not comparables or listing.sqft == 0:
        # No comparables or invalid sqft
        return PriceFairness(
            score=5,
            listingPricePerSqft=listing.currentPrice / listing.sqft if listing.sqft > 0 else 0,
            avgCompPricePerSqft=0,
            percentAboveAverage=0,
            explanation="Unable to calculate price fairness - no comparable sales found.",
            caveat="",
            comparables=[]
        )
    
    # Calculate price per sqft for listing
    listing_price_sqft = listing.currentPrice / listing.sqft
    
    # Calculate average price per sqft from comparables
    avg_comp_sqft = sum(c.pricePerSqft for c in comparables) / len(comparables)
    
    # Calculate percentage difference
    percent_diff = ((listing_price_sqft - avg_comp_sqft) / avg_comp_sqft) * 100 if avg_comp_sqft > 0 else 0
    
    # Calculate score based on algorithm
    if percent_diff <= 0:
        score = 10
    elif percent_diff <= 5:
        score = 8
    elif percent_diff <= 10:
        score = 6
    elif percent_diff <= 15:
        score = 4
    elif percent_diff <= 20:
        score = 2
    else:
        score = 1
    
    # Generate explanation
    explanation = f"Priced at ${listing_price_sqft:.2f}/sqft, {abs(percent_diff):.1f}% "
    if percent_diff > 0:
        explanation += f"above neighborhood avg of ${avg_comp_sqft:.2f}/sqft"
    else:
        explanation += f"below neighborhood avg of ${avg_comp_sqft:.2f}/sqft"
    
    # Caveat about renovations
    caveat = "Note: Price may reflect recent renovations or unique features not captured in comparables."
    
    return PriceFairness(
        score=score,
        listingPricePerSqft=listing_price_sqft,
        avgCompPricePerSqft=avg_comp_sqft,
        percentAboveAverage=percent_diff,
        explanation=explanation,
        caveat=caveat,
        comparables=comparables
    )

