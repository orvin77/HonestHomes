"""
Zillow listing scraper using httpx and BeautifulSoup
Works reliably on Windows without asyncio subprocess issues
"""
import re
import asyncio
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import httpx
from bs4 import BeautifulSoup


async def scrape_zillow_listing(url: str) -> Dict:
    """
    Scrape Zillow listing data using httpx and BeautifulSoup
    
    Args:
        url: Zillow listing URL
        
    Returns:
        Dictionary with listing data
    """
    # More realistic browser headers to avoid bot detection
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
        "Sec-Fetch-User": "?1",
        "Cache-Control": "max-age=0",
        "DNT": "1",
        "Referer": "https://www.google.com/",
    }
    
    # Create a client with cookies support
    async with httpx.AsyncClient(
        timeout=30.0,
        follow_redirects=True,
        headers=headers,
        cookies={}  # Start with empty cookies
    ) as client:
        try:
            # First, try to visit the main Zillow page to get cookies
            try:
                await client.get("https://www.zillow.com/", timeout=10.0)
            except:
                pass  # Continue even if this fails
            
            # Now try the actual listing page
            response = await client.get(url, headers=headers)
            
            # If we get 403, fall back to Selenium
            if response.status_code == 403:
                # Import and use Selenium scraper as fallback
                from app.scrapers.zillow_scraper_selenium import scrape_zillow_listing_selenium
                return await scrape_zillow_listing_selenium(url)
            
            response.raise_for_status()
            html = response.text
            soup = BeautifulSoup(html, 'lxml')
            
            # Extract address (pass URL for fallback)
            address = _extract_address(soup, url)
            
            # Extract price
            current_price = _extract_price(soup)
            
            # Extract property details
            beds = _extract_detail(soup, "bed", "Bedrooms")
            baths = _extract_detail(soup, "bath", "Bathrooms")
            sqft = _extract_sqft(soup)  # Use specialized function for sqft
            
            # Extract days on market
            dom = _extract_days_on_market(soup)
            
            # Extract price history
            price_history = _extract_price_history(soup, current_price)
            original_price = price_history[0]["price"] if price_history and price_history[0]["price"] > 0 else current_price
            
            # Calculate days on market from price history if not found
            if dom == 0 and price_history and len(price_history) > 0:
                try:
                    first_date = datetime.strptime(price_history[0]["date"], "%Y-%m-%d")
                    dom = (datetime.now() - first_date).days
                except:
                    pass
            
            return {
                "address": address.strip(),
                "currentPrice": current_price,
                "originalPrice": original_price,
                "daysOnMarket": max(dom, 0),
                "beds": beds,
                "baths": baths,
                "sqft": sqft,
                "priceHistory": price_history
            }
            
        except Exception as e:
            raise Exception(f"Scraping failed for {url}: {str(e)}")


def _extract_address_from_url(url: str) -> str:
    """Extract and format address from Zillow URL to match the link format"""
    try:
        import re
        # Zillow URLs have format: /homedetails/ADDRESS-STATE-ZIP/zpid/
        # Example: /homedetails/1708-Hendrick-Dr-Plano-TX-75074/53074238_zpid/
        # Example: /homedetails/1508-Judy-Dr-Plano-TX-75074/26595046_zpid/
        match = re.search(r'/homedetails/([^/]+)/', url)
        if match:
            address_part = match.group(1)
            # Split by hyphens
            parts = address_part.split('-')
            
            if len(parts) >= 5:
                # Format: [number] [street] [type] [city] [state] [zip]
                # Example: 1708 Hendrick Dr Plano TX 75074
                
                # Find zip code (usually last part, all digits)
                zip_code = parts[-1] if parts[-1].isdigit() and len(parts[-1]) == 5 else None
                # State is usually 2 letters, second to last
                state = parts[-2] if len(parts) >= 2 and len(parts[-2]) == 2 else None
                
                # Everything before state is street address and city
                if zip_code and state:
                    # Remove zip and state
                    remaining = parts[:-2]
                    if len(remaining) >= 3:
                        # First part is street number
                        street_num = remaining[0]
                        # Last part is city
                        city = remaining[-1]
                        # Everything in between is street name (may include street type like Dr, St, Ave)
                        street_parts = remaining[1:-1]
                        street = ' '.join(street_parts)
                        
                        # Format: "1708 Hendrick Dr, Plano, TX 75074"
                        formatted = f"{street_num} {street}, {city}, {state} {zip_code}"
                        return formatted
                    elif len(remaining) >= 2:
                        # Simpler case: number, street, city
                        street_num = remaining[0]
                        street = ' '.join(remaining[1:])
                        formatted = f"{street_num} {street}, {state} {zip_code}"
                        return formatted
                
                # Fallback: try to find state and zip in different positions
                # Look for 5-digit zip and 2-letter state anywhere
                zip_idx = None
                state_idx = None
                for i, part in enumerate(parts):
                    if part.isdigit() and len(part) == 5:
                        zip_idx = i
                    elif len(part) == 2 and part.isalpha():
                        state_idx = i
                
                if zip_idx and state_idx and zip_idx > state_idx:
                    zip_code = parts[zip_idx]
                    state = parts[state_idx]
                    # Everything before state is street and city
                    remaining = parts[:state_idx]
                    if len(remaining) >= 2:
                        street_num = remaining[0]
                        city = remaining[-1] if len(remaining) > 1 else ""
                        street = ' '.join(remaining[1:-1]) if len(remaining) > 2 else ' '.join(remaining[1:])
                        if city:
                            formatted = f"{street_num} {street}, {city}, {state} {zip_code}".strip(', ')
                        else:
                            formatted = f"{street_num} {street}, {state} {zip_code}".strip(', ')
                        return formatted
                
                # Final fallback: just replace hyphens with spaces and title case
                formatted = address_part.replace('-', ' ').title()
                return formatted
            elif len(parts) >= 3:
                # Simpler format, just replace hyphens
                formatted = address_part.replace('-', ' ').title()
                return formatted
    except Exception as e:
        pass
    
    return None


