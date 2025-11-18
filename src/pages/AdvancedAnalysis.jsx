import { useState } from 'react';
import { TrendingUp, BarChart3, PieChart, Activity } from 'lucide-react';

function AdvancedAnalysis() {
  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Análisis Avanzado</h1>
          <p className="text-gray-400">Herramientas profesionales de análisis y comparación</p>
        </div>

        {/* Contenido temporal */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center">
            <div className="w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-cyan-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Comparador de Proyectos</h3>
            <p className="text-gray-400 text-sm">Compara múltiples criptomonedas lado a lado</p>
            <span className="inline-block mt-4 px-4 py-2 bg-yellow-500/20 text-yellow-500 rounded-lg text-sm font-semibold">
              Próximamente
            </span>
          </div>

          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <PieChart className="w-8 h-8 text-purple-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Análisis de Holders</h3>
            <p className="text-gray-400 text-sm">Distribución y concentración de tokens</p>
            <span className="inline-block mt-4 px-4 py-2 bg-yellow-500/20 text-yellow-500 rounded-lg text-sm font-semibold">
              Próximamente
            </span>
          </div>

          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Gráficos Históricos</h3>
            <p className="text-gray-400 text-sm">Visualización de datos históricos avanzada</p>
            <span className="inline-block mt-4 px-4 py-2 bg-yellow-500/20 text-yellow-500 rounded-lg text-sm font-semibold">
              Próximamente
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/30 rounded-2xl p-8">
          <div className="flex items-start gap-4">
            <TrendingUp className="w-8 h-8 text-cyan-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Funcionalidad en Desarrollo</h3>
              <p className="text-gray-300 leading-relaxed">
                Esta sección incluirá herramientas avanzadas de análisis como:
              </p>
              <ul className="mt-4 space-y-2 text-gray-300">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                  Comparación entre múltiples proyectos
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                  Análisis de distribución de holders y whales
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                  Gráficos históricos interactivos
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                  Detección de patrones de manipulación
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdvancedAnalysis;