import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Listing } from '../types'

interface PriceHistoryChartProps {
  listing: Listing
}

export default function PriceHistoryChart({ listing }: PriceHistoryChartProps) {
  if (listing.priceHistory.length === 0) {
    return null
  }

  // Prepare data for chart (oldest to newest, left to right)
  const chartData = [...listing.priceHistory]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map(entry => ({
      date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      price: entry.price,
      fullDate: entry.date
    }))

  // Calculate min and max prices to set appropriate Y-axis range
  const prices = chartData.map(d => d.price)
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  const priceRange = maxPrice - minPrice
  
  // Set domain with padding (10% above and below) to make changes visible
  // If price range is small, use a minimum range of 5% of the average price
  const avgPrice = (minPrice + maxPrice) / 2
  const minRange = avgPrice * 0.05 // Minimum 5% range
  const actualRange = Math.max(priceRange, minRange)
  
  const domainMin = Math.max(0, minPrice - actualRange * 0.1)
  const domainMax = maxPrice + actualRange * 0.1

  const totalReduction = listing.originalPrice - listing.currentPrice
  const reductionPercent = listing.originalPrice > 0 ? (totalReduction / listing.originalPrice) * 100 : 0

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h3 className="text-2xl md:text-3xl font-bold text-gray-800">Price History</h3>
      </div>
      
      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 12, fill: '#6b7280' }}
            angle={-45}
            textAnchor="end"
            height={80}
            stroke="#9ca3af"
          />
          <YAxis 
            domain={[domainMin, domainMax]}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            stroke="#9ca3af"
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: '#f9fafb',
              border: '2px solid #10b981',
              borderRadius: '0.75rem',
              padding: '0.75rem'
            }}
            formatter={(value: number) => [`$${value.toLocaleString()}`, 'Price']}
            labelFormatter={(label) => `Date: ${label}`}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#10b981" 
            strokeWidth={3}
            dot={{ fill: '#10b981', r: 5, strokeWidth: 2, stroke: '#ffffff' }}
            activeDot={{ r: 7, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Price Stats - Big Numbers */}
      {listing.originalPrice !== listing.currentPrice && (
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Original Price</p>
            <p className="text-2xl font-bold text-gray-800">${(listing.originalPrice / 1000).toFixed(0)}k</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl text-center border border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Current Price</p>
            <p className="text-2xl font-bold text-gray-800">${(listing.currentPrice / 1000).toFixed(0)}k</p>
          </div>
          <div className="bg-red-50 p-4 rounded-xl text-center border-2 border-red-200">
            <p className="text-xs text-gray-500 mb-1">Total Reduction</p>
            <p className="text-2xl font-bold text-red-600">-{reductionPercent.toFixed(1)}%</p>
            <p className="text-xs text-red-600 mt-1">${(totalReduction / 1000).toFixed(0)}k</p>
          </div>
        </div>
      )}
    </div>
  )
}
