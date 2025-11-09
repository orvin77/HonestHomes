"""
Enhanced mock data generator with realistic market scenarios
"""
import random
from datetime import datetime, timedelta
from typing import Dict, List


def generate_mock_listing(scenario: str = "overpriced_motivated") -> Dict:
    """
    Generate realistic mock listing based on scenario
    
    Scenarios:
    - "overpriced_motivated": High DOM, multiple price drops, priced above comps
    - "fair_price_hot_market": At market rate, low DOM, bidding wars
    - "underpriced_new": Below comps, just listed, potential deal
    - "cooling_market": Increasing DOM, homes selling below asking
    - "panic_seller": Large price drops in short time, very high DOM
    """
    base_addresses = {
        "overpriced_motivated": "123 Oak Street, Dallas, TX 75080",
        "fair_price_hot_market": "456 Maple Avenue, Plano, TX 75074",
        "underpriced_new": "789 Elm Drive, Frisco, TX 75034",
        "cooling_market": "321 Pine Road, McKinney, TX 75070",
        "panic_seller": "654 Cedar Lane, Allen, TX 75013"
    }
    
    scenarios_config = {
        "overpriced_motivated": {
            "beds": 3,
            "baths": 2.0,
            "sqft": 1980,
            "yearBuilt": 2015,
            "zip": "75080",
            "basePrice": 425000,
            "overpricing": 0.10,  # 10% above market
            "dom": 87,
            "priceDrops": 2,
            "dropSize": 0.05  # 5% drops
        },
        "fair_price_hot_market": {
            "beds": 4,
            "baths": 2.5,
            "sqft": 2200,
            "yearBuilt": 2018,
            "zip": "75074",
            "basePrice": 380000,
            "overpricing": 0.0,  # At market
            "dom": 12,
            "priceDrops": 0,
            "dropSize": 0
        },
        "underpriced_new": {
            "beds": 3,
            "baths": 2.0,
            "sqft": 1850,
            "yearBuilt": 2016,
            "zip": "75034",
            "basePrice": 350000,
            "overpricing": -0.05,  # 5% below market
            "dom": 5,
            "priceDrops": 0,
            "dropSize": 0
        },
        "cooling_market": {
            "beds": 4,
            "baths": 3.0,
            "sqft": 2500,
            "yearBuilt": 2014,
            "zip": "75070",
            "basePrice": 450000,
            "overpricing": 0.03,  # 3% above
            "dom": 45,
            "priceDrops": 1,
            "dropSize": 0.03
        },
        "panic_seller": {
            "beds": 3,
            "baths": 2.5,
            "sqft": 2100,
            "yearBuilt": 2012,
            "zip": "75013",
            "basePrice": 400000,
            "overpricing": 0.15,  # 15% above
            "dom": 120,
            "priceDrops": 4,
            "dropSize": 0.08  # Large drops
        }
    }
    
    config = scenarios_config.get(scenario, scenarios_config["overpriced_motivated"])
    
    # Calculate prices
    market_price = config["basePrice"]
    original_price = int(market_price * (1 + config["overpricing"]))
    current_price = original_price
    
    # Generate price history
    price_history = []
    base_date = datetime.now() - timedelta(days=config["dom"])
    
    # Initial listing
    price_history.append({
        "date": base_date.strftime("%Y-%m-%d"),
        "price": original_price,
        "event": "Listed"
    })
    
    # Generate price drops
    if config["priceDrops"] > 0:
        days_per_drop = config["dom"] // (config["priceDrops"] + 1)
        for i in range(config["priceDrops"]):
            drop_date = base_date + timedelta(days=days_per_drop * (i + 1))
            price_drop = int(current_price * config["dropSize"])
            current_price -= price_drop
            
            price_history.append({
                "date": drop_date.strftime("%Y-%m-%d"),
                "price": current_price,
                "event": "Price cut"
            })
    
    listing = {
        "url": f"https://www.zillow.com/homedetails/mock-{scenario}/",
        "address": base_addresses.get(scenario, base_addresses["overpriced_motivated"]),
        "currentPrice": current_price,
        "originalPrice": original_price,
        "daysOnMarket": config["dom"],
        "beds": config["beds"],
        "baths": config["baths"],
        "sqft": config["sqft"],
        "yearBuilt": config["yearBuilt"],
        "zip": config["zip"],
        "priceHistory": price_history,
        "description": f"Beautiful {config['beds']}BR/{config['baths']}BA home with updated features..."
    }
    
    return listing


def generate_mock_comparables(listing: Dict, market_condition: str = "cooling") -> List[Dict]:
    """
    Generate realistic comparable sales with market condition context
    
    Market conditions:
    - "cooling": List-to-sold ratios 0.94-0.98 (selling below asking)
    - "hot": Ratios 1.01-1.05 (selling above asking)
    - "balanced": Ratios 0.98-1.01
    """
    # Base price per sqft based on listing
    base_price_per_sqft = listing["currentPrice"] / listing["sqft"]
    
    # Market condition ratios
    ratio_ranges = {
        "cooling": (0.94, 0.98),
        "hot": (1.01, 1.05),
        "balanced": (0.98, 1.01)
    }
    
    ratio_range = ratio_ranges.get(market_condition, ratio_ranges["balanced"])
    
    comparables = []
    street_names = ["Oak St", "Maple Ave", "Elm Dr", "Pine Rd", "Cedar Ln", "Birch Way", "Willow Ct", "Spruce Blvd"]
    
    for i in range(10):
        # Vary sqft by ±15%
        comp_sqft = int(listing["sqft"] * random.uniform(0.85, 1.15))
        
        # Vary price per sqft by ±8%
        comp_price_per_sqft = base_price_per_sqft * random.uniform(0.92, 1.08)
        
        # Calculate list price (what seller asked)
        list_price = int(comp_sqft * comp_price_per_sqft)
        
        # Calculate sold price based on market condition
        list_to_sold_ratio = random.uniform(*ratio_range)
        sold_price = int(list_price * list_to_sold_ratio)
        
        # Generate sold date (within last 6 months)
        sold_days_ago = random.randint(10, 180)
        sold_date = (datetime.now() - timedelta(days=sold_days_ago)).strftime("%Y-%m-%d")
        
        # DOM varies by market condition
        if market_condition == "hot":
            dom = random.randint(5, 25)
        elif market_condition == "cooling":
            dom = random.randint(30, 75)
        else:
            dom = random.randint(15, 45)
        
        # Generate address
        street_num = random.randint(1000, 9999)
        street = random.choice(street_names)
        address = f"{street_num} {street}, {listing['address'].split(',')[1].strip()}, {listing['zip']}"
        
        comparables.append({
            "address": address,
            "listPrice": list_price,
            "soldPrice": sold_price,
            "soldDate": sold_date,
            "beds": listing["beds"] + random.choice([-1, 0, 0, 1]),  # Mostly same, some variation
            "baths": listing["baths"] + random.choice([-0.5, 0, 0, 0.5]),
            "sqft": comp_sqft,
            "daysOnMarket": dom,
            "pricePerSqft": sold_price / comp_sqft,
            "listToSoldRatio": list_to_sold_ratio
        })
    
    return comparables

