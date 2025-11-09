import { AIAnalysis } from '../types'

interface AISummaryProps {
  aiAnalysis: AIAnalysis
}

export default function AISummary({ aiAnalysis }: AISummaryProps) {
  // Break down summary into key points
  const summaryPoints = aiAnalysis.summary
    .split(/\n\n+/)
    .filter(p => p.trim().length > 0)
    .map(p => p.trim())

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
        {/* Summary broken into points */}
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-6 rounded-xl border-2 border-emerald-200">
          <h4 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            Key Insights
          </h4>
          <ul className="space-y-3">
            {summaryPoints.map((point, index) => (
              <li key={index} className="flex items-start gap-3 text-gray-700">
                <span className="flex-shrink-0 w-6 h-6 bg-emerald-200 text-emerald-800 rounded-full flex items-center justify-center font-bold text-sm mt-0.5">
                  {index + 1}
                </span>
                <span className="flex-1 leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Negotiation Tip */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-6 rounded-xl border-2 border-blue-200">
          <p className="text-sm font-bold text-blue-900 mb-2 flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Negotiation Tip
          </p>
          <p className="text-base text-blue-800 leading-relaxed">{aiAnalysis.negotiationTip}</p>
        </div>

        {/* Suggested Offer Range */}
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-6 rounded-xl border-2 border-emerald-300">
          <p className="text-sm font-bold text-emerald-900 mb-2 flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            Suggested Offer Range
          </p>
          <p className="text-2xl font-bold text-emerald-700">{aiAnalysis.suggestedOfferRange}</p>
        </div>

        {/* Questions to Ask Seller */}
        {aiAnalysis.questionsForSeller.length > 0 && (
          <div className="bg-gray-50 p-6 rounded-xl border-2 border-gray-200">
            <p className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              Questions to Ask Seller
            </p>
            <ul className="space-y-3">
              {aiAnalysis.questionsForSeller.map((question, index) => (
                <li key={index} className="flex items-start gap-3 text-base text-gray-700">
                  <span className="flex-shrink-0 w-6 h-6 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-sm mt-0.5">
                    {index + 1}
                  </span>
                  <span className="flex-1">{question}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {/* Competitive Advantage - Less Technical */}
        {aiAnalysis.competitiveAdvantage && (
          <div className="mt-6 p-6 bg-gradient-to-r from-emerald-100 via-green-100 to-teal-100 rounded-xl border-2 border-emerald-300 shadow-lg">
            <p className="text-sm font-bold text-emerald-900 mb-3 flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Why This Analysis is Better Than Zestimate
            </p>
            <div className="space-y-2 text-base text-emerald-800">
              <p className="font-semibold mb-2">Zestimate only looks at basic property features. Our analysis goes deeper:</p>
              <ul className="list-disc list-inside ml-2 space-y-1">
                <li><strong>Real market conditions:</strong> We check if homes are selling above or below asking price right now</li>
                <li><strong>Seller behavior:</strong> We analyze price drops and how long the home has been listed</li>
                <li><strong>Current inventory:</strong> We factor in how many homes are for sale in the area</li>
                <li><strong>Recent trends:</strong> We see if homes are selling faster or slower than before</li>
              </ul>
              <p className="mt-3 text-emerald-900 font-semibold">This gives you real negotiation power, not just a number!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
