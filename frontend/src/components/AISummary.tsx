import { AIAnalysis } from '../types'

interface AISummaryProps {
  aiAnalysis: AIAnalysis
}

export default function AISummary({ aiAnalysis }: AISummaryProps) {
  // Break summary into key sentences only
  const summarySentences = aiAnalysis.summary
    .split(/[.!?]+/)
    .filter(s => s.trim().length > 20)
    .slice(0, 3) // Only first 3 meaningful sentences
    .map(s => s.trim())

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border-2 border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <h3 className="text-2xl md:text-3xl font-bold text-gray-800">AI Analysis</h3>
      </div>
      
      <div className="space-y-6">
        {/* Summary - Condensed */}
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-5 rounded-xl border-2 border-emerald-200">
          <h4 className="text-base font-bold text-emerald-900 mb-3">Key Insights</h4>
          <ul className="space-y-2">
            {summarySentences.map((sentence, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-emerald-600 mt-1">•</span>
                <span>{sentence}.</span>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Negotiation Tip - Big */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-200">
          <p className="text-sm font-bold text-blue-900 mb-2">Negotiation Tip</p>
          <p className="text-base text-blue-800 font-semibold">{aiAnalysis.negotiationTip}</p>
        </div>

        {/* Suggested Offer Range - Big */}
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-6 rounded-xl border-2 border-emerald-300 text-center">
          <p className="text-sm font-bold text-emerald-900 mb-2">Suggested Offer Range</p>
          <p className="text-3xl font-bold text-emerald-700">{aiAnalysis.suggestedOfferRange}</p>
        </div>

        {/* Questions - Condensed */}
        {aiAnalysis.questionsForSeller.length > 0 && (
          <div className="bg-gray-50 p-5 rounded-xl border-2 border-gray-200">
            <p className="text-sm font-bold text-gray-900 mb-3">Questions to Ask Seller</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {aiAnalysis.questionsForSeller.map((question, index) => (
                <div key={index} className="bg-white p-3 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-700">{question}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Competitive Advantage - Condensed */}
        {aiAnalysis.competitiveAdvantage && (
          <div className="p-5 bg-gradient-to-r from-emerald-100 via-green-100 to-teal-100 rounded-xl border-2 border-emerald-300">
            <p className="text-xs font-bold text-emerald-900 mb-2">Why Better Than Zestimate</p>
            <p className="text-sm text-emerald-800">{aiAnalysis.competitiveAdvantage}</p>
          </div>
        )}
      </div>
    </div>
  )
}
