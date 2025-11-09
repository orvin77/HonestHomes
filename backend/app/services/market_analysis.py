"""
Market momentum and trend analysis
"""
from typing import List, Dict
from datetime import datetime, timedelta


def calculate_list_to_sold_ratio(comparables: List[Dict]) -> Dict:
    """
    Calculate average list-to-sold price ratio to determine market strength
    """
    ratios = []
    for comp in comparables:
        if comp.get("listPrice") and comp.get("soldPrice") and comp["listPrice"] > 0:
            ratio = comp["soldPrice"] / comp["listPrice"]
            ratios.append(ratio)
    
    if not ratios:
        return {
            "avgRatio": 1.0,
            "marketStrength": "UNKNOWN",
            "interpretation": "Insufficient data",
            "sampleSize": 0
        }
    
    avg_ratio = sum(ratios) / len(ratios)
    
    # Interpret the ratio
    if avg_ratio < 0.95:
        market_strength = "BUYER_MARKET"
        interpretation = "Homes selling 5%+ below asking - strong buyer negotiating position"
    elif avg_ratio < 0.98:
        market_strength = "SLIGHT_BUYER"
        interpretation = "Homes selling 2-5% below asking - slight buyer advantage"
    elif avg_ratio <= 1.02:
        market_strength = "BALANCED"
        interpretation = "Homes selling near asking price - balanced market"
    elif avg_ratio <= 1.05:
        market_strength = "SLIGHT_SELLER"
        interpretation = "Homes selling 2-5% above asking - slight seller advantage"
    else:
        market_strength = "SELLER_MARKET"
        interpretation = "Bidding wars - homes selling 5%+ above asking - seller's market"
    
    return {
        "avgRatio": round(avg_ratio, 3),
        "marketStrength": market_strength,
        "interpretation": interpretation,
        "sampleSize": len(ratios)
    }


def calculate_dom_trend(comparables: List[Dict]) -> Dict:
    """
    Compare recent vs older sales to detect market velocity changes
    """
    if not comparables:
        return {
            "recentAvgDOM": 0,
            "olderAvgDOM": 0,
            "percentChange": 0,
            "trend": "UNKNOWN",
            "interpretation": "Insufficient data"
        }
    
    # Split comparables by date (last 60 days = recent)
    cutoff_date = datetime.now() - timedelta(days=60)
    
    recent_comps = []
    older_comps = []
    
    for comp in comparables:
        try:
            sold_date = datetime.strptime(comp["soldDate"], "%Y-%m-%d")
            if sold_date > cutoff_date:
                recent_comps.append(comp)
            else:
                older_comps.append(comp)
        except:
            continue
    
    if not recent_comps or not older_comps:
        # Not enough data to compare, use overall average
        avg_dom = sum(c.get("daysOnMarket", 30) for c in comparables) / len(comparables)
        return {
            "recentAvgDOM": round(avg_dom, 1),
            "olderAvgDOM": round(avg_dom, 1),
            "percentChange": 0,
            "trend": "STABLE",
            "interpretation": "Insufficient historical data for trend analysis"
        }
    
    recent_avg_dom = sum(c.get("daysOnMarket", 30) for c in recent_comps) / len(recent_comps)
    older_avg_dom = sum(c.get("daysOnMarket", 30) for c in older_comps) / len(older_comps)
    
    if older_avg_dom == 0:
        percent_change = 0
    else:
        percent_change = ((recent_avg_dom - older_avg_dom) / older_avg_dom) * 100
    
    # Interpret trend
    if percent_change > 20:
        trend = "SLOWING"
        interpretation = f"Market cooling - homes sitting {abs(percent_change):.1f}% longer than 2+ months ago"
    elif percent_change < -20:
        trend = "ACCELERATING"
        interpretation = f"Market heating up - homes selling {abs(percent_change):.1f}% faster than 2+ months ago"
    else:
        trend = "STABLE"
        interpretation = "Market velocity stable - no significant change in time to sell"
    
    return {
        "recentAvgDOM": round(recent_avg_dom, 1),
        "olderAvgDOM": round(older_avg_dom, 1),
        "percentChange": round(percent_change, 1),
        "trend": trend,
        "interpretation": interpretation
    }


def calculate_inventory_pressure(zip_code: str, sold_count: int, market_condition: str = "balanced") -> Dict:
    """
    Estimate inventory pressure based on market condition
    In production, this would scrape active listings
    """
    # Simulate inventory levels based on market condition
    inventory_scenarios = {
        "hot": 12,      # 2-3 months supply (seller's market)
        "balanced": 30,  # 6 months supply (balanced)
        "cooling": 50   # 10+ months supply (buyer's market)
    }
    
    # Determine market condition from sold_count if not provided
    if market_condition not in inventory_scenarios:
        if sold_count > 8:  # High sales volume
            market_condition = "hot"
        elif sold_count < 4:  # Low sales volume
            market_condition = "cooling"
        else:
            market_condition = "balanced"
    
    # Base active listings on scenario
    base_listings = inventory_scenarios[market_condition]
    active_listings = base_listings + random.randint(-5, 5)
    
    # Calculate months of supply
    # sold_count represents sales in ~60 days (2 months)
    monthly_sales = sold_count / 2 if sold_count > 0 else 1
    months_supply = active_listings / monthly_sales if monthly_sales > 0 else 12
    
    # Interpret inventory pressure
    if months_supply < 3:
        pressure = "HIGH_DEMAND"
        interpretation = f"Low inventory ({months_supply:.1f} months supply) - seller's market, limited negotiating power"
    elif months_supply < 6:
        pressure = "BALANCED"
        interpretation = f"Normal inventory ({months_supply:.1f} months supply) - balanced market conditions"
    else:
        pressure = "OVERSUPPLY"
        interpretation = f"High inventory ({months_supply:.1f} months supply) - buyer's market, strong negotiating position"
    
    return {
        "activeListings": active_listings,
        "monthsSupply": round(months_supply, 1),
        "pressure": pressure,
        "interpretation": interpretation
    }


# Add random import for inventory calculation
import random

