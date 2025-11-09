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

  const getScoreLabel = (score: number) => {
    if (score >= 8) return 'Highly Motivated'
    if (score >= 6) return 'Moderately Motivated'
    if (score >= 4) return 'Low Motivation'
    return 'Very Low Motivation'
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-800">Seller Motivation</h3>
        <div className={`px-8 py-6 rounded-2xl font-bold text-4xl md:text-5xl shadow-lg border-2 ${getScoreColor(sellerMotivation.score)}`}>
          {sellerMotivation.score}/10
        </div>
      </div>

      {/* Score Explanation */}
      <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <p className="text-xs font-semibold text-gray-700 mb-1">How this score is calculated:</p>
        <p className="text-xs text-gray-600 leading-relaxed">
          Based on days on market, number of price drops, and total price reduction. Higher score indicates a more motivated seller who may be willing to negotiate.
        </p>
      </div>

      {/* Big Statistics */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Days Listed</p>
          <p className="text-3xl font-bold text-gray-800">{sellerMotivation.daysOnMarket}</p>
          <p className="text-xs text-gray-500 mt-1">Avg: {sellerMotivation.neighborhoodAvgDOM}</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">Price Drops</p>
          <p className="text-3xl font-bold text-gray-800">{sellerMotivation.priceDropCount}</p>
        </div>
        {sellerMotivation.totalReduction > 0 && (
          <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Reduced</p>
            <p className="text-2xl font-bold text-gray-800">${(sellerMotivation.totalReduction / 1000).toFixed(0)}k</p>
          </div>
        )}
      </div>

      {/* Quick Interpretation */}
      <div className={`mb-6 p-5 rounded-xl border-2 text-center ${sellerMotivation.score >= 8 ? 'bg-emerald-50 border-emerald-200' : sellerMotivation.score >= 6 ? 'bg-yellow-50 border-yellow-200' : sellerMotivation.score >= 4 ? 'bg-orange-50 border-orange-200' : 'bg-red-50 border-red-200'}`}>
        <p className="text-xl font-bold text-gray-800">{getScoreLabel(sellerMotivation.score)}</p>
        <p className="text-sm text-gray-600 mt-2">{sellerMotivation.score >= 8 ? 'Strong negotiating position' : sellerMotivation.score >= 6 ? 'Some room for negotiation' : 'Limited negotiating power'}</p>
      </div>

      {/* Price Drop Pattern - Condensed */}
      {sellerMotivation.priceDropPattern && (
        <div className="bg-orange-50 p-4 rounded-xl border-2 border-orange-200">
          <p className="text-xs font-bold text-orange-900 mb-2">Price Drop Pattern</p>
          <p className="text-sm text-orange-800 font-semibold mb-2">{sellerMotivation.priceDropPattern.interpretation}</p>
          <div className="flex gap-2 text-xs">
            <span className="bg-orange-200 text-orange-900 px-2 py-1 rounded-full font-semibold">
              {sellerMotivation.priceDropPattern.pattern}
            </span>
            <span className="bg-orange-200 text-orange-900 px-2 py-1 rounded-full font-semibold">
              {sellerMotivation.priceDropPattern.totalPercent.toFixed(1)}% off
            </span>
          </div>
        </div>
      )}

      {/* Recommendation - Condensed */}
      {sellerMotivation.recommendation && (
        <div className="mt-4 bg-emerald-50 p-4 rounded-xl border-2 border-emerald-200">
          <p className="text-xs font-bold text-emerald-900 mb-1">Recommendation</p>
          <p className="text-sm text-emerald-800">{sellerMotivation.recommendation}</p>
        </div>
      )}
    </div>
  )
}
