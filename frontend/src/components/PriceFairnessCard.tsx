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

  const getScoreLabel = (score: number) => {
    if (score >= 8) return 'Great Deal'
    if (score >= 6) return 'Fair Price'
    if (score >= 4) return 'Overpriced'
    return 'Very Overpriced'
  }

  const score = priceFairness.adjustedScore || priceFairness.score

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-800">Price Fairness</h3>
        <div className={`px-8 py-6 rounded-2xl font-bold text-4xl md:text-5xl shadow-lg border-2 ${getScoreColor(score)}`}>
          {score.toFixed(1)}/10
        </div>
      </div>

      {/* Score Explanation */}
      <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <p className="text-xs font-semibold text-gray-700 mb-1">How this score is calculated:</p>
        <p className="text-xs text-gray-600 leading-relaxed">
          Compares listing price per sqft to recently sold similar homes. Adjusted for market conditions like inventory levels and sales velocity.
        </p>
      </div>

      {/* Big Statistics */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-emerald-50 to-green-50 p-5 rounded-xl border-2 border-emerald-200 text-center">
          <p className="text-xs text-emerald-700 mb-2 font-semibold">Listing Price</p>
          <p className="text-3xl font-bold text-emerald-800">${priceFairness.listingPricePerSqft.toFixed(0)}</p>
          <p className="text-xs text-emerald-600 mt-1">per sqft</p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-5 rounded-xl border-2 border-blue-200 text-center">
          <p className="text-xs text-blue-700 mb-2 font-semibold">Market Average</p>
          <p className="text-3xl font-bold text-blue-800">${priceFairness.avgCompPricePerSqft.toFixed(0)}</p>
          <p className="text-xs text-blue-600 mt-1">per sqft</p>
        </div>
      </div>

      {/* Price Difference - Big */}
      <div className={`mb-6 p-6 rounded-xl text-center border-2 ${priceFairness.percentAboveAverage > 0 ? 'bg-red-50 border-red-300' : 'bg-emerald-50 border-emerald-300'}`}>
        <p className="text-sm text-gray-600 mb-2">Price vs Market</p>
        <p className={`text-5xl font-bold ${priceFairness.percentAboveAverage > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
          {priceFairness.percentAboveAverage > 0 ? '+' : ''}
          {priceFairness.percentAboveAverage.toFixed(1)}%
        </p>
        <p className="text-sm text-gray-600 mt-2">{priceFairness.percentAboveAverage > 0 ? 'Above' : 'Below'} Market Average</p>
        <p className="text-xs text-gray-500 mt-2 italic">Compared to similar homes that recently sold</p>
      </div>

      {/* Quick Interpretation */}
      <div className={`p-4 rounded-xl border-2 text-center ${score >= 8 ? 'bg-emerald-50 border-emerald-200' : score >= 6 ? 'bg-yellow-50 border-yellow-200' : score >= 4 ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'}`}>
        <p className="text-lg font-bold text-gray-800">{getScoreLabel(score)}</p>
        <p className="text-sm text-gray-600 mt-1">{score >= 8 ? 'Good negotiating position' : score >= 6 ? 'Some room for negotiation' : 'Strong negotiating position'}</p>
      </div>

      {/* Market Intelligence - Condensed */}
      {priceFairness.marketIntelligence && (
        <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <p className="text-xs font-bold text-gray-700 mb-3">Market Conditions</p>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-600">Market:</span>
              <span className="font-semibold text-gray-800">{priceFairness.marketIntelligence.marketMomentum.marketStrength.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Trend:</span>
              <span className="font-semibold text-gray-800">{priceFairness.marketIntelligence.domTrend.trend}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Inventory:</span>
              <span className="font-semibold text-gray-800">{priceFairness.marketIntelligence.inventoryPressure.pressure.replace('_', ' ')}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
