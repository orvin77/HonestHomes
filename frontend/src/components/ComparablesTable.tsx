import { Comparable } from '../types'

interface ComparablesTableProps {
  comparables: Comparable[]
}

export default function ComparablesTable({ comparables }: ComparablesTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100 overflow-hidden">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-2xl md:text-3xl font-bold text-gray-800">Comparable Sales</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gradient-to-r from-emerald-50 to-green-50 border-b-2 border-emerald-200">
              <th className="px-6 py-4 text-left text-xs font-bold text-emerald-900 uppercase tracking-wider">
                Address
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-emerald-900 uppercase tracking-wider">
                Sold Price
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-emerald-900 uppercase tracking-wider">
                Sold Date
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-emerald-900 uppercase tracking-wider">
                Sqft
              </th>
              <th className="px-6 py-4 text-left text-xs font-bold text-emerald-900 uppercase tracking-wider">
                Price/Sqft
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {comparables.map((comp, index) => (
              <tr key={index} className="hover:bg-emerald-50 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{comp.address}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-gray-900">
                    ${comp.soldPrice.toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600">
                    {new Date(comp.soldDate).toLocaleDateString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-600">
                    {comp.sqft.toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-emerald-700">
                    ${comp.pricePerSqft.toFixed(2)}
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
