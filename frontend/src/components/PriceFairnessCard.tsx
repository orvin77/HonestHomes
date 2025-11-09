import { PriceFairness } from '../types'

interface PriceFairnessCardProps {
  priceFairness: PriceFairness
}

export default function PriceFairnessCard({ priceFairness }: PriceFairnessCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-700 bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200'
    if (score >= 6) return 'text-yellow-700 bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200'
    if (score >= 4) return 'text-orange-700 bg-gradient-to-br from-orange-50 to-red-50 border-orange-200'
    return 'text-red-700 bg-gradient-to-br from-red-50 to-pink-50 border-red-200'
  }

  const getScoreInterpretation = (score: number) => {
    if (score >= 8) return 'Great Deal - Priced fairly or below market'
    if (score >= 6) return 'Fair Price - Slightly above market, but reasonable'
    if (score >= 4) return 'Overpriced - Significantly above market value'
    return 'Very Overpriced - Way above market value'
  }

  const score = priceFairness.adjustedScore || priceFairness.score

  // Break down explanation into readable points
  const explanationParts = priceFairness.explanation.split('. ').filter(p => p.trim().length > 0)

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100 hover:shadow-2xl transition-all hover:-translate-y-1">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-1">Price Fairness</h3>
          <p className="text-sm text-gray-500">Market-adjusted score</p>
        </div>
        <div className={`px-6 py-4 rounded-2xl font-bold text-3xl md:text-4xl shadow-lg border-2 ${getScoreColor(score)}`}>
          {score.toFixed(1)}/10
        </div>
      </div>

      {/* Score Interpretation */}
      <div className={`mb-6 p-4 rounded-xl border-2 ${score >= 8 ? 'bg-emerald-50 border-emerald-200' : score >= 6 ? 'bg-yellow-50 border-yellow-200' : score >= 4 ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'}`}>
        <p className="text-lg font-bold text-gray-800 mb-1">{getScoreInterpretation(score)}</p>
        <p className="text-sm text-gray-600">How fairly priced this home is compared to similar homes that recently sold nearby.</p>
      </div>

      {/* Quick Summary */}
      <div className="mb-6 p-4 bg-gray-50 rounded-xl">
        <h4 className="text-base font-semibold text-gray-800 mb-2">Quick Summary</h4>
        <ul className="space-y-1.5 text-sm text-gray-700">
          {explanationParts.slice(0, 3).map((part, index) => (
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
          <p className="font-semibold">Step 1:</p>
          <p className="text-blue-800">Compare this home's price per square foot to similar homes that recently sold nearby.</p>
          <p className="font-semibold mt-2">Step 2: Base Score</p>
          <ul className="list-disc list-inside ml-2 space-y-0.5 text-blue-800">
            <li><strong>10/10:</strong> At or below average</li>
            <li><strong>8/10:</strong> 0-5% above average</li>
            <li><strong>6/10:</strong> 5-10% above</li>
            <li><strong>4/10:</strong> 10-15% above</li>
            <li><strong>2/10:</strong> 15-20% above</li>
            <li><strong>1/10:</strong> 20%+ above</li>
          </ul>
          <p className="font-semibold mt-2">Step 3: Market Adjustments</p>
          <p className="text-blue-800">We adjust the score based on current market conditions (buyer's market = higher score, seller's market = lower score).</p>
        </div>
      </div>

      {/* What We Compare - Shortened */}
      <div className="mb-6 p-4 bg-purple-50 rounded-xl border-2 border-purple-200">
        <h4 className="text-base font-bold text-purple-900 mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
            <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          What We Compare
        </h4>
        <div className="space-y-1.5 text-xs text-purple-900">
          <p className="text-purple-800">We compare this home to similar homes that recently sold:</p>
          <ul className="list-disc list-inside ml-2 space-y-0.5 text-purple-800">
            <li>Similar size (±15% square footage)</li>
            <li>Same neighborhood or nearby</li>
            <li>Recent sales (last 6 months)</li>
            <li>Actual sold prices (not asking prices)</li>
          </ul>
          <p className="mt-2 text-purple-800"><strong>Why price per square foot?</strong> This lets us fairly compare homes of different sizes.</p>
        </div>
      </div>

      {/* When Scores Might Be Low - Shortened */}
      <div className="mb-6 p-4 bg-orange-50 rounded-xl border-2 border-orange-200">
        <h4 className="text-base font-bold text-orange-900 mb-2 flex items-center gap-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          Why Scores Might Be Low
        </h4>
        <div className="space-y-1.5 text-xs text-orange-900">
          <p className="text-orange-800">A low score (1-4) means the home is priced significantly above similar homes. Common reasons:</p>
          <ul className="list-disc list-inside ml-2 space-y-0.5 text-orange-800">
            <li>Seller overpricing (unrealistic expectations)</li>
            <li>Unique features (pool, high-end finishes) not in comparables</li>
            <li>Better location (school district, quieter street)</li>
            <li>Recent expensive renovations</li>
          </ul>
          <p className="mt-2 text-orange-800 font-semibold">What to do: Use comparable sales data to justify a lower offer. If the home has unique features you value, those may justify paying more.</p>
        </div>
      </div>

      {priceFairness.caveat && (
        <div className="mb-6 p-3 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-xs text-gray-600 italic">{priceFairness.caveat}</p>
        </div>
      )}

      <div className="mt-6 pt-6 border-t-2 border-gray-100 space-y-4">
        {priceFairness.baseScore !== undefined && priceFairness.adjustedScore !== undefined && (
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-3 rounded-xl border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-700 mb-1 uppercase tracking-wide">Score Breakdown</p>
            <p className="text-xs">
              Base: <span className="font-bold text-gray-800">{priceFairness.baseScore}/10</span> → 
              Adjusted: <span className="font-bold text-emerald-700">{priceFairness.adjustedScore.toFixed(1)}/10</span>
              {priceFairness.totalAdjustment !== undefined && priceFairness.totalAdjustment !== 0 && (
                <span className={`ml-2 font-semibold ${priceFairness.totalAdjustment > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  ({priceFairness.totalAdjustment > 0 ? '+' : ''}{priceFairness.totalAdjustment.toFixed(1)} market adjustment)
                </span>
              )}
            </p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 p-3 rounded-xl">
            <p className="text-xs text-gray-500 mb-1 font-semibold">Listing Price</p>
            <p className="text-base font-bold text-gray-800">${priceFairness.listingPricePerSqft.toFixed(2)}/sqft</p>
          </div>
          <div className="bg-gray-50 p-3 rounded-xl">
            <p className="text-xs text-gray-500 mb-1 font-semibold">Neighborhood Avg</p>
            <p className="text-base font-bold text-gray-800">${priceFairness.avgCompPricePerSqft.toFixed(2)}/sqft</p>
          </div>
        </div>
        <div className={`p-3 rounded-xl ${priceFairness.percentAboveAverage > 0 ? 'bg-red-50 border-2 border-red-200' : 'bg-emerald-50 border-2 border-emerald-200'}`}>
          <p className="text-xs font-semibold mb-1 text-gray-600">Price Difference</p>
          <p className={`text-lg font-bold ${priceFairness.percentAboveAverage > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {priceFairness.percentAboveAverage > 0 ? '+' : ''}
            {priceFairness.percentAboveAverage.toFixed(1)}% {priceFairness.percentAboveAverage > 0 ? 'above' : 'below'} average
          </p>
        </div>
        {priceFairness.marketIntelligence && (
          <div className="bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 p-4 rounded-xl border-2 border-emerald-200">
            <p className="text-xs font-bold text-emerald-900 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
              </svg>
              Market Intelligence
            </p>
            <div className="space-y-1 text-xs">
              <p className="text-emerald-800">
                <span className="font-semibold">Market:</span> {priceFairness.marketIntelligence.marketMomentum.interpretation}
              </p>
              <p className="text-emerald-800">
                <span className="font-semibold">Trend:</span> {priceFairness.marketIntelligence.domTrend.interpretation}
              </p>
              <p className="text-emerald-800">
                <span className="font-semibold">Inventory:</span> {priceFairness.marketIntelligence.inventoryPressure.interpretation}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
