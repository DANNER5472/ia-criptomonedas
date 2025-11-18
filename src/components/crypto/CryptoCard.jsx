import { TrendingUp, TrendingDown } from 'lucide-react';

function CryptoCard({ crypto }) {
  const priceChange = crypto.price_change_percentage_24h || 0;
  const isPositive = priceChange >= 0;

  const formatPrice = (price) => {
    if (price >= 1) {
      return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `$${price.toFixed(6)}`;
  };

  const formatMarketCap = (cap) => {
    if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)}T`;
    if (cap >= 1e9) return `$${(cap / 1e9).toFixed(2)}B`;
    if (cap >= 1e6) return `$${(cap / 1e6).toFixed(2)}M`;
    return `$${cap.toLocaleString()}`;
  };

  return (
    <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700 hover:border-cyan-500 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/20">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <img 
            src={crypto.image} 
            alt={crypto.name}
            className="w-12 h-12 rounded-full"
          />
          <div>
            <h3 className="text-white font-bold text-lg">{crypto.name}</h3>
            <p className="text-gray-400 text-sm uppercase">{crypto.symbol}</p>
          </div>
        </div>
        <span className="text-gray-500 text-sm">#{crypto.market_cap_rank}</span>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-gray-400 text-sm">Precio</p>
          <p className="text-white text-2xl font-bold">{formatPrice(crypto.current_price)}</p>
        </div>

        <div className="flex items-center gap-2">
          {isPositive ? (
            <TrendingUp className="w-5 h-5 text-green-500" />
          ) : (
            <TrendingDown className="w-5 h-5 text-red-500" />
          )}
          <span className={`font-semibold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {isPositive ? '+' : ''}{priceChange.toFixed(2)}%
          </span>
          <span className="text-gray-400 text-sm">24h</span>
        </div>

        <div className="pt-3 border-t border-gray-700">
          <div className="flex justify-between items-center">
            <span className="text-gray-400 text-sm">Market Cap</span>
            <span className="text-white font-semibold">{formatMarketCap(crypto.market_cap)}</span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-gray-400 text-sm">Volumen 24h</span>
            <span className="text-white font-semibold">{formatMarketCap(crypto.total_volume)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CryptoCard;