// src/pages/Analysis.jsx - VERSIÓN OSCURA CON EDUCACIÓN COMPLETA
import { useState } from 'react';
import { Search, AlertTriangle, Shield, Info, ExternalLink, TrendingUp, TrendingDown, DollarSign, BarChart3, Users, Code, Calendar, Activity } from 'lucide-react';
import axios from 'axios';

export default function Analysis() {
  const [cryptoInput, setCryptoInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysisData, setAnalysisData] = useState(null);
  const [showFraudEducation, setShowFraudEducation] = useState(true);

  const handleAnalysis = async (e) => {
    e.preventDefault();
    
    if (!cryptoInput.trim()) {
      setError('Por favor ingresa el nombre de una criptomoneda');
      return;
    }

    setLoading(true);
    setError('');
    setAnalysisData(null);
    setShowFraudEducation(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:3001/api/crypto/analyze',
        { cryptoIdentifier: cryptoInput },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setAnalysisData(response.data.data);
      } else {
        setError(response.data.error || 'Error al analizar la criptomoneda');
      }
    } catch (err) {
      console.error('Error al analizar:', err);
      setError(err.response?.data?.error || 'Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const getFraudTypeInfo = (type) => {
    const fraudTypes = {
      rugPull: {
        name: 'RUG PULL',
        emoji: '🏃💨',
        color: 'from-red-600 to-red-800',
        borderColor: 'border-red-500',
        bgColor: 'bg-red-900/20',
        description: 'Un Rug Pull ocurre cuando los desarrolladores de un proyecto abandonan súbitamente el mismo y retiran toda la liquidez, dejando a los inversores con tokens sin valor.',
        howItWorks: [
          '1. Los creadores lanzan un token atractivo con promesas de gran rendimiento',
          '2. Generan hype en redes sociales para atraer inversores',
          '3. Cuando hay suficiente liquidez acumulada, retiran TODO el dinero',
          '4. El precio colapsa a casi $0 en minutos',
          '5. Los inversores quedan con tokens invendibles'
        ],
        redFlags: [
          'Equipo anónimo o sin verificar',
          'Liquidez NO bloqueada (unlocked liquidity)',
          'Sin auditoría de código del contrato',
          'Promesas de rendimientos irreales',
          'Concentración alta de tokens en pocas wallets'
        ],
        protection: [
          '✅ Verifica si la liquidez está bloqueada (locked) por al menos 6 meses',
          '✅ Investiga el equipo - deben estar "doxxeados" (identidad pública)',
          '✅ Busca auditorías de seguridad por empresas reconocidas',
          '✅ Revisa la distribución de tokens - evita proyectos donde pocos tienen mucho',
          '✅ Desconfía de proyectos muy nuevos (<30 días) sin historial'
        ],
        realExample: 'Squid Game Token (2021): Los creadores robaron $3.38 millones en segundos. El token subió de $0.01 a $2,856 y colapsó a $0 cuando retiraron la liquidez.'
      },
      honeypot: {
        name: 'HONEYPOT',
        emoji: '🍯🪤',
        color: 'from-amber-600 to-amber-800',
        borderColor: 'border-amber-500',
        bgColor: 'bg-amber-900/20',
        description: 'Un Honeypot es un contrato inteligente malicioso que permite COMPRAR tokens pero BLOQUEA completamente las ventas. Es una trampa perfecta: ves tu inversión crecer pero NUNCA podrás vender.',
        howItWorks: [
          '1. El contrato tiene código oculto que bloquea las transferencias de venta',
          '2. Puedes comprar tokens sin problemas',
          '3. Ves el precio subir en tu wallet (parece rentable)',
          '4. Intentas vender pero la transacción SIEMPRE falla',
          '5. Tu dinero queda atrapado permanentemente'
        ],
        redFlags: [
          'Volumen de compras ALTO pero volumen de ventas casi CERO',
          'Precio sube constantemente sin correcciones',
          'Pocos holders pero muchas transacciones de compra',
          'Funciones sospechosas en el contrato: "enableTrading", "setMaxTx"',
          'Sin liquidez en DEX o liquidez extremadamente baja'
        ],
        protection: [
          '✅ SIEMPRE revisa el contrato en Etherscan/BscScan antes de comprar',
          '✅ Usa herramientas como Token Sniffer o Honeypot.is para verificar',
          '✅ Lee el código del contrato - busca funciones que bloqueen transferencias',
          '✅ Prueba con una cantidad MÍnima primero',
          '✅ Verifica que haya VENTAS exitosas recientes en el DEX'
        ],
        realExample: 'Muchos tokens en BSC y Ethereum son honeypots. Algunos permiten 1-2 ventas iniciales para generar confianza, luego bloquean todas las demás.'
      },
      pumpAndDump: {
        name: 'PUMP & DUMP',
        emoji: '📈📉',
        color: 'from-purple-600 to-purple-800',
        borderColor: 'border-purple-500',
        bgColor: 'bg-purple-900/20',
        description: 'Pump & Dump es una manipulación coordinada donde un grupo infla artificialmente el precio con publicidad masiva y FOMO, para luego vender todo y colapsar el precio.',
        howItWorks: [
          '1. Los organizadores acumulan tokens baratos antes del pump',
          '2. Lanzan campañas masivas: "🚀 TO THE MOON", "100x GUARANTEED"',
          '3. Usan bots, grupos de Telegram/Discord, influencers pagados',
          '4. FOMO masivo: el precio explota por la demanda artificial',
          '5. Los organizadores venden TODO en el pico, el precio colapsa',
          '6. Los inversores retail quedan atrapados con pérdidas del 80-95%'
        ],
        redFlags: [
          'Comunidad EXCESIVAMENTE entusiasta (🚀💎🙌 everywhere)',
          'Promesas de "1000x" o "próximo Bitcoin"',
          'Grupos de Telegram/Discord muy activos de repente',
          'Influencers sin experiencia promoviendo el token',
          'Volatilidad extrema: +100% en horas, luego -80%',
          'Volumen artificial: spikes masivos sin razón fundamental'
        ],
        protection: [
          '✅ Desconfía de comunidades con jerga exagerada (moon, lambo, diamond hands)',
          '✅ Analiza el volumen: si sube >200% sin noticias reales, es manipulación',
          '✅ Verifica la distribución de wallets - si hay "ballenas" con >5%, peligro',
          '✅ Investiga QUIÉN promueve el token - ¿tienen historial confiable?',
          '✅ Nunca inviertas por FOMO - si "ya es tarde", probablemente ES tarde'
        ],
        realExample: 'BitConnect (2018): Esquema Ponzi disfrazado de plataforma de trading. El token subió de $0.17 a $463, luego colapsó a $0 en semanas. Pérdidas: +$2 mil millones.'
      },
      washTrading: {
        name: 'WASH TRADING',
        emoji: '🔄💸',
        color: 'from-blue-600 to-blue-800',
        borderColor: 'border-blue-500',
        bgColor: 'bg-blue-900/20',
        description: 'Wash Trading es cuando los creadores generan volumen FALSO comprando y vendiendo entre sus propias wallets para simular demanda y actividad real del mercado.',
        howItWorks: [
          '1. Los creadores controlan múltiples wallets',
          '2. Compran y venden el mismo token entre ellas mismas',
          '3. El volumen de trading parece ALTO en CoinGecko/CMC',
          '4. Los inversores creen que hay interés real',
          '5. Cuando invierten dinero real, el precio colapsa por falta de demanda genuina'
        ],
        redFlags: [
          'Volumen de trading >150% del market cap',
          'Pocas wallets únicas pero volumen muy alto',
          'Mismo patrón de trading repetitivo (bots evidentes)',
          'Spread bid-ask muy amplio',
          'El precio no refleja el volumen (volumen alto pero precio estancado)'
        ],
        protection: [
          '✅ Calcula el ratio Volumen/Market Cap - óptimo es 10-50%',
          '✅ Verifica cuántas wallets únicas están operando',
          '✅ Analiza el patrón de trades - si es muy uniforme, son bots',
          '✅ Usa herramientas como Nansen para ver actividad de wallets reales',
          '✅ Compara con proyectos similares legítimos'
        ],
        realExample: 'Muchos tokens en exchanges pequeños inflan su volumen 10-20x para aparecer en rankings. El 90% del volumen es wash trading.'
      },
      ponzi: {
        name: 'ESQUEMA PONZI',
        emoji: '🎭💰',
        color: 'from-pink-600 to-pink-800',
        borderColor: 'border-pink-500',
        bgColor: 'bg-pink-900/20',
        description: 'Un Esquema Ponzi cripto promete rendimientos garantizados y paga a inversores antiguos con el dinero de nuevos inversores, no con ganancias reales. Colapsa cuando no entran suficientes víctimas nuevas.',
        howItWorks: [
          '1. Prometen rendimientos "garantizados" del 20-100% mensual',
          '2. Los primeros inversores reciben pagos puntuales (con dinero de nuevos)',
          '3. Estos primeros inversores dan testimonios positivos',
          '4. El esquema crece exponencialmente',
          '5. Cuando no entran suficientes inversores nuevos, colapsa',
          '6. Los últimos inversores (mayoría) pierden TODO'
        ],
        redFlags: [
          'Promesas de rendimientos "garantizados" (nada es garantizado)',
          'Rendimientos irreales: >20% mensual',
          'Sin modelo de negocio claro que genere ganancias',
          'Presión para reclutar más inversores (estructura piramidal)',
          'Equipo sin credenciales verificables',
          'Proyecto muy nuevo sin auditorías'
        ],
        protection: [
          '✅ SI PROMETEN RENDIMIENTOS GARANTIZADOS = ESTAFA 100%',
          '✅ Investiga DE DÓNDE vienen las ganancias - debe haber modelo de negocio real',
          '✅ Desconfía de rendimientos >10% anual (Bitcoin promedio: ~50% anual)',
          '✅ Si requieren reclutar gente, ES una pirámide',
          '✅ Verifica auditorías y transparencia en los contratos'
        ],
        realExample: 'OneCoin (2014-2017): Esquema Ponzi que recaudó $4 mil millones. No había blockchain real. Los fundadores están prófugos o en prisión.'
      }
    };
    return fraudTypes[type] || null;
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'Bajo': return 'text-green-400 bg-green-500/10 border-green-500/30';
      case 'Medio': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
      case 'Alto': return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      case 'Crítico': return 'text-red-400 bg-red-500/10 border-red-500/30';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
    }
  };

  const getRiskBgGradient = (level) => {
    switch (level) {
      case 'Bajo': return 'from-green-500 to-green-600';
      case 'Medio': return 'from-yellow-500 to-yellow-600';
      case 'Alto': return 'from-orange-500 to-orange-600';
      case 'Crítico': return 'from-red-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const formatNumber = (num) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  const formatPercent = (num) => {
    return `${num > 0 ? '+' : ''}${num.toFixed(2)}%`;
  };

  // Obtener imagen de la cripto de CoinGecko
  const getCryptoImage = () => {
    if (!analysisData?.symbol) return null;
    // CoinGecko usa el ID, pero podemos usar un API endpoint directo
    return `https://assets.coincap.io/assets/icons/${analysisData.symbol.toLowerCase()}@2x.png`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-black text-white mb-3 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            🔍 Análisis Inteligente de Criptomonedas
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Sistema de detección de fraudes con IA. Protege tu inversión antes de que sea tarde.
          </p>
        </div>

        {/* Search Form */}
        <div className="max-w-3xl mx-auto mb-8">
          <form onSubmit={handleAnalysis} className="bg-gray-800/50 backdrop-blur-xl rounded-2xl shadow-2xl p-6 border border-gray-700">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  value={cryptoInput}
                  onChange={(e) => setCryptoInput(e.target.value)}
                  placeholder="Ej: Bitcoin, Ethereum, Solana..."
                  className="w-full pl-12 pr-4 py-4 bg-gray-900/50 border border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-white placeholder-gray-500 text-lg"
                  disabled={loading}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-2xl hover:scale-105"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analizando...
                  </div>
                ) : (
                  'Analizar'
                )}
              </button>
            </div>
            
            {error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="text-red-400">{error}</div>
              </div>
            )}
          </form>
        </div>

        {/* Results */}
        {analysisData && (
          <div className="space-y-6">
            {/* ========================================== */}
            {/* MEGA BANNER DE FRAUDE - SIEMPRE VISIBLE */}
            {/* ========================================== */}
            {analysisData.fraudType && (
              <div className="relative">
                {/* Efecto de brillo pulsante alrededor */}
                <div className="absolute inset-0 bg-red-500/20 rounded-3xl blur-xl animate-pulse"></div>
                
                <div className={`relative bg-gradient-to-r ${getFraudTypeInfo(analysisData.fraudType.type)?.color} rounded-3xl shadow-[0_0_50px_rgba(255,0,0,0.5)] overflow-hidden border-4 ${getFraudTypeInfo(analysisData.fraudType.type)?.borderColor}`}>
                  <div className="p-10">
                    {/* ENCABEZADO GIGANTE */}
                    <div className="text-center mb-8 pb-8 border-b-4 border-white/20">
                      <div className="text-9xl mb-4 animate-bounce inline-block">
                        {getFraudTypeInfo(analysisData.fraudType.type)?.emoji}
                      </div>
                      <div className="text-2xl font-black uppercase tracking-widest text-white/90 mb-4 animate-pulse">
                        🚨🚨🚨 ADVERTENCIA DE ESTAFA DETECTADA 🚨🚨🚨
                      </div>
                      <h2 className="text-7xl md:text-8xl font-black text-white drop-shadow-2xl mb-4 tracking-tight">
                        TIPO: {getFraudTypeInfo(analysisData.fraudType.type)?.name}
                      </h2>
                      <div className="inline-block bg-black/50 backdrop-blur-sm rounded-2xl px-8 py-4 border-4 border-white/30">
                        <div className="text-white/90 text-lg mb-1">Nivel de Confianza</div>
                        <div className="text-6xl font-black text-white">
                          {analysisData.fraudType.confidence.toFixed(0)}%
                        </div>
                      </div>
                    </div>

                    {/* QUÉ ES ESTA ESTAFA - MUY DESTACADO */}
                    <div className="bg-black/60 backdrop-blur-md rounded-2xl p-8 mb-6 border-4 border-white/20 shadow-2xl">
                      <h3 className="text-4xl font-black text-white mb-6 flex items-center gap-3 border-b-2 border-white/20 pb-4">
                        <Info className="w-10 h-10" />
                        📚 ¿QUÉ ES ESTE TIPO DE ESTAFA?
                      </h3>
                      <p className="text-white text-2xl leading-relaxed font-medium">
                        {getFraudTypeInfo(analysisData.fraudType.type)?.description}
                      </p>
                    </div>

                    {/* CÓMO FUNCIONA - PASO A PASO */}
                    <div className="bg-black/60 backdrop-blur-md rounded-2xl p-8 mb-6 border-4 border-yellow-500/40 shadow-2xl">
                      <h3 className="text-4xl font-black text-white mb-6 border-b-2 border-yellow-500/30 pb-4">
                        🎯 CÓMO FUNCIONA ESTA ESTAFA (PASO A PASO):
                      </h3>
                      <div className="space-y-4">
                        {getFraudTypeInfo(analysisData.fraudType.type)?.howItWorks.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-5 bg-black/40 rounded-xl p-5 border-2 border-yellow-500/20 hover:border-yellow-500/50 transition-all">
                            <div className="bg-yellow-500 text-black rounded-full w-12 h-12 flex items-center justify-center font-black text-xl flex-shrink-0">
                              {idx + 1}
                            </div>
                            <div className="flex-1 text-white text-xl leading-relaxed">{step}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* SEÑALES DE ALERTA - MUY VISIBLE */}
                    <div className="bg-red-900/70 backdrop-blur-md rounded-2xl p-8 mb-6 border-4 border-red-400 shadow-2xl">
                      <h3 className="text-4xl font-black text-white mb-6 flex items-center gap-3 border-b-2 border-red-400 pb-4">
                        <AlertTriangle className="w-10 h-10 animate-pulse" />
                        🚩 SEÑALES DE ALERTA (RED FLAGS):
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {getFraudTypeInfo(analysisData.fraudType.type)?.redFlags.map((flag, idx) => (
                          <div key={idx} className="flex items-start gap-4 bg-black/50 rounded-xl p-5 border-2 border-red-400/50 hover:border-red-400 transition-all">
                            <span className="text-red-400 text-3xl flex-shrink-0">⚠️</span>
                            <span className="text-white text-lg leading-relaxed">{flag}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* CÓMO PROTEGERTE - MUY DESTACADO */}
                    <div className="bg-green-900/50 backdrop-blur-md rounded-2xl p-8 mb-6 border-4 border-green-500/50 shadow-2xl">
                      <h3 className="text-4xl font-black text-white mb-6 flex items-center gap-3 border-b-2 border-green-500/30 pb-4">
                        <Shield className="w-10 h-10" />
                        🛡️ CÓMO PROTEGERTE DE ESTA ESTAFA:
                      </h3>
                      <div className="space-y-4">
                        {getFraudTypeInfo(analysisData.fraudType.type)?.protection.map((tip, idx) => (
                          <div key={idx} className="flex items-start gap-4 bg-black/40 rounded-xl p-5 border-2 border-green-500/30 hover:border-green-500/70 transition-all">
                            <span className="text-green-400 text-3xl flex-shrink-0 font-black">✓</span>
                            <span className="text-white text-xl leading-relaxed">{tip}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* EJEMPLO REAL - DESTACADO */}
                    <div className="bg-yellow-900/50 backdrop-blur-md rounded-2xl p-8 mb-6 border-4 border-yellow-500/50 shadow-2xl">
                      <h3 className="text-4xl font-black text-white mb-6 border-b-2 border-yellow-500/30 pb-4">
                        📰 EJEMPLO REAL DE ESTA ESTAFA:
                      </h3>
                      <p className="text-yellow-50 text-2xl leading-relaxed font-medium">
                        {getFraudTypeInfo(analysisData.fraudType.type)?.realExample}
                      </p>
                    </div>

                    {/* INDICADORES ESPECÍFICOS DETECTADOS */}
                    <div className="bg-black/60 backdrop-blur-md rounded-2xl p-8 border-4 border-white/20 shadow-2xl">
                      <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3 border-b-2 border-white/20 pb-4">
                        🔍 POR QUÉ DETECTAMOS ESTO EN {analysisData.name.toUpperCase()}:
                      </h3>
                      <div className="space-y-4">
                        {analysisData.fraudType.reasoning.map((reason, idx) => (
                          <div key={idx} className="flex items-start gap-4 bg-red-900/40 rounded-xl p-5 border-2 border-red-500/50">
                            <div className="bg-red-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-black text-lg flex-shrink-0">
                              {idx + 1}
                            </div>
                            <div className="text-white text-xl leading-relaxed flex-1">{reason}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Crypto Header con imagen */}
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl shadow-2xl p-8 border border-gray-700">
              <div className="flex items-center gap-6 mb-6">
                {/* Imagen de la cripto */}
                <div className="w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden border-4 border-gray-600 shadow-xl">
                  <img 
                    src={getCryptoImage()} 
                    alt={analysisData.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = `https://ui-avatars.com/api/?name=${analysisData.symbol}&size=96&background=random`;
                    }}
                  />
                </div>

                <div className="flex-1">
                  <h2 className="text-4xl font-black text-white mb-2">
                    {analysisData.name}
                  </h2>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl text-gray-400 font-mono">
                      {analysisData.symbol}
                    </span>
                    {analysisData.blockchain && analysisData.blockchain !== 'N/A' && (
                      <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-lg text-sm font-semibold border border-blue-500/30">
                        {analysisData.blockchain}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-4xl font-black text-white mb-2">
                    ${analysisData.price.toLocaleString('en-US', { 
                      minimumFractionDigits: 2,
                      maximumFractionDigits: analysisData.price < 1 ? 6 : 2 
                    })}
                  </div>
                  <div className={`text-lg font-bold flex items-center gap-2 justify-end ${analysisData.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {analysisData.priceChange24h >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                    {formatPercent(analysisData.priceChange24h)} (24h)
                  </div>
                </div>
              </div>

              {/* Score Bar */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-lg font-bold text-gray-300">Puntuación de Confianza</span>
                  <span className={`text-3xl font-black ${analysisData.riskScore >= 80 ? 'text-green-400' : analysisData.riskScore >= 60 ? 'text-yellow-400' : analysisData.riskScore >= 40 ? 'text-orange-400' : 'text-red-400'}`}>
                    {analysisData.riskScore}/100
                  </span>
                </div>
                <div className="h-6 bg-gray-700 rounded-full overflow-hidden shadow-inner">
                  <div
                    className={`h-full bg-gradient-to-r ${getRiskBgGradient(analysisData.riskLevel)} transition-all duration-1000 ease-out shadow-lg`}
                    style={{ width: `${analysisData.riskScore}%` }}
                  />
                </div>
                <div className="flex justify-between mt-2 text-sm text-gray-500">
                  <span>0 - Alto Riesgo</span>
                  <span>100 - Bajo Riesgo</span>
                </div>
              </div>

              <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-xl border-2 font-bold text-lg ${getRiskColor(analysisData.riskLevel)}`}>
                {analysisData.riskLevel === 'Crítico' && <AlertTriangle className="w-6 h-6 animate-pulse" />}
                Nivel de Riesgo: {analysisData.riskLevel}
              </div>
            </div>

            {/* Market Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700 hover:border-blue-500/50 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <DollarSign className="w-6 h-6 text-blue-400" />
                  <span className="text-sm text-gray-400 font-semibold">Market Cap</span>
                </div>
                <div className="text-3xl font-black text-white mb-1">
                  {formatNumber(analysisData.marketCap)}
                </div>
                {analysisData.advancedMetrics?.marketCapCategory && (
                  <div className="text-xs text-gray-500 font-semibold">
                    {analysisData.advancedMetrics.marketCapCategory}
                  </div>
                )}
              </div>

              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700 hover:border-green-500/50 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <BarChart3 className="w-6 h-6 text-green-400" />
                  <span className="text-sm text-gray-400 font-semibold">Volumen 24h</span>
                </div>
                <div className="text-3xl font-black text-white mb-1">
                  {formatNumber(analysisData.volume24h)}
                </div>
                {analysisData.advancedMetrics?.volumeToMarketCapRatio && (
                  <div className="text-xs text-gray-500 font-semibold">
                    Ratio: {analysisData.advancedMetrics.volumeToMarketCapRatio}
                  </div>
                )}
              </div>

              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700 hover:border-purple-500/50 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <Activity className="w-6 h-6 text-purple-400" />
                  <span className="text-sm text-gray-400 font-semibold">Suministro</span>
                </div>
                <div className="text-3xl font-black text-white mb-1">
                  {(analysisData.circulatingSupply / 1e6).toFixed(2)}M
                </div>
                {analysisData.advancedMetrics?.circulatingSupplyRatio && (
                  <div className="text-xs text-gray-500 font-semibold">
                    {analysisData.advancedMetrics.circulatingSupplyRatio} del total
                  </div>
                )}
              </div>

              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700 hover:border-orange-500/50 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <Calendar className="w-6 h-6 text-orange-400" />
                  <span className="text-sm text-gray-400 font-semibold">Edad</span>
                </div>
                <div className="text-3xl font-black text-white mb-1">
                  {analysisData.advancedMetrics?.projectAge || 'N/A'}
                </div>
                {analysisData.genesisDate && (
                  <div className="text-xs text-gray-500 font-semibold">
                    {new Date(analysisData.genesisDate).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            {/* Community & Development */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-6 h-6 text-blue-400" />
                  <h3 className="text-xl font-bold text-white">Comunidad</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-gray-300">
                    <span>Twitter</span>
                    <span className="font-bold text-white">
                      {analysisData.community.twitterFollowers.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-gray-300">
                    <span>Reddit</span>
                    <span className="font-bold text-white">
                      {analysisData.community.redditSubscribers.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-gray-300">
                    <span>Telegram</span>
                    <span className="font-bold text-white">
                      {analysisData.community.telegramUsers.toLocaleString()}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-gray-700">
                    <div className="flex justify-between items-center">
                      <span className="text-white font-bold">Total</span>
                      <span className="font-black text-blue-400 text-xl">
                        {(analysisData.community.twitterFollowers + 
                          analysisData.community.redditSubscribers + 
                          analysisData.community.telegramUsers).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700">
                <div className="flex items-center gap-3 mb-4">
                  <Code className="w-6 h-6 text-purple-400" />
                  <h3 className="text-xl font-bold text-white">Desarrollo</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-gray-300">
                    <span>GitHub Stars</span>
                    <span className="font-bold text-white">
                      {analysisData.development.githubStars.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-gray-300">
                    <span>Commits (4 sem)</span>
                    <span className="font-bold text-white">
                      {analysisData.development.githubCommits4Weeks}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-gray-300">
                    <span>Forks</span>
                    <span className="font-bold text-white">
                      {analysisData.development.githubForks.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-gray-300">
                    <span>Issues</span>
                    <span className="font-bold text-white">
                      {analysisData.development.githubIssues}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Risk Factors */}
            {analysisData.riskFactors && analysisData.riskFactors.length > 0 && (
              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-orange-400" />
                  Factores de Riesgo Detectados
                </h3>
                <div className="space-y-3">
                  {analysisData.riskFactors.map((factor, idx) => {
                    const icon = factor.type === 'critical' ? '🔴' : 
                                 factor.type === 'high' ? '🟠' : 
                                 factor.type === 'medium' ? '🟡' : '🟢';
                    const bgColor = factor.type === 'critical' ? 'bg-red-500/10 border-red-500/30' :
                                    factor.type === 'high' ? 'bg-orange-500/10 border-orange-500/30' :
                                    factor.type === 'medium' ? 'bg-yellow-500/10 border-yellow-500/30' :
                                    'bg-green-500/10 border-green-500/30';
                    return (
                      <div key={idx} className={`p-4 rounded-xl border-2 ${bgColor}`}>
                        <div className="flex items-start gap-3">
                          <span className="text-3xl">{icon}</span>
                          <div className="flex-1">
                            <div className="font-bold text-white text-lg">{factor.message}</div>
                            {factor.detail && (
                              <div className="text-sm text-gray-400 mt-2">{factor.detail}</div>
                            )}
                            {factor.impact !== undefined && (
                              <div className="text-xs text-gray-500 mt-1 font-semibold">
                                Impacto: {factor.impact} puntos
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Explicación Detallada - MEJORADA Y EDUCATIVA */}
            {analysisData.explanation && (
              <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-2xl shadow-2xl p-8 border-2 border-gray-700">
                <div className="flex items-center gap-4 mb-6 pb-4 border-b-2 border-gray-700">
                  <div className="bg-blue-500/20 p-4 rounded-xl border-2 border-blue-500/30">
                    <Info className="w-8 h-8 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white">
                      📊 Análisis Técnico Detallado
                    </h3>
                    <p className="text-gray-400 text-sm mt-1">
                      Entendiendo los números detrás de la evaluación
                    </p>
                  </div>
                </div>

                {/* Parsear y mostrar la explicación de forma estructurada */}
                <div className="space-y-6">
                  {analysisData.explanation.split('\n\n').map((section, idx) => {
                    // Detectar si es un título (empieza con ** o tiene emojis)
                    const isTitle = section.includes('**') || /^[📊📈👥💻📅⚠️]/.test(section);
                    
                    if (isTitle) {
                      // Limpiar markdown y mostrar como título
                      const cleanTitle = section.replace(/\*\*/g, '').trim();
                      return (
                        <div key={idx} className="bg-blue-500/10 rounded-xl p-5 border-l-4 border-blue-500">
                          <h4 className="text-xl font-bold text-blue-300">
                            {cleanTitle}
                          </h4>
                        </div>
                      );
                    }
                    
                    // Si contiene bullets (•) o líneas con →
                    if (section.includes('•') || section.includes('→')) {
                      const lines = section.split('\n').filter(l => l.trim());
                      return (
                        <div key={idx} className="space-y-2 bg-gray-800/50 rounded-xl p-5 border border-gray-700">
                          {lines.map((line, lineIdx) => {
                            const isIndented = line.includes('→');
                            const icon = isIndented ? '→' : line.includes('🔴') ? '🔴' : 
                                        line.includes('🟠') ? '🟠' : 
                                        line.includes('🟡') ? '🟡' : 
                                        line.includes('🟢') ? '🟢' : '•';
                            
                            const cleanLine = line.replace(/^[•→]/, '').trim();
                            
                            return (
                              <div key={lineIdx} className={`flex items-start gap-3 ${isIndented ? 'ml-6' : ''}`}>
                                <span className="text-blue-400 flex-shrink-0 mt-1">{icon}</span>
                                <span className="text-gray-300 leading-relaxed">{cleanLine}</span>
                              </div>
                            );
                          })}
                        </div>
                      );
                    }
                    
                    // Texto normal
                    return (
                      <div key={idx} className="text-gray-300 leading-relaxed text-lg bg-gray-900/30 rounded-xl p-5 border border-gray-800">
                        {section}
                      </div>
                    );
                  })}
                </div>

                {/* Nota educativa al final */}
                <div className="mt-8 bg-gradient-to-r from-yellow-900/30 to-orange-900/30 rounded-xl p-6 border-2 border-yellow-500/30">
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">💡</div>
                    <div>
                      <h4 className="text-xl font-bold text-yellow-300 mb-2">
                        ¿Cómo interpretar estos datos?
                      </h4>
                      <p className="text-yellow-100 leading-relaxed">
                        Los indicadores arriba comparan <strong>{analysisData.name}</strong> con proyectos 
                        establecidos como Bitcoin y Ethereum. Valores muy por debajo de estos proyectos 
                        pueden indicar riesgo, especialmente si se combinan con otros factores negativos. 
                        <span className="text-yellow-300 font-semibold"> Ningún indicador por sí solo determina 
                        si un proyecto es estafa</span> - es la combinación de múltiples señales lo que 
                        aumenta el riesgo.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Contract Info */}
            {analysisData.contractAddress && analysisData.contractAddress !== 'N/A' && (
              <div className="bg-gray-800/50 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-gray-700">
                <h3 className="text-xl font-bold text-white mb-4">Información del Contrato</h3>
                <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm break-all">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <span className="text-gray-300">{analysisData.contractAddress}</span>
                    {analysisData.blockchain === 'ethereum' && (
                      <a
                        href={`https://etherscan.io/address/${analysisData.contractAddress}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-sans whitespace-nowrap bg-blue-500/10 px-4 py-2 rounded-lg border border-blue-500/30 hover:border-blue-400 transition-all"
                      >
                        Ver en Etherscan
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Website */}
            {analysisData.website && (
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-xl p-6 border-2 border-blue-400">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">Sitio Web Oficial</h3>
                    <p className="text-blue-100 text-sm">
                      Verifica siempre la autenticidad antes de invertir
                    </p>
                  </div>
                  <a
                    href={analysisData.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white text-blue-600 px-6 py-3 rounded-lg font-bold hover:bg-blue-50 transition-colors flex items-center gap-2 shadow-lg"
                  >
                    Visitar
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Educational Note */}
        {!analysisData && !loading && (
          <div className="max-w-3xl mx-auto bg-blue-500/10 border-2 border-blue-500/30 rounded-2xl p-6 backdrop-blur-xl">
            <div className="flex items-start gap-4">
              <Info className="w-8 h-8 text-blue-400 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-2xl font-bold text-blue-400 mb-3">
                  💡 Nota Educativa
                </h3>
                <p className="text-gray-300 leading-relaxed text-lg">
                  Esta herramienta utiliza inteligencia artificial para analizar criptomonedas y detectar
                  patrones de fraude comunes. <strong className="text-white">NO es asesoría financiera</strong>. 
                  Los resultados son educativos y deben complementarse con tu propia investigación. 
                  <span className="text-yellow-400 font-bold"> Siempre verifica múltiples fuentes antes de invertir.</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}