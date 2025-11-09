import { Comparable } from '../types'

interface ComparablesTableProps {
  comparables: Comparable[]
}

export default function ComparablesTable({ comparables }: ComparablesTableProps) {
  if (comparables.length === 0) {
    return null
  }

  // Calculate average for quick reference
  const avgPricePerSqft = comparables.reduce((sum, comp) => sum + comp.pricePerSqft, 0) / comparables.length
  const avgSoldPrice = comparables.reduce((sum, comp) => sum + comp.soldPrice, 0) / comparables.length

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-2xl md:text-3xl font-bold text-gray-800">Comparable Sales</h3>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Average</p>
          <p className="text-lg font-bold text-emerald-700">${avgPricePerSqft.toFixed(0)}/sqft</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-emerald-50 p-4 rounded-xl border-2 border-emerald-200 text-center">
          <p className="text-xs text-emerald-700 mb-1">Comparables Found</p>
          <p className="text-3xl font-bold text-emerald-800">{comparables.length}</p>
        </div>
        <div className="bg-blue-50 p-4 rounded-xl border-2 border-blue-200 text-center">
          <p className="text-xs text-blue-700 mb-1">Avg Price/Sqft</p>
          <p className="text-3xl font-bold text-blue-800">${avgPricePerSqft.toFixed(0)}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-xl border-2 border-purple-200 text-center">
          <p className="text-xs text-purple-700 mb-1">Avg Sold Price</p>
          <p className="text-2xl font-bold text-purple-800">${(avgSoldPrice / 1000).toFixed(0)}k</p>
        </div>
      </div>

      {/* Table - Simplified */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-emerald-50 to-green-50 border-b-2 border-emerald-200">
              <th className="px-4 py-3 text-left text-xs font-bold text-emerald-900 uppercase">Address</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-emerald-900 uppercase">Sold Price</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-emerald-900 uppercase">Date</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-emerald-900 uppercase">Price/Sqft</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {comparables.map((comp, index) => (
              <tr key={index} className="hover:bg-emerald-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="text-sm font-medium text-gray-900">{comp.address.split(',')[0]}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-base font-bold text-gray-900">
                    ${(comp.soldPrice / 1000).toFixed(0)}k
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-sm text-gray-600">
                    {new Date(comp.soldDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="text-base font-bold text-emerald-700">
                    ${comp.pricePerSqft.toFixed(0)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
