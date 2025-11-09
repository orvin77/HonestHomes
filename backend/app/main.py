"""
FastAPI application with CORS enabled for frontend
"""
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.models import AnalyzeRequest, AnalysisResponse, Listing, PriceHistoryEntry
from app.scrapers.zillow_scraper import scrape_zillow_listing
from app.scrapers.comparables_scraper import scrape_comparables
from app.services.price_analysis import calculate_price_fairness
from app.services.enhanced_price_analysis import calculate_enhanced_price_fairness
from app.services.pattern_analysis import analyze_price_drop_pattern
from app.services.motivation_analysis import calculate_seller_motivation
from app.services.ai_service import generate_ai_analysis
from app.services.mock_data import generate_mock_analysis

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Honest Home API", version="1.0.0")

# CRITICAL: Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "Honest Home API is running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_listing(request: AnalyzeRequest):
    """
    Main endpoint to analyze a Zillow listing
    """
    url = request.url
    
    # Validate Zillow URL
    if not url or "zillow.com" not in url.lower():
        raise HTTPException(
            status_code=400,
            detail="Invalid URL. Please provide a valid Zillow listing URL."
        )
    
    try:
        logger.info(f"Analyzing listing: {url}")
        
        # Use mock data for now (can switch back to scraping later)
        logger.info("Generating mock analysis...")
        analysis = generate_mock_analysis(url)
        
        return analysis
        
        # TODO: Uncomment below when scraping is working reliably
        # # 1. Scrape listing data
        # logger.info("Scraping listing data...")
        # listing_data = await scrape_zillow_listing(url)
        # 
        # # Convert to Listing model
        # price_history = [
        #     PriceHistoryEntry(date=entry["date"], price=entry["price"])
        #     for entry in listing_data.get("priceHistory", [])
        # ]
        # 
        # listing = Listing(
        #     address=listing_data["address"],
        #     currentPrice=listing_data["currentPrice"],
        #     originalPrice=listing_data["originalPrice"],
        #     daysOnMarket=listing_data["daysOnMarket"],
        #     beds=listing_data["beds"],
        #     baths=listing_data["baths"],
        #     sqft=listing_data["sqft"],
        #     priceHistory=price_history
        # )
        # 
        # # 2. Scrape comparables from the same Zillow page
        # logger.info("Scraping comparables...")
        # comparables = await scrape_comparables(
        #     zillow_url=url,
        #     sqft=listing.sqft,
        #     beds=listing.beds,
        #     baths=listing.baths
        # )
        # 
        # # 3. Calculate enhanced price fairness with market intelligence
        # logger.info("Calculating enhanced price fairness...")
        # listing_dict = {
        #     "address": listing.address,
        #     "currentPrice": listing.currentPrice,
        #     "originalPrice": listing.originalPrice,
        #     "daysOnMarket": listing.daysOnMarket,
        #     "beds": listing.beds,
        #     "baths": listing.baths,
        #     "sqft": listing.sqft,
        #     "zip": listing.address.split()[-2] if len(listing.address.split()) > 2 else "75080",
        #     "priceHistory": [{"date": entry.date, "price": entry.price} for entry in listing.priceHistory]
        # }
        # enhanced_price_dict = calculate_enhanced_price_fairness(listing, comparables, listing_dict)
        # # Convert to PriceFairness model (import MarketIntelligence, etc. from models)
        # from app.models import MarketIntelligence, MarketMomentum, DOMTrend, InventoryPressure
        # market_intel = MarketIntelligence(
        #     marketMomentum=MarketMomentum(**enhanced_price_dict["marketIntelligence"]["marketMomentum"]),
        #     domTrend=DOMTrend(**enhanced_price_dict["marketIntelligence"]["domTrend"]),
        #     inventoryPressure=InventoryPressure(**enhanced_price_dict["marketIntelligence"]["inventoryPressure"])
        # )
        # price_fairness = PriceFairness(**enhanced_price_dict, marketIntelligence=market_intel)
        # 
        # # 4. Calculate seller motivation with pattern analysis
        # logger.info("Calculating seller motivation...")
        # seller_motivation_base = calculate_seller_motivation(listing)
        # price_drop_pattern = analyze_price_drop_pattern(listing_dict["priceHistory"])
        # from app.models import PriceDropPattern
        # seller_motivation = SellerMotivation(
        #     **seller_motivation_base.dict(),
        #     priceDropPattern=PriceDropPattern(**price_drop_pattern)
        # )
        # 
        # # 5. Generate AI analysis
        # logger.info("Generating AI analysis...")
        # ai_analysis = await generate_ai_analysis(listing, price_fairness, seller_motivation)
        # 
        # # 6. Return response
        # return AnalysisResponse(
        #     listing=listing,
        #     priceFairness=price_fairness,
        #     sellerMotivation=seller_motivation,
        #     aiAnalysis=ai_analysis
        # )
        
    except Exception as e:
        logger.error(f"Error analyzing listing: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Failed to analyze listing: {str(e)}"
        )

