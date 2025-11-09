import { SellerMotivation } from '../types'

interface SellerMotivationCardProps {
  sellerMotivation: SellerMotivation
}

export default function SellerMotivationCard({ sellerMotivation }: SellerMotivationCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-700 bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200'
    if (score >= 6) return 'text-yellow-700 bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200'
    if (score >= 4) return 'text-orange-700 bg-gradient-to-br from-orange-50 to-red-50 border-orange-200'
    return 'text-red-700 bg-gradient-to-br from-red-50 to-pink-50 border-red-200'
  }

  const getScoreInterpretation = (score: number) => {
    if (score >= 8) return 'Highly Motivated - Strong negotiating position for you!'
    if (score >= 6) return 'Moderately Motivated - Some room for negotiation'
    if (score >= 4) return 'Low Motivation - Seller may be patient'
    return 'Very Low Motivation - Seller likely not desperate'
  }

  // Break down explanation into readable points
  const explanationParts = sellerMotivation.explanation.split('. ').filter(p => p.trim().length > 0)

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-1">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-1">Seller Motivation</h3>
          <p className="text-sm text-gray-500">Behavior pattern analysis</p>
        </div>
        <div className={`px-6 py-4 rounded-2xl font-bold text-3xl md:text-4xl shadow-lg border-2 ${getScoreColor(sellerMotivation.score)}`}>
          {sellerMotivation.score}/10
        </div>
      </div>

      {/* Score Interpretation */}
      <div className={`mb-6 p-4 rounded-xl border-2 ${sellerMotivation.score >= 8 ? 'bg-emerald-50 border-emerald-200' : sellerMotivation.score >= 6 ? 'bg-yellow-50 border-yellow-200' : sellerMotivation.score >= 4 ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'}`}>
        <p className="text-lg font-bold text-gray-800 mb-1">{getScoreInterpretation(sellerMotivation.score)}</p>
        <p className="text-sm text-gray-600">How motivated the seller is to sell, which affects your negotiating power.</p>
      </div>

      {/* Quick Summary */}
      <div className="mb-6 p-4 bg-gray-50 rounded-xl">
        <h4 className="text-base font-semibold text-gray-800 mb-2">Quick Summary</h4>
        <ul className="space-y-1.5 text-sm text-gray-700">
          {explanationParts.map((part, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="text-emerald-600 mt-1">•</span>
              <span>{part.trim()}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* How the Score is Calculated - Shortened */}
      <div className="mb-6 p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
        <h4 className="text-base font-bold text-blue-900 mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
          </svg>
          How We Calculate This Score
        </h4>
        <div className="space-y-2 text-xs text-blue-900">
          <p className="font-semibold">We look at three factors (scores add up to max 10):</p>
          <div>
            <p className="font-semibold mb-1">1. Days on Market (up to 4 points)</p>
            <ul className="list-disc list-inside ml-2 space-y-0.5 text-blue-800">
              <li><strong>4 pts:</strong> 3x longer than average - seller frustrated</li>
              <li><strong>3 pts:</strong> 2-3x longer - seller impatient</li>
              <li><strong>2 pts:</strong> 1.5-2x longer - seller flexible</li>
              <li><strong>1 pt:</strong> At or slightly above average</li>
              <li><strong>0 pts:</strong> Less than average - not in a hurry</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-1">2. Number of Price Drops (up to 3 points)</p>
            <ul className="list-disc list-inside ml-2 space-y-0.5 text-blue-800">
              <li><strong>3 pts:</strong> 3+ reductions - really wants to sell</li>
              <li><strong>2 pts:</strong> 2 reductions - motivated</li>
              <li><strong>1 pt:</strong> 1 reduction - somewhat flexible</li>
              <li><strong>0 pts:</strong> No reductions - holding firm</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-1">3. Size of Price Reduction (up to 3 points)</p>
            <ul className="list-disc list-inside ml-2 space-y-0.5 text-blue-800">
              <li><strong>3 pts:</strong> 10%+ drop (e.g., $400k → $360k) - serious</li>
              <li><strong>2 pts:</strong> 5-10% drop - meaningful</li>
              <li><strong>1 pt:</strong> 2-5% drop - small adjustment</li>
              <li><strong>0 pts:</strong> Less than 2% or no drop</li>
            </ul>
          </div>
          <p className="mt-2 p-2 bg-blue-100 rounded text-blue-900 font-semibold text-xs">Total = Days on Market + Price Drops + Reduction Size (max 10)</p>
        </div>
      </div>

      {/* What We Look At - Shortened */}
      <div className="mb-6 p-4 bg-purple-50 rounded-xl border-2 border-purple-200">
        <h4 className="text-base font-bold text-purple-900 mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
          What Information We Use
        </h4>
        <div className="space-y-1.5 text-xs text-purple-900">
          <p className="text-purple-800">We analyze the home's listing history:</p>
          <ul className="list-disc list-inside ml-2 space-y-0.5 text-purple-800">
            <li>Original listing price vs. current price</li>
            <li>All price changes over time</li>
            <li>How long the home has been listed</li>
            <li>How this compares to neighborhood average</li>
          </ul>
          <p className="mt-2 text-purple-800 font-semibold">Why this matters: A motivated seller is more likely to accept a lower offer or negotiate on terms.</p>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t-2 border-gray-100 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-50 p-3 rounded-xl text-center">
            <p className="text-xs text-gray-500 mb-1 font-semibold">Days on Market</p>
            <p className="text-lg font-bold text-gray-800">{sellerMotivation.daysOnMarket}</p>
            <p className="text-xs text-gray-500 mt-1">Avg: {sellerMotivation.neighborhoodAvgDOM}</p>
          </div>
          <div className="bg-gray-50 p-3 rounded-xl text-center">
            <p className="text-xs text-gray-500 mb-1 font-semibold">Price Drops</p>
            <p className="text-lg font-bold text-gray-800">{sellerMotivation.priceDropCount}</p>
          </div>
          {sellerMotivation.totalReduction > 0 && (
            <div className="bg-gray-50 p-3 rounded-xl text-center">
              <p className="text-xs text-gray-500 mb-1 font-semibold">Total Reduction</p>
              <p className="text-base font-bold text-gray-800">${(sellerMotivation.totalReduction / 1000).toFixed(0)}k</p>
            </div>
          )}
        </div>
        {sellerMotivation.priceDropPattern && (
          <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border-2 border-orange-200">
            <p className="text-xs font-bold text-orange-900 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
              </svg>
              Price Drop Pattern
            </p>
            <p className="text-sm text-orange-800 font-semibold mb-2">{sellerMotivation.priceDropPattern.interpretation}</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="bg-orange-200 text-orange-900 px-2 py-1 rounded-full font-semibold">
                {sellerMotivation.priceDropPattern.pattern}
              </span>
              <span className="bg-orange-200 text-orange-900 px-2 py-1 rounded-full font-semibold">
                Urgency: {sellerMotivation.priceDropPattern.urgency}
              </span>
              <span className="bg-orange-200 text-orange-900 px-2 py-1 rounded-full font-semibold">
                {sellerMotivation.priceDropPattern.totalPercent.toFixed(1)}% reduction
              </span>
            </div>
          </div>
        )}
        {sellerMotivation.recommendation && (
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-4 rounded-xl border-2 border-emerald-200">
            <p className="text-xs font-bold text-emerald-900 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Recommendation
            </p>
            <p className="text-xs text-emerald-800 leading-relaxed">{sellerMotivation.recommendation}</p>
          </div>
        )}
      </div>
    </div>
  )
}
