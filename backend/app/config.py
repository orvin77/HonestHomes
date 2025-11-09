"""
Configuration and environment variables
"""
import os
from dotenv import load_dotenv

load_dotenv()

CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY", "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")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
CLAUDE_MODEL = "claude-sonnet-4-20250514"