def _extract_address(soup: BeautifulSoup, url: str = "") -> str:
    """Extract address from the page, prioritizing URL parsing to match Zillow link"""
    # Priority 1: Extract from URL first (to match what user sees in link)
    if url:
        url_address = _extract_address_from_url(url)
        if url_address:
            return url_address
    
    # Priority 2: Try multiple selectors for address from page
    selectors = [
        'h1[data-testid="property-address"]',
        'h1[data-testid="property-details"]',
        'h1.ds-address-container',
        'h1[class*="address"]',
        'h1',
        '[data-testid="address"]',
        '.ds-address-container',
    ]
    
    for selector in selectors:
        try:
            elem = soup.select_one(selector)
            if elem and elem.get_text(strip=True):
                address = elem.get_text(strip=True)
                if address and address != "Unknown Address":
                    return address
        except:
            continue
    
    # Priority 3: look for address in page title or meta tags
    title = soup.find('title')
    if title:
        title_text = title.get_text()
        # Extract address from title if it contains one
        address = title_text.split('|')[0].strip() if '|' in title_text else title_text.strip()
        if address and "zillow" not in address.lower():
            return address
    
    # Final fallback: Try URL again
    if url:
        url_address = _extract_address_from_url(url)
        if url_address:
            return url_address
    
    return "Unknown Address"


def _extract_price(soup: BeautifulSoup) -> float:
    """Extract price from the page"""
    # Try multiple selectors for price
    selectors = [
        '[data-testid="price"]',
        '.ds-price',
        '[class*="price"]',
        'span[class*="Price"]',
        '.ds-price-value',
    ]
    
    for selector in selectors:
        try:
            elem = soup.select_one(selector)
            if elem:
                price_text = elem.get_text(strip=True)
                price = _parse_price(price_text)
                if price > 0:
                    return price
        except:
            continue
    
    # Fallback: search for price pattern in text
    page_text = soup.get_text()
    price_match = re.search(r'\$([\d,]+)', page_text)
    if price_match:
        return _parse_price(price_match.group(0))
    
    return 0.0


def _extract_detail(soup: BeautifulSoup, keyword: str, label: str) -> int:
    """Extract a numeric detail from the page with better precision"""
    # Strategy 1: Look for specific data-testid selectors first (most reliable)
    testid_selectors = [
        f'[data-testid="bed-bath-item"]',
        f'[data-testid="property-details"]',
        f'[data-testid="bed-bath"]',
    ]
    
    for selector in testid_selectors:
        try:
            container = soup.select_one(selector)
            if container:
                # Look for the specific keyword within this container
                text = container.get_text()
                # Match pattern like "3 bed" or "3 Bedrooms" but not "75074" (zip codes)
                pattern = rf'\b(\d{{1,2}})\s*(?:{keyword}|{label})\b'
                match = re.search(pattern, text, re.IGNORECASE)
                if match:
                    value = int(match.group(1))
                    # Sanity check: beds/baths should be reasonable (1-20)
                    if 1 <= value <= 20:
                        return value
        except:
            continue
    
    # Strategy 2: Look for property details section
    detail_containers = soup.select('[class*="property-detail"], [class*="ds-bed-bath"], [class*="bed-bath"]')
    for container in detail_containers:
        text = container.get_text()
        # More specific pattern to avoid matching zip codes or other numbers
        pattern = rf'\b(\d{{1,2}})\s*(?:{keyword}|{label})\b'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            value = int(match.group(1))
            if 1 <= value <= 20:
                return value
    
    # Strategy 3: Search page text but with word boundaries to avoid false matches
    page_text = soup.get_text()
    pattern = rf'\b(\d{{1,2}})\s*(?:{keyword}|{label})\b'
    match = re.search(pattern, page_text, re.IGNORECASE)
    if match:
        value = int(match.group(1))
        if 1 <= value <= 20:
            return value
    
    return 0


