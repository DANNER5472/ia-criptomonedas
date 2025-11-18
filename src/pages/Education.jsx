import { BookOpen, GraduationCap, AlertTriangle, Shield, Target } from 'lucide-react';

function Education() {
  const topics = [
    {
      icon: Shield,
      title: 'Conceptos Básicos de Blockchain',
      description: 'Aprende qué es blockchain, cómo funciona y por qué es seguro',
      color: 'from-cyan-500 to-blue-600',
      lessons: 5
    },
    {
      icon: AlertTriangle,
      title: 'Tipos de Estafas Cripto',
      description: 'Identifica rug pulls, honeypots, pump & dump y más',
      color: 'from-red-500 to-pink-600',
      lessons: 8
    },
    {
      icon: Target,
      title: 'Cómo Analizar un Proyecto',
      description: 'Metodología paso a paso para evaluar criptomonedas',
      color: 'from-green-500 to-emerald-600',
      lessons: 6
    },
    {
      icon: GraduationCap,
      title: 'Seguridad de Wallets',
      description: 'Protege tus activos digitales correctamente',
      color: 'from-purple-500 to-indigo-600',
      lessons: 4
    }
  ];

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">Centro Educativo</h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Aprende a identificar fraudes, analizar proyectos y proteger tus inversiones en criptomonedas
          </p>
        </div>

        {/* Cursos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {topics.map((topic, index) => {
            const Icon = topic.icon;
            return (
              <div 
                key={index}
                className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden hover:border-cyan-500/50 transition-all cursor-pointer group"
              >
                <div className={`h-2 bg-gradient-to-r ${topic.color}`}></div>
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${topic.color} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                        {topic.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {topic.description}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                    <span className="text-sm text-gray-400">
                      {topic.lessons} lecciones
                    </span>
                    <span className="px-4 py-2 bg-yellow-500/20 text-yellow-500 rounded-lg text-sm font-semibold">
                      Próximamente
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sección informativa */}
        <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/30 rounded-2xl p-8 mt-12">
          <div className="flex items-start gap-4">
            <BookOpen className="w-10 h-10 text-cyan-500 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-2xl font-bold text-white mb-4">¿Por qué es importante educarse?</h3>
              <div className="grid md:grid-cols-2 gap-6 text-gray-300">
                <div>
                  <h4 className="font-semibold text-white mb-2">📊 Estadísticas Alarmantes</h4>
                  <ul className="space-y-2 text-sm">
                    <li>• Más de $4.2 mil millones perdidos en estafas cripto anualmente</li>
                    <li>• 85% de inversores novatos son víctimas de fraudes</li>
                    <li>• Solo 12% verifica contratos antes de invertir</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-white mb-2">🎯 Nuestro Objetivo</h4>
                  <ul className="space-y-2 text-sm">
                    <li>• Enseñar a identificar proyectos fraudulentos</li>
                    <li>• Explicar métricas técnicas de forma simple</li>
                    <li>• Empoderar a usuarios con conocimiento práctico</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Education;