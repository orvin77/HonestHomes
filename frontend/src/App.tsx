import { useState, useRef } from 'react'
import UrlInput from './components/UrlInput'
import PriceFairnessCard from './components/PriceFairnessCard'
import SellerMotivationCard from './components/SellerMotivationCard'
import AISummary from './components/AISummary'
import ComparablesTable from './components/ComparablesTable'
import PriceHistoryChart from './components/PriceHistoryChart'
import { AnalysisResponse } from './types'
import './App.css'

function App() {
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentUrl, setCurrentUrl] = useState<string>('')
  
  // Refs for smooth scrolling
  const priceHistoryRef = useRef<HTMLDivElement>(null)
  const aiAnalysisRef = useRef<HTMLDivElement>(null)
  const comparablesRef = useRef<HTMLDivElement>(null)
  const scoresRef = useRef<HTMLDivElement>(null)

  const scrollToSection = (ref: React.RefObject<HTMLDivElement>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleAnalyze = async (url: string) => {
    setLoading(true)
    setError(null)
    setAnalysis(null)
    setCurrentUrl(url)

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'
      const response = await fetch(`${apiUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }))
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`)
      }

      const data: AnalysisResponse = await response.json()
      setAnalysis(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze listing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50">
      {/* Hero Section / Landing Page */}
      {!analysis && (
        <div className="relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-green-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
          </div>

          <div className="relative container mx-auto px-4 py-16 md:py-24 max-w-6xl">
            {/* Header */}
            <header className="text-center mb-12">
              <div className="inline-block mb-4">
                <div className="flex items-center justify-center gap-3">
                  <svg className="w-12 h-12 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <h1 className="text-6xl md:text-7xl font-extrabold bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 bg-clip-text text-transparent mb-3">
                    Honest Home
                  </h1>
                </div>
              </div>
              <p className="text-2xl md:text-3xl text-gray-700 font-semibold mb-4">
                Smart Real Estate Analysis
              </p>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                Get data-driven insights for smarter home buying decisions. 
                Analyze price fairness, seller motivation, and market intelligence that goes beyond Zestimate.
              </p>
            </header>

            {/* Main Input Card */}
            <div className="max-w-3xl mx-auto mb-16">
              <UrlInput onAnalyze={handleAnalyze} loading={loading} />
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-emerald-100 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Price Fairness Score</h3>
                <p className="text-gray-600 text-sm">
                  Advanced algorithm compares listing price to neighborhood comparables with market intelligence adjustments
                </p>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-emerald-100 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Seller Motivation</h3>
                <p className="text-gray-600 text-sm">
                  Detect seller behavior patterns from price history, days on market, and reduction frequency
                </p>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-emerald-100 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">AI-Powered Insights</h3>
                <p className="text-gray-600 text-sm">
                  Get actionable negotiation tips, offer ranges, and questions to ask based on comprehensive analysis
                </p>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="text-center text-gray-600 text-sm">
              <p className="mb-2">✨ Powered by advanced market intelligence and AI analysis</p>
              <p>Go beyond Zestimate with real-time market momentum and seller behavior insights</p>
            </div>
          </div>
        </div>
      )}

      {/* Results Section */}
      {analysis && (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          {/* Back Button */}
          <button
            onClick={() => setAnalysis(null)}
            className="mb-6 flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-semibold transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </button>

          {/* Listing Summary Card */}
          <div className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 rounded-2xl shadow-2xl p-8 text-white mb-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-2">{analysis.listing.address}</h2>
                <p className="text-emerald-100 text-lg">Property Analysis Report</p>
              </div>
              <div className="hidden md:block">
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                  <p className="text-xs text-emerald-100 mb-1">Analysis Date</p>
                  <p className="text-lg font-semibold">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-5 border border-white/30">
                <p className="text-sm text-emerald-100 mb-2">Current Price</p>
                <p className="text-2xl md:text-3xl font-bold">${analysis.listing.currentPrice.toLocaleString()}</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-5 border border-white/30">
                <p className="text-sm text-emerald-100 mb-2">Beds / Baths</p>
                <p className="text-2xl md:text-3xl font-bold">{analysis.listing.beds} / {analysis.listing.baths}</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-5 border border-white/30">
                <p className="text-sm text-emerald-100 mb-2">Square Feet</p>
                <p className="text-2xl md:text-3xl font-bold">{analysis.listing.sqft.toLocaleString()}</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl p-5 border border-white/30">
                <p className="text-sm text-emerald-100 mb-2">Days on Market</p>
                <p className="text-2xl md:text-3xl font-bold">{analysis.listing.daysOnMarket}</p>
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="mb-8 flex flex-wrap gap-3 justify-center">
            <button
              onClick={() => scrollToSection(scoresRef)}
              className="px-6 py-3 bg-white rounded-xl shadow-lg border-2 border-emerald-200 hover:bg-emerald-50 transition-all font-semibold text-emerald-700 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Scores
            </button>
            {analysis.listing.priceHistory.length > 1 && (
              <button
                onClick={() => scrollToSection(priceHistoryRef)}
                className="px-6 py-3 bg-white rounded-xl shadow-lg border-2 border-emerald-200 hover:bg-emerald-50 transition-all font-semibold text-emerald-700 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Price History
              </button>
            )}
            <button
              onClick={() => scrollToSection(aiAnalysisRef)}
              className="px-6 py-3 bg-white rounded-xl shadow-lg border-2 border-emerald-200 hover:bg-emerald-50 transition-all font-semibold text-emerald-700 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              AI Analysis
            </button>
            {analysis.priceFairness.comparables.length > 0 && (
              <button
                onClick={() => scrollToSection(comparablesRef)}
                className="px-6 py-3 bg-white rounded-xl shadow-lg border-2 border-emerald-200 hover:bg-emerald-50 transition-all font-semibold text-emerald-700 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Comparables
              </button>
            )}
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 shadow-lg">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="font-semibold">{error}</span>
              </div>
            </div>
          )}

          {/* Score Cards */}
          <div ref={scoresRef} className="grid md:grid-cols-2 gap-6 mb-8">
            <PriceFairnessCard priceFairness={analysis.priceFairness} />
            <SellerMotivationCard sellerMotivation={analysis.sellerMotivation} />
          </div>

          {/* Price History Chart */}
          {analysis.listing.priceHistory.length > 1 && (
            <div ref={priceHistoryRef} className="mb-8">
              <PriceHistoryChart listing={analysis.listing} />
            </div>
          )}

          {/* AI Summary */}
          <div ref={aiAnalysisRef} className="mb-8">
            <AISummary aiAnalysis={analysis.aiAnalysis} />
          </div>

          {/* Comparables Table */}
          {analysis.priceFairness.comparables.length > 0 && (
            <div ref={comparablesRef} className="mb-8">
              <ComparablesTable comparables={analysis.priceFairness.comparables} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default App