def _extract_sqft(soup: BeautifulSoup) -> int:
    """Extract square footage with proper handling of commas"""
    # Strategy 1: Look for specific sqft selectors
    selectors = [
        '[data-testid="property-details"]',
        '[class*="sqft"]',
        '[class*="square-feet"]',
    ]
    
    for selector in selectors:
        try:
            elem = soup.select_one(selector)
            if elem:
                text = elem.get_text()
                # Match patterns like "1,106 sqft" or "1106 sqft"
                pattern = r'([\d,]+)\s*(?:sqft|sq\.?\s*ft|square\s*feet)'
                match = re.search(pattern, text, re.IGNORECASE)
                if match:
                    # Remove commas and convert
                    sqft_str = match.group(1).replace(',', '')
                    value = int(sqft_str)
                    # Sanity check: sqft should be reasonable (100-50,000)
                    if 100 <= value <= 50000:
                        return value
        except:
            continue
    
    # Strategy 2: Search for sqft pattern in page text
    page_text = soup.get_text()
    pattern = r'([\d,]+)\s*(?:sqft|sq\.?\s*ft|square\s*feet)'
    match = re.search(pattern, page_text, re.IGNORECASE)
    if match:
        sqft_str = match.group(1).replace(',', '')
        value = int(sqft_str)
        if 100 <= value <= 50000:
            return value
    
    return 0


def _extract_days_on_market(soup: BeautifulSoup) -> int:
    """Extract days on market"""
    page_text = soup.get_text()
    
    # Look for "Days on Zillow" or similar patterns
    patterns = [
        r'Days on Zillow[:\s]+(\d+)',
        r'(\d+)\s*days?\s*on\s*market',
        r'DOM[:\s]+(\d+)',
    ]
    
    for pattern in patterns:
        match = re.search(pattern, page_text, re.IGNORECASE)
        if match:
            return int(match.group(1))
    
    return 0


def _extract_price_history(soup: BeautifulSoup, current_price: float) -> List[Dict[str, any]]:
    """Extract price history from the page"""
    price_history = []
    
    try:
        # Look for price history section
        history_section = soup.select_one('[data-testid="price-history"]')
        if not history_section:
            # Try other selectors
            history_section = soup.select_one('.price-history, [class*="price-history"]')
        
        if history_section:
            entries = history_section.select('tr, .price-history-item, [class*="history-item"]')
            for entry in entries:
                text = entry.get_text()
                # Try to extract date and price
                date_match = re.search(r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})', text)
                price_match = re.search(r'\$([\d,]+)', text)
                
                if date_match and price_match:
                    date_str = date_match.group(1)
                    price = _parse_price(price_match.group(0))
                    
                    # Convert date to YYYY-MM-DD format
                    try:
                        if '/' in date_str:
                            parts = date_str.split('/')
                            if len(parts) == 3:
                                month, day, year = parts
                                if len(year) == 2:
                                    year = f"20{year}"
                                date_obj = datetime.strptime(f"{year}-{month.zfill(2)}-{day.zfill(2)}", "%Y-%m-%d")
                                price_history.append({
                                    "date": date_obj.strftime("%Y-%m-%d"),
                                    "price": price
                                })
                    except:
                        pass
    except:
        pass
    
    # If no history found, return current date with current price
    if not price_history:
        price_history.append({
            "date": datetime.now().strftime("%Y-%m-%d"),
            "price": current_price if current_price > 0 else 0
        })
    
    return price_history


def _parse_price(price_text: str) -> float:
    """Parse price string to float"""
    # Remove $ and commas, extract numbers
    price_str = re.sub(r'[^\d.]', '', price_text)
    try:
        return float(price_str)
    except:
        return 0.0
