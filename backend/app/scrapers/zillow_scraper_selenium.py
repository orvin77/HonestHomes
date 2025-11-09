"""
Zillow listing scraper using Selenium (fallback when httpx fails)
Works reliably on Windows
"""
import re
import asyncio
from typing import Dict, List
from datetime import datetime
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from bs4 import BeautifulSoup


def _scrape_zillow_listing_selenium_sync(url: str) -> Dict:
    """
    Scrape Zillow listing data using Selenium (sync version)
    This function is run in a thread pool executor
    
    Args:
        url: Zillow listing URL
        
    Returns:
        Dictionary with listing data
    """
    chrome_options = Options()
    chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    chrome_options.add_argument("--disable-blink-features=AutomationControlled")
    chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
    chrome_options.add_experimental_option('useAutomationExtension', False)
    chrome_options.add_argument("user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
    
    driver = None
    try:
        # Try to use ChromeDriver
        # Selenium 4+ automatically manages ChromeDriver
        try:
            driver = webdriver.Chrome(options=chrome_options)
        except Exception as e:
            # If ChromeDriver is not found, provide helpful error
            raise Exception(
                f"ChromeDriver not found. Please install it:\n"
                f"1. Install Chrome browser if not already installed\n"
                f"2. Run: pip install webdriver-manager\n"
                f"3. Or download ChromeDriver from https://chromedriver.chromium.org/\n"
                f"Original error: {str(e)}"
            )
        
        driver.get(url)
        
        # Wait for page to load
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.TAG_NAME, "body"))
        )
        
        # Get page source and parse with BeautifulSoup
        html = driver.page_source
        soup = BeautifulSoup(html, 'lxml')
        
        # Import extraction functions from main scraper
        from app.scrapers.zillow_scraper import (
            _extract_address, _extract_price, _extract_detail, 
            _extract_sqft, _extract_days_on_market, _extract_price_history
        )
        
        # Extract data using the same functions as httpx scraper (pass URL for fallback)
        address = _extract_address(soup, url)
        current_price = _extract_price(soup)
        beds = _extract_detail(soup, "bed", "Bedrooms")
        baths = _extract_detail(soup, "bath", "Bathrooms")
        sqft = _extract_sqft(soup)
        dom = _extract_days_on_market(soup)
        price_history = _extract_price_history(soup, current_price)
        original_price = price_history[0]["price"] if price_history and price_history[0]["price"] > 0 else current_price
        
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
        raise Exception(f"Selenium scraping failed for {url}: {str(e)}")
    finally:
        if driver:
            driver.quit()


def _scrape_comparables_selenium_sync(url: str) -> List:
    """Scrape comparables using Selenium"""
    from app.scrapers.comparables_scraper import _extract_comparables_from_soup
    
    chrome_options = Options()
    chrome_options.add_argument("--headless")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    
    driver = None
    try:
        driver = webdriver.Chrome(options=chrome_options)
        driver.get(url)
        WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.TAG_NAME, "body")))
        
        html = driver.page_source
        soup = BeautifulSoup(html, 'lxml')
        
        return _extract_comparables_from_soup(soup)
    except:
        return []
    finally:
        if driver:
            driver.quit()


async def scrape_zillow_listing_selenium(url: str) -> Dict:
    """
    Async wrapper for Selenium scraper
    """
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, _scrape_zillow_listing_selenium_sync, url)
