import { AlertTriangle, Info, XCircle, ChevronDown, ChevronUp, Calculator } from 'lucide-react';
import { useState } from 'react';

function RiskAlert({ risk }) {
  const [expanded, setExpanded] = useState(false);

  const severityConfig = {
    critical: {
      icon: XCircle,
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500',
      textColor: 'text-red-500',
      iconColor: 'text-red-500'
    },
    high: {
      icon: XCircle,
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500',
      textColor: 'text-red-500',
      iconColor: 'text-red-500'
    },
    medium: {
      icon: AlertTriangle,
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-500',
      iconColor: 'text-yellow-500'
    },
    low: {
      icon: Info,
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-500',
      iconColor: 'text-blue-500'
    }
  };

  const config = severityConfig[risk.severity] || severityConfig.medium;
  const Icon = config.icon;

  return (
    <div className={`${config.bgColor} border-2 ${config.borderColor} rounded-xl p-5`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-7 h-7 ${config.iconColor} flex-shrink-0 mt-1`} />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className={`font-bold text-lg ${config.textColor}`}>{risk.title}</h4>
            <span className={`text-sm ${config.textColor} font-bold px-3 py-1 rounded-full ${config.bgColor} border ${config.borderColor}`}>
              {risk.points} pts
            </span>
          </div>
          
          <p className="text-gray-300 mb-3 leading-relaxed">{risk.description}</p>
          
          {/* Cálculo del puntaje */}
          {risk.calculation && (
            <div className="bg-gray-800/70 rounded-lg p-3 mb-3 border border-gray-700">
              <div className="flex items-center gap-2 text-cyan-400 text-sm font-semibold">
                <Calculator className="w-4 h-4" />
                <span>Cálculo del Puntaje:</span>
              </div>
              <p className="text-gray-300 text-sm mt-1">{risk.calculation}</p>
            </div>
          )}
          
          {/* Sección educativa expandible */}
          {risk.education && (
            <div className="mt-3">
              <button
                onClick={() => setExpanded(!expanded)}
                className={`w-full flex items-center justify-between ${config.bgColor} hover:bg-opacity-80 rounded-lg p-3 transition-all border ${config.borderColor}`}
              >
                <span className={`${config.textColor} text-sm font-semibold flex items-center gap-2`}>
                  <Info className="w-4 h-4" />
                  {expanded ? '¿Por qué es importante? (Click para ocultar)' : '¿Por qué es importante? (Click para leer más)'}
                </span>
                {expanded ? (
                  <ChevronUp className={`w-5 h-5 ${config.iconColor}`} />
                ) : (
                  <ChevronDown className={`w-5 h-5 ${config.iconColor}`} />
                )}
              </button>
              
              {expanded && (
                <div className="bg-gray-900/50 rounded-lg p-4 mt-2 border border-gray-700 animate-fadeIn">
                  <div className="text-gray-200 text-sm leading-relaxed whitespace-pre-line">
                    {risk.education}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RiskAlert;