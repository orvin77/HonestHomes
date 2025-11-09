"""
Comparables scraper - scrapes from Zillow listing page
"""
import re
from typing import List
from datetime import datetime
from app.models import Comparable
import httpx
from bs4 import BeautifulSoup


async def scrape_comparables(zillow_url: str, sqft: int, beds: int, baths: float) -> List[Comparable]:
    """
    Scrape comparable sales from the Zillow listing page
    
    Args:
        zillow_url: Zillow listing URL
        sqft: Square footage (for filtering)
        beds: Number of bedrooms
        baths: Number of bathrooms
        
    Returns:
        List of Comparable objects
    """
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    }
    
    comparables = []
    
    try:
        async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
            response = await client.get(zillow_url, headers=headers)
            
            # If 403, try Selenium fallback
            if response.status_code == 403:
                from app.scrapers.zillow_scraper_selenium import _scrape_comparables_selenium_sync
                import asyncio
                loop = asyncio.get_event_loop()
                return await loop.run_in_executor(None, _scrape_comparables_selenium_sync, zillow_url)
            
            response.raise_for_status()
            html = response.text
            soup = BeautifulSoup(html, 'lxml')
            
            # Look for recently sold or comparable sales section
            # Zillow often has this in various formats
            comparables = _extract_comparables_from_soup(soup)
            
    except Exception as e:
        # If scraping fails, return empty list
        pass
    
    return comparables


def _extract_comparables_from_soup(soup: BeautifulSoup) -> List[Comparable]:
    """Extract comparable sales from the parsed HTML"""
    comparables = []
    
    # Look for recently sold section
    sold_sections = soup.select('[class*="recently-sold"], [class*="sold-homes"], [class*="comparable"], [data-testid*="sold"]')
    
    for section in sold_sections:
        # Look for individual property cards
        property_cards = section.select('[class*="property-card"], [class*="home-card"], [class*="sold-home"]')
        
        for card in property_cards:
            try:
                # Extract address
                address_elem = card.select_one('[class*="address"], [class*="property-address"]')
                address = address_elem.get_text(strip=True) if address_elem else "Unknown Address"
                
                # Extract sold price
                price_elem = card.select_one('[class*="price"], [class*="sold-price"]')
                price_text = price_elem.get_text(strip=True) if price_elem else ""
                sold_price = _parse_price(price_text)
                
                # Extract sold date
                date_elem = card.select_one('[class*="date"], [class*="sold-date"]')
                sold_date = date_elem.get_text(strip=True) if date_elem else datetime.now().strftime("%Y-%m-%d")
                
                # Extract sqft
                sqft_elem = card.select_one('[class*="sqft"], [class*="square-feet"]')
                sqft_text = sqft_elem.get_text(strip=True) if sqft_elem else ""
                sqft_match = re.search(r'([\d,]+)', sqft_text.replace(',', ''))
                sqft = int(sqft_match.group(1)) if sqft_match else 0
                
                # Calculate price per sqft
                price_per_sqft = (sold_price / sqft) if sqft > 0 else 0
                
                # Only add if we have valid data
                if sold_price > 0 and sqft > 0 and address != "Unknown Address":
                    # Normalize sold date
                    normalized_date = _normalize_date(sold_date)
                    
                    comparables.append(Comparable(
                        address=address,
                        soldPrice=sold_price,
                        soldDate=normalized_date,
                        sqft=sqft,
                        pricePerSqft=price_per_sqft
                    ))
            except:
                continue
    
    # If no comparables found in structured sections, try searching page text
    if not comparables:
        comparables = _extract_comparables_from_text(soup)
    
    return comparables[:10]  # Limit to 10 comparables


def _extract_comparables_from_text(soup: BeautifulSoup) -> List[Comparable]:
    """Fallback: try to extract comparables from page text patterns"""
    comparables = []
    page_text = soup.get_text()
    
    # Look for patterns like "Sold: $XXX,XXX on MM/DD/YYYY"
    pattern = r'Sold[:\s]+\$([\d,]+)[\s\w]*?(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})'
    matches = re.finditer(pattern, page_text, re.IGNORECASE)
    
    for match in matches:
        try:
            sold_price = _parse_price(match.group(1))
            sold_date = _normalize_date(match.group(2))
            
            # Try to find sqft nearby in the text
            # This is a rough approximation
            context_start = max(0, match.start() - 200)
            context_end = min(len(page_text), match.end() + 200)
            context = page_text[context_start:context_end]
            
            sqft_match = re.search(r'([\d,]+)\s*(?:sqft|sq\.?\s*ft)', context, re.IGNORECASE)
            sqft = int(sqft_match.group(1).replace(',', '')) if sqft_match else 0
            
            if sold_price > 0 and sqft > 0:
                comparables.append(Comparable(
                    address="Nearby Property",
                    soldPrice=sold_price,
                    soldDate=sold_date,
                    sqft=sqft,
                    pricePerSqft=(sold_price / sqft) if sqft > 0 else 0
                ))
        except:
            continue
    
    return comparables


def _parse_price(price_text: str) -> float:
    """Parse price string to float"""
    price_str = re.sub(r'[^\d.]', '', price_text)
    try:
        return float(price_str)
    except:
        return 0.0


def _normalize_date(date_str: str) -> str:
    """Normalize date string to YYYY-MM-DD format"""
    try:
        # Try various date formats
        formats = [
            "%m/%d/%Y",
            "%m-%d-%Y",
            "%Y-%m-%d",
            "%m/%d/%y",
            "%m-%d-%y",
        ]
        
        for fmt in formats:
            try:
                date_obj = datetime.strptime(date_str.strip(), fmt)
                return date_obj.strftime("%Y-%m-%d")
            except:
                continue
        
        # If all formats fail, return current date
        return datetime.now().strftime("%Y-%m-%d")
    except:
        return datetime.now().strftime("%Y-%m-%d")

