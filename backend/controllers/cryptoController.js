const coinGeckoService = require('../services/coinGeckoService');

exports.getTopCryptos = async (req, res) => {
  try {
    const { limit } = req.query;
    const cryptos = await coinGeckoService.getTopCryptos(limit);
    res.json({ success: true, data: cryptos });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getCryptoDetails = async (req, res) => {
  try {
    const { coinId } = req.params;
    const details = await coinGeckoService.getCryptoDetails(coinId);
    res.json({ success: true, data: details });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getMarketChart = async (req, res) => {
  try {
    const { coinId } = req.params;
    const { days } = req.query;
    const chart = await coinGeckoService.getMarketChart(coinId, days);
    res.json({ success: true, data: chart });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.searchCrypto = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ success: false, error: 'Query es requerido' });
    }
    const results = await coinGeckoService.searchCrypto(query);
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getGlobalData = async (req, res) => {
  try {
    const globalData = await coinGeckoService.getGlobalData();
    res.json({ success: true, data: globalData });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getTrending = async (req, res) => {
  try {
    const trending = await coinGeckoService.getTrending();
    res.json({ success: true, data: trending });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};