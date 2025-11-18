import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Activity, Shield, Search } from 'lucide-react';
import { cryptoService } from '../services/cryptoService';
import CryptoCard from '../components/crypto/CryptoCard';

function Dashboard() {
  const [cryptos, setCryptos] = useState([]);
  const [globalData, setGlobalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const topCryptosResponse = await cryptoService.getTopCryptos(50);
      setCryptos(topCryptosResponse.data);

      const globalResponse = await cryptoService.getGlobalData();
      setGlobalData(globalResponse.data);

      setError(null);
    } catch (err) {
      console.error('Error al cargar dashboard:', err);
      setError('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
  };

  const filteredCryptos = cryptos.filter(crypto => 
    crypto.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    crypto.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500 mx-auto"></div>
          <p className="text-white mt-4 text-lg">Cargando datos del mercado...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header con búsqueda */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Market Overview</h1>
            <p className="text-gray-400">Análisis en tiempo real del mercado de criptomonedas</p>
          </div>
          
          {/* Buscador */}
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar criptomoneda..."
              className="w-full bg-gray-900 text-white pl-10 pr-4 py-3 rounded-xl border border-gray-800 focus:border-cyan-500 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Estadísticas Globales */}
        {globalData && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-cyan-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-10 h-10 opacity-90" />
                <span className="text-sm opacity-90 font-semibold">Total Market</span>
              </div>
              <p className="text-3xl font-bold mb-2">
                {formatNumber(globalData.total_market_cap.usd)}
              </p>
              <p className="text-sm opacity-90">Market Cap Global</p>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-purple-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <Activity className="w-10 h-10 opacity-90" />
                <span className="text-sm opacity-90 font-semibold">24h Volume</span>
              </div>
              <p className="text-3xl font-bold mb-2">
                {formatNumber(globalData.total_volume.usd)}
              </p>
              <p className="text-sm opacity-90">Volumen Total</p>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-green-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="w-10 h-10 opacity-90" />
                <span className="text-sm opacity-90 font-semibold">BTC Dominance</span>
              </div>
              <p className="text-3xl font-bold mb-2">
                {globalData.market_cap_percentage.btc.toFixed(1)}%
              </p>
              <p className="text-sm opacity-90">Bitcoin Dominance</p>
            </div>

            <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-orange-500/50 transition-all">
              <div className="flex items-center justify-between mb-4">
                <Shield className="w-10 h-10 opacity-90" />
                <span className="text-sm opacity-90 font-semibold">Active Coins</span>
              </div>
              <p className="text-3xl font-bold mb-2">
                {globalData.active_cryptocurrencies.toLocaleString()}
              </p>
              <p className="text-sm opacity-90">Criptomonedas Activas</p>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 rounded-xl p-4">
            <p className="text-red-500">{error}</p>
          </div>
        )}

        {/* Lista de Criptomonedas */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">
              Top Criptomonedas {searchTerm && `(${filteredCryptos.length} resultados)`}
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCryptos.slice(0, 12).map((crypto) => (
              <CryptoCard key={crypto.id} crypto={crypto} />
            ))}
          </div>

          {filteredCryptos.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-400 text-lg">No se encontraron resultados para "{searchTerm}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;