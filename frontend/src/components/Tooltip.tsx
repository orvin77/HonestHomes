import { useState } from 'react'

interface TooltipProps {
  content: string
  children: React.ReactNode
  position?: 'top' | 'bottom' | 'left' | 'right'
}

export default function Tooltip({ content, children, position = 'top' }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false)

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-3',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-3',
    left: 'right-full top-1/2 -translate-y-1/2 mr-3',
    right: 'left-full top-1/2 -translate-y-1/2 ml-3'
  }

  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 -mt-1 border-t-slate-800 border-l-transparent border-r-transparent border-b-transparent',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 -mb-1 border-b-slate-800 border-l-transparent border-r-transparent border-t-transparent',
    left: 'left-full top-1/2 -translate-y-1/2 -ml-1 border-l-slate-800 border-t-transparent border-r-transparent border-b-transparent',
    right: 'right-full top-1/2 -translate-y-1/2 -mr-1 border-r-slate-800 border-t-transparent border-l-transparent border-b-transparent'
  }

  const transformClasses = {
    top: isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2',
    bottom: isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2',
    left: isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2',
    right: isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'
  }

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <div
        className={`absolute z-50 ${positionClasses[position]} pointer-events-none transition-all duration-300 ease-out ${transformClasses[position]}`}
        style={{ 
          transitionProperty: 'opacity, transform',
          transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)'
        }}
      >
        <div className="bg-slate-800 text-white text-sm rounded-xl py-2.5 px-4 shadow-2xl max-w-xl whitespace-normal border border-slate-700 backdrop-blur-sm">
          <p className="leading-snug font-normal text-white/95 break-words">{content}</p>
          <div className={`absolute w-0 h-0 border-4 ${arrowClasses[position]}`}></div>
        </div>
      </div>
    </div>
  )
}
