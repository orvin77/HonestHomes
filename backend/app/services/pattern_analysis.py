"""
Price history pattern analysis and seller behavior detection
"""
from typing import List, Dict
from datetime import datetime


def analyze_price_drop_pattern(price_history: List[Dict]) -> Dict:
    """
    Detect seller behavior patterns from price history
    """
    if len(price_history) < 2:
        return {
            "pattern": "NEW_LISTING",
            "urgency": "LOW",
            "interpretation": "Just listed, no price changes yet",
            "dropCount": 0,
            "totalReduction": 0,
            "totalPercent": 0,
            "drops": []
        }
    
    drops = []
    for i in range(1, len(price_history)):
        prev = price_history[i-1]
        curr = price_history[i]
        
        try:
            days_between = (datetime.strptime(curr["date"], "%Y-%m-%d") - 
                           datetime.strptime(prev["date"], "%Y-%m-%d")).days
            price_drop = prev["price"] - curr["price"]
            
            if price_drop > 0:  # Only count actual drops
                percent_drop = (price_drop / prev["price"]) * 100
                
                drops.append({
                    "amount": price_drop,
                    "percent": round(percent_drop, 1),
                    "daysSince": days_between
                })
        except:
            continue
    
    if not drops:
        return {
            "pattern": "NO_CHANGES",
            "urgency": "LOW",
            "interpretation": "No price reductions - seller holding firm",
            "dropCount": 0,
            "totalReduction": 0,
            "totalPercent": 0,
            "drops": []
        }
    
    # Pattern detection
    has_large_quick_drop = any(d["percent"] > 5 and d["daysSince"] < 21 for d in drops)
    has_multiple_drops = len(drops) >= 3
    has_small_drops = all(d["percent"] < 3 for d in drops)
    
    if has_large_quick_drop:
        pattern = "PANIC"
        urgency = "HIGH"
        interpretation = "Large price drops in short timeframe - seller is desperate and motivated"
    elif has_multiple_drops:
        pattern = "HIGHLY_MOTIVATED"
        urgency = "HIGH"
        interpretation = "Multiple price reductions - seller wants to sell quickly"
    elif has_small_drops:
        pattern = "STRATEGIC"
        urgency = "MEDIUM"
        interpretation = "Small, measured adjustments - seller testing market response"
    else:
        pattern = "NORMAL"
        urgency = "MEDIUM"
        interpretation = "Standard price adjustment - normal market behavior"
    
    total_reduction = sum(d["amount"] for d in drops)
    original_price = price_history[0]["price"]
    total_percent = (total_reduction / original_price * 100) if original_price > 0 else 0
    
    return {
        "pattern": pattern,
        "urgency": urgency,
        "interpretation": interpretation,
        "dropCount": len(drops),
        "totalReduction": total_reduction,
        "totalPercent": round(total_percent, 1),
        "drops": drops
    }


def detect_original_overpricing(listing: Dict, avg_comp_price: float) -> Dict:
    """
    Analyze if seller started with unrealistic pricing expectations
    """
    if not listing.get("priceHistory") or len(listing["priceHistory"]) == 0:
        return {
            "assessment": "UNKNOWN",
            "overpricingPercent": 0,
            "interpretation": "No price history available"
        }
    
    original_price = listing["priceHistory"][0]["price"]
    
    if avg_comp_price == 0:
        return {
            "assessment": "UNKNOWN",
            "overpricingPercent": 0,
            "interpretation": "No comparable data available"
        }
    
    overpricing_percent = ((original_price - avg_comp_price) / avg_comp_price) * 100
    
    if overpricing_percent > 15:
        assessment = "SIGNIFICANTLY_OVERPRICED"
        interpretation = f"Originally listed {overpricing_percent:.1f}% above market - unrealistic expectations, likely motivated to adjust"
    elif overpricing_percent > 8:
        assessment = "MODERATELY_OVERPRICED"
        interpretation = f"Originally listed {overpricing_percent:.1f}% above market - testing waters, may be flexible"
    elif overpricing_percent > 3:
        assessment = "SLIGHTLY_HIGH"
        interpretation = "Originally priced at high end of market range - reasonable but optimistic"
    elif overpricing_percent > -3:
        assessment = "REALISTIC"
        interpretation = "Originally priced in line with market - seller has realistic expectations"
    else:
        assessment = "UNDERPRICED"
        interpretation = f"Originally listed {abs(overpricing_percent):.1f}% below market - potential quick sale or motivated seller"
    
    return {
        "assessment": assessment,
        "overpricingPercent": round(overpricing_percent, 1),
        "interpretation": interpretation
    }

