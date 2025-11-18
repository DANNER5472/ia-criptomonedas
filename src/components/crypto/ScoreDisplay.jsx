import { Shield, AlertTriangle, CheckCircle } from 'lucide-react';

function ScoreDisplay({ score, riskLevel, riskColor }) {
  // Calcular el porcentaje para el círculo
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Determinar icono y color
  let Icon = Shield;
  let colorClass = 'text-green-500';
  let bgClass = 'from-green-500 to-emerald-600';
  
  if (riskLevel === 'Medio') {
    Icon = AlertTriangle;
    colorClass = 'text-yellow-500';
    bgClass = 'from-yellow-500 to-orange-600';
  } else if (riskLevel === 'Alto') {
    Icon = AlertTriangle;
    colorClass = 'text-red-500';
    bgClass = 'from-red-500 to-pink-600';
  } else {
    Icon = CheckCircle;
  }

  return (
    <div className={`bg-gradient-to-br ${bgClass} rounded-xl p-8 text-white text-center`}>
      <div className="flex flex-col items-center gap-4">
        {/* Círculo de score */}
        <div className="relative w-40 h-40">
          <svg className="transform -rotate-90 w-40 h-40">
            {/* Círculo de fondo */}
            <circle
              cx="80"
              cy="80"
              r="45"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="10"
              fill="none"
            />
            {/* Círculo de progreso */}
            <circle
              cx="80"
              cy="80"
              r="45"
              stroke="white"
              strokeWidth="10"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          {/* Score en el centro */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold">{score}</span>
            <span className="text-sm opacity-80">/ 100</span>
          </div>
        </div>

        {/* Nivel de riesgo */}
        <div className="flex items-center gap-2">
          <Icon className="w-6 h-6" />
          <div>
            <p className="text-sm opacity-80">Nivel de Riesgo</p>
            <p className="text-2xl font-bold">{riskLevel}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScoreDisplay;