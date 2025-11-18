// services/blockchainAnalyzer.js - VERSIÓN COMPLETA CON ANÁLISIS REAL
const axios = require('axios');

// ==================== CACHE SYSTEM ====================
const cache = new Map();
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutos (aumentado para evitar rate limiting)

function getCachedData(key, fetchFunction) {
  return new Promise(async (resolve, reject) => {
    try {
      const cached = cache.get(key);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return resolve(cached.data);
      }
      
      const data = await fetchFunction();
      cache.set(key, { data, timestamp: Date.now() });
      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
}

// ==================== API WRAPPERS ====================

async function fetchCoinGeckoData(cryptoIdentifier) {
  try {
    // Buscar el coin ID con retry
    const searchUrl = `https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(cryptoIdentifier)}`;
    const searchData = await getCachedData(`search_${cryptoIdentifier}`, async () => {
      const response = await fetchWithRetry(searchUrl);
      return response.data;
    });

    if (!searchData.coins || searchData.coins.length === 0) {
      throw new Error('Criptomoneda no encontrada');
    }

    const coinId = searchData.coins[0].id;
    
    // Obtener datos completos con retry
    const coinUrl = `https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=true&market_data=true&community_data=true&developer_data=true&sparkline=false`;
    
    const coinData = await getCachedData(`coin_${coinId}`, async () => {
      const response = await fetchWithRetry(coinUrl);
      return response.data;
    });

    return coinData;
  } catch (error) {
    throw new Error(`Error en CoinGecko: ${error.message}`);
  }
}

// Función helper para retry con exponential backoff
async function fetchWithRetry(url, retries = 3, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await axios.get(url);
      return response;
    } catch (error) {
      if (error.response?.status === 429) {
        // Rate limit - esperar y reintentar
        if (i < retries - 1) {
          const waitTime = delay * Math.pow(2, i); // Exponential backoff
          console.log(`⏳ Rate limit detectado. Esperando ${waitTime/1000}s antes de reintentar...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
      }
      throw error;
    }
  }
  throw new Error('Máximo de reintentos alcanzado');
}

async function fetchEtherscanData(contractAddress) {
  if (!contractAddress || contractAddress === 'N/A') {
    return null;
  }

  try {
    // API KEY gratuita de Etherscan (puedes obtener la tuya en etherscan.io)
    const ETHERSCAN_API_KEY = 'YourApiKeyToken'; // Reemplazar con tu API key
    
    const url = `https://api.etherscan.io/api?module=token&action=tokeninfo&contractaddress=${contractAddress}&apikey=${ETHERSCAN_API_KEY}`;
    
    const data = await getCachedData(`etherscan_${contractAddress}`, async () => {
      const response = await axios.get(url);
      return response.data;
    });

    return data.result?.[0] || null;
  } catch (error) {
    console.log('Error en Etherscan (opcional):', error.message);
    return null;
  }
}

async function fetchDexScreenerData(contractAddress, blockchain = 'ethereum') {
  if (!contractAddress || contractAddress === 'N/A') {
    return null;
  }

  try {
    const url = `https://api.dexscreener.com/latest/dex/tokens/${contractAddress}`;
    
    const data = await getCachedData(`dexscreener_${contractAddress}`, async () => {
      const response = await axios.get(url);
      return response.data;
    });

    return data.pairs || [];
  } catch (error) {
    console.log('Error en DexScreener (opcional):', error.message);
    return [];
  }
}

// ==================== FUNCIÓN PRINCIPAL ====================

async function analyzeCryptocurrency(cryptoIdentifier) {
  try {
    console.log(`\n🔍 Analizando: ${cryptoIdentifier}...`);
    
    // 1. OBTENER DATOS DE COINGECKO (Principal)
    const coinData = await fetchCoinGeckoData(cryptoIdentifier);
    console.log(`✅ Datos de CoinGecko obtenidos para: ${coinData.name}`);

    // 2. EXTRAER INFORMACIÓN BÁSICA
    const basicInfo = extractBasicInfo(coinData);
    
    // 3. OBTENER DATOS ADICIONALES DE BLOCKCHAIN
    let etherscanData = null;
    let dexScreenerData = null;
    
    if (basicInfo.contractAddress && basicInfo.contractAddress !== 'N/A') {
      console.log(`🔗 Obteniendo datos on-chain para contrato: ${basicInfo.contractAddress}`);
      
      // Etherscan (si es Ethereum)
      if (basicInfo.blockchain === 'ethereum' || !basicInfo.blockchain) {
        etherscanData = await fetchEtherscanData(basicInfo.contractAddress);
        if (etherscanData) {
          console.log(`✅ Datos de Etherscan obtenidos`);
        }
      }
      
      // DexScreener (para todos los contratos)
      dexScreenerData = await fetchDexScreenerData(basicInfo.contractAddress, basicInfo.blockchain);
      if (dexScreenerData && dexScreenerData.length > 0) {
        console.log(`✅ Datos de DexScreener obtenidos (${dexScreenerData.length} pares)`);
      }
    }

    // 4. ANÁLISIS COMPLETO DE RIESGO
    console.log(`🧠 Ejecutando análisis de riesgo con IA...`);
    const riskAnalysis = performComprehensiveRiskAnalysis(
      coinData,
      basicInfo,
      etherscanData,
      dexScreenerData
    );

    console.log(`✅ Análisis completado: Score ${riskAnalysis.score}/100 - Riesgo ${riskAnalysis.level}`);
    if (riskAnalysis.fraudType) {
      console.log(`⚠️  FRAUDE DETECTADO: ${riskAnalysis.fraudType.type.toUpperCase()} (Confianza: ${riskAnalysis.fraudType.confidence}%)`);
    }

    return {
      success: true,
      data: {
        ...basicInfo,
        riskScore: riskAnalysis.score,
        riskLevel: riskAnalysis.level,
        riskFactors: riskAnalysis.factors,
        fraudType: riskAnalysis.fraudType,
        explanation: riskAnalysis.explanation,
        advancedMetrics: riskAnalysis.advancedMetrics,
        onChainData: {
          etherscan: etherscanData,
          dexScreener: dexScreenerData
        }
      }
    };

  } catch (error) {
    console.error('❌ Error en analyzeCryptocurrency:', error.message);
    return {
      success: false,
      error: error.message || 'Error al analizar la criptomoneda'
    };
  }
}

// ==================== EXTRACCIÓN DE INFO BÁSICA ====================

function extractBasicInfo(coinData) {
  const marketData = coinData.market_data || {};
  const communityData = coinData.community_data || {};
  const developerData = coinData.developer_data || {};
  
  // Determinar blockchain y dirección de contrato
  let blockchain = coinData.asset_platform_id || 'N/A';
  let contractAddress = null;
  
  if (coinData.platforms) {
    const platformKeys = Object.keys(coinData.platforms);
    if (platformKeys.length > 0) {
      blockchain = platformKeys[0];
      contractAddress = coinData.platforms[blockchain];
    }
  }
  
  if (!contractAddress && coinData.contract_address) {
    contractAddress = coinData.contract_address;
  }

  return {
    name: coinData.name,
    symbol: coinData.symbol?.toUpperCase(),
    price: marketData.current_price?.usd || 0,
    marketCap: marketData.market_cap?.usd || 0,
    volume24h: marketData.total_volume?.usd || 0,
    priceChange24h: marketData.price_change_percentage_24h || 0,
    priceChange7d: marketData.price_change_percentage_7d || 0,
    priceChange30d: marketData.price_change_percentage_30d || 0,
    
    circulatingSupply: marketData.circulating_supply || 0,
    totalSupply: marketData.total_supply || 0,
    maxSupply: marketData.max_supply || null,
    
    ath: marketData.ath?.usd || 0,
    athChangePercentage: marketData.ath_change_percentage?.usd || 0,
    athDate: marketData.ath_date?.usd || null,
    
    atl: marketData.atl?.usd || 0,
    atlChangePercentage: marketData.atl_change_percentage?.usd || 0,
    atlDate: marketData.atl_date?.usd || null,
    
    community: {
      twitterFollowers: communityData.twitter_followers || 0,
      redditSubscribers: communityData.reddit_subscribers || 0,
      redditActiveAccounts: communityData.reddit_average_posts_48h || 0,
      telegramUsers: communityData.telegram_channel_user_count || 0,
      facebookLikes: communityData.facebook_likes || 0
    },
    
    development: {
      githubStars: developerData.stars || 0,
      githubForks: developerData.forks || 0,
      githubSubscribers: developerData.subscribers || 0,
      githubCommits4Weeks: developerData.commit_count_4_weeks || 0,
      githubIssues: developerData.total_issues || 0,
      githubPullRequests: developerData.pull_requests_merged || 0
    },
    
    genesisDate: coinData.genesis_date,
    description: coinData.description?.es || coinData.description?.en || '',
    website: coinData.links?.homepage?.[0] || '',
    blockchain: blockchain,
    contractAddress: contractAddress,
    
    tickers: coinData.tickers?.slice(0, 10) || [], // Top 10 exchanges
  };
}

// ==================== ANÁLISIS COMPLETO DE RIESGO ====================

function performComprehensiveRiskAnalysis(coinData, basicInfo, etherscanData, dexScreenerData) {
  const factors = [];
  let score = 100;
  
  // Sistema de detección de fraudes
  const fraudIndicators = {
    rugPull: { points: 0, indicators: [] },
    honeypot: { points: 0, indicators: [] },
    pumpAndDump: { points: 0, indicators: [] },
    washTrading: { points: 0, indicators: [] },
    ponzi: { points: 0, indicators: [] }
  };

  const advancedMetrics = {};

  // ==================== 1. ANÁLISIS DE MARKET CAP ====================
  const marketCap = basicInfo.marketCap;
  
  if (marketCap < 100000) {
    score -= 30;
    factors.push({
      type: 'critical',
      message: `Market cap extremadamente bajo ($${(marketCap / 1000).toFixed(1)}k)`,
      impact: -30,
      detail: 'Proyectos con menos de $100k son altamente especulativos y riesgosos'
    });
    fraudIndicators.rugPull.points += 3;
    fraudIndicators.rugPull.indicators.push(`Market cap microscópico: $${(marketCap / 1000).toFixed(1)}k`);
    fraudIndicators.ponzi.points += 2;
    fraudIndicators.ponzi.indicators.push('Tamaño de proyecto típico de esquemas piramidales');
  } else if (marketCap < 1000000) {
    score -= 20;
    factors.push({
      type: 'critical',
      message: `Market cap muy bajo ($${(marketCap / 1000).toFixed(0)}k)`,
      impact: -20,
      detail: 'Alto riesgo de manipulación de precio'
    });
    fraudIndicators.rugPull.points += 2;
    fraudIndicators.rugPull.indicators.push(`Market cap bajo: $${(marketCap / 1000).toFixed(0)}k`);
  } else if (marketCap < 10000000) {
    score -= 12;
    factors.push({
      type: 'high',
      message: `Market cap bajo ($${(marketCap / 1000000).toFixed(2)}M)`,
      impact: -12,
      detail: 'Proyecto pequeño con riesgo elevado'
    });
    fraudIndicators.rugPull.points += 1;
    fraudIndicators.rugPull.indicators.push(`Market cap limitado: $${(marketCap / 1000000).toFixed(2)}M`);
  } else if (marketCap > 1000000000) {
    factors.push({
      type: 'positive',
      message: `Market cap sólido ($${(marketCap / 1000000000).toFixed(2)}B)`,
      impact: 0,
      detail: 'Proyecto establecido con capitalización significativa'
    });
  }

  advancedMetrics.marketCapCategory = marketCap > 10000000000 ? 'Large Cap' :
                                       marketCap > 1000000000 ? 'Mid Cap' :
                                       marketCap > 100000000 ? 'Small Cap' :
                                       marketCap > 10000000 ? 'Micro Cap' : 'Nano Cap';

  // ==================== 2. ANÁLISIS VOLUMEN/MARKET CAP ====================
  const volume24h = basicInfo.volume24h;
  const volumeRatio = marketCap > 0 ? volume24h / marketCap : 0;
  
  advancedMetrics.volumeToMarketCapRatio = (volumeRatio * 100).toFixed(2) + '%';
  
  if (volumeRatio > 2.0) {
    score -= 30;
    factors.push({
      type: 'critical',
      message: `⚠️ VOLUMEN SOSPECHOSO: ${(volumeRatio * 100).toFixed(0)}% del market cap`,
      impact: -30,
      detail: 'Volumen > 200% del market cap indica wash trading o manipulación'
    });
    fraudIndicators.washTrading.points += 8;
    fraudIndicators.washTrading.indicators.push(`Volumen artificial extremo: ${(volumeRatio * 100).toFixed(0)}% del market cap`);
    fraudIndicators.pumpAndDump.points += 3;
    fraudIndicators.pumpAndDump.indicators.push('Volumen inflado para crear hype artificial');
  } else if (volumeRatio < 0.01) {
    score -= 20;
    factors.push({
      type: 'critical',
      message: `⚠️ LIQUIDEZ CRÍTICA: Solo ${(volumeRatio * 100).toFixed(3)}% de volumen`,
      impact: -20,
      detail: 'Liquidez casi nula - posible honeypot o token bloqueado'
    });
    fraudIndicators.honeypot.points += 10;
    fraudIndicators.honeypot.indicators.push(`Liquidez microscópica: ${(volumeRatio * 100).toFixed(3)}% - imposible vender`);
  } else if (volumeRatio < 0.05) {
    score -= 12;
    factors.push({
      type: 'high',
      message: `Liquidez baja: ${(volumeRatio * 100).toFixed(2)}% de volumen`,
      impact: -12,
      detail: 'Puede ser difícil vender grandes cantidades'
    });
    fraudIndicators.honeypot.points += 4;
    fraudIndicators.honeypot.indicators.push(`Liquidez limitada: ${(volumeRatio * 100).toFixed(2)}%`);
  } else if (volumeRatio >= 0.1 && volumeRatio <= 0.5) {
    factors.push({
      type: 'positive',
      message: `Ratio volumen/market cap saludable: ${(volumeRatio * 100).toFixed(1)}%`,
      impact: 0,
      detail: 'Liquidez adecuada para trading normal'
    });
  }

  // ==================== 3. ANÁLISIS DE VOLATILIDAD ====================
  const priceChange24h = basicInfo.priceChange24h;
  const priceChange7d = basicInfo.priceChange7d;
  const priceChange30d = basicInfo.priceChange30d;
  
  advancedMetrics.volatility24h = `${priceChange24h > 0 ? '+' : ''}${priceChange24h.toFixed(2)}%`;
  advancedMetrics.volatility7d = `${priceChange7d > 0 ? '+' : ''}${priceChange7d.toFixed(2)}%`;
  advancedMetrics.volatility30d = `${priceChange30d > 0 ? '+' : ''}${priceChange30d.toFixed(2)}%`;
  
  if (Math.abs(priceChange24h) > 50) {
    score -= 25;
    factors.push({
      type: 'critical',
      message: `🚨 VOLATILIDAD EXTREMA 24h: ${priceChange24h > 0 ? '+' : ''}${priceChange24h.toFixed(2)}%`,
      impact: -25,
      detail: 'Movimientos tan drásticos sugieren manipulación'
    });
    fraudIndicators.pumpAndDump.points += 8;
    fraudIndicators.pumpAndDump.indicators.push(`Cambio extremo 24h: ${priceChange24h > 0 ? '+' : ''}${priceChange24h.toFixed(2)}%`);
  } else if (Math.abs(priceChange24h) > 30) {
    score -= 15;
    factors.push({
      type: 'high',
      message: `Alta volatilidad 24h: ${priceChange24h > 0 ? '+' : ''}${priceChange24h.toFixed(2)}%`,
      impact: -15,
      detail: 'Precio muy inestable'
    });
    fraudIndicators.pumpAndDump.points += 4;
    fraudIndicators.pumpAndDump.indicators.push(`Volatilidad alta: ${priceChange24h > 0 ? '+' : ''}${priceChange24h.toFixed(2)}%`);
  }
  
  if (Math.abs(priceChange7d) > 100) {
    score -= 20;
    factors.push({
      type: 'critical',
      message: `🚨 VOLATILIDAD EXTREMA 7d: ${priceChange7d > 0 ? '+' : ''}${priceChange7d.toFixed(2)}%`,
      impact: -20,
      detail: 'Patrón típico de pump and dump'
    });
    fraudIndicators.pumpAndDump.points += 6;
    fraudIndicators.pumpAndDump.indicators.push(`Volatilidad semanal extrema: ${priceChange7d > 0 ? '+' : ''}${priceChange7d.toFixed(2)}%`);
  }

  // ==================== 4. ANÁLISIS DE SUMINISTRO Y DISTRIBUCIÓN ====================
  const circulatingSupply = basicInfo.circulatingSupply;
  const totalSupply = basicInfo.totalSupply;
  const maxSupply = basicInfo.maxSupply;
  
  if (totalSupply > 0) {
    const supplyRatio = circulatingSupply / totalSupply;
    advancedMetrics.circulatingSupplyRatio = (supplyRatio * 100).toFixed(1) + '%';
    
    if (supplyRatio < 0.3) {
      score -= 20;
      factors.push({
        type: 'critical',
        message: `⚠️ CONCENTRACIÓN ALTA: Solo ${(supplyRatio * 100).toFixed(1)}% en circulación`,
        impact: -20,
        detail: 'Los desarrolladores controlan la mayoría de tokens - riesgo de dumping'
      });
      fraudIndicators.rugPull.points += 5;
      fraudIndicators.rugPull.indicators.push(`Concentración crítica: ${(supplyRatio * 100).toFixed(1)}% circulante`);
    } else if (supplyRatio < 0.5) {
      score -= 10;
      factors.push({
        type: 'medium',
        message: `Concentración moderada: ${(supplyRatio * 100).toFixed(1)}% en circulación`,
        impact: -10,
        detail: 'Gran parte de tokens aún no liberados'
      });
    } else if (supplyRatio > 0.9) {
      factors.push({
        type: 'positive',
        message: `Buena distribución: ${(supplyRatio * 100).toFixed(1)}% en circulación`,
        impact: 0,
        detail: 'Tokens bien distribuidos'
      });
    }
  }

  // ==================== 5. ANÁLISIS DE COMUNIDAD ====================
  const twitter = basicInfo.community.twitterFollowers;
  const reddit = basicInfo.community.redditSubscribers;
  const telegram = basicInfo.community.telegramUsers;
  const totalCommunity = twitter + reddit + telegram;
  
  advancedMetrics.communitySize = totalCommunity.toLocaleString();
  advancedMetrics.communityBreakdown = {
    twitter: twitter.toLocaleString(),
    reddit: reddit.toLocaleString(),
    telegram: telegram.toLocaleString()
  };
  
  if (totalCommunity < 1000) {
    score -= 15;
    factors.push({
      type: 'high',
      message: `Comunidad muy pequeña: ${totalCommunity.toLocaleString()} seguidores`,
      impact: -15,
      detail: 'Sin adopción real ni comunidad activa'
    });
    fraudIndicators.rugPull.points += 1;
    fraudIndicators.rugPull.indicators.push('Sin comunidad real');
    fraudIndicators.ponzi.points += 2;
    fraudIndicators.ponzi.indicators.push('Falta de comunidad orgánica');
  } else if (totalCommunity < 10000) {
    score -= 8;
    factors.push({
      type: 'medium',
      message: `Comunidad pequeña: ${(totalCommunity / 1000).toFixed(1)}k seguidores`,
      impact: -8,
      detail: 'Adopción limitada'
    });
  } else if (totalCommunity > 100000) {
    factors.push({
      type: 'positive',
      message: `Comunidad fuerte: ${(totalCommunity / 1000).toFixed(0)}k+ seguidores`,
      impact: 0,
      detail: 'Comunidad activa y comprometida'
    });
  }

  // ==================== 6. ANÁLISIS DE DESARROLLO ====================
  const githubCommits = basicInfo.development.githubCommits4Weeks;
  const githubStars = basicInfo.development.githubStars;
  const githubIssues = basicInfo.development.githubIssues;
  
  advancedMetrics.developmentActivity = {
    commits4Weeks: githubCommits,
    stars: githubStars,
    issues: githubIssues
  };
  
  if (githubCommits === 0 && githubStars === 0) {
    score -= 15;
    factors.push({
      type: 'high',
      message: '⚠️ SIN ACTIVIDAD DE DESARROLLO visible',
      impact: -15,
      detail: 'Proyecto abandonado o sin código público'
    });
    fraudIndicators.rugPull.points += 3;
    fraudIndicators.rugPull.indicators.push('Desarrollo abandonado');
  } else if (githubCommits < 10) {
    score -= 8;
    factors.push({
      type: 'medium',
      message: `Desarrollo lento: ${githubCommits} commits en 4 semanas`,
      impact: -8,
      detail: 'Poca actividad reciente'
    });
  } else if (githubCommits > 50) {
    factors.push({
      type: 'positive',
      message: `Desarrollo activo: ${githubCommits} commits en 4 semanas`,
      impact: 0,
      detail: 'Equipo trabajando activamente'
    });
  }

  // ==================== 7. ANÁLISIS DE EDAD DEL PROYECTO ====================
  if (basicInfo.genesisDate) {
    const genesisDate = new Date(basicInfo.genesisDate);
    const now = new Date();
    const ageInDays = Math.floor((now - genesisDate) / (1000 * 60 * 60 * 24));
    const ageInMonths = Math.floor(ageInDays / 30);
    const ageInYears = Math.floor(ageInDays / 365);
    
    advancedMetrics.projectAge = ageInYears > 0 ? `${ageInYears} años` :
                                  ageInMonths > 0 ? `${ageInMonths} meses` :
                                  `${ageInDays} días`;
    
    if (ageInDays < 30) {
      score -= 20;
      factors.push({
        type: 'critical',
        message: `🆕 PROYECTO MUY NUEVO: ${ageInDays} días`,
        impact: -20,
        detail: 'Sin historial verificable - máximo riesgo'
      });
      fraudIndicators.rugPull.points += 3;
      fraudIndicators.rugPull.indicators.push(`Recién lanzado: ${ageInDays} días`);
      fraudIndicators.ponzi.points += 2;
      fraudIndicators.ponzi.indicators.push('Sin historial verificable');
    } else if (ageInDays < 90) {
      score -= 10;
      factors.push({
        type: 'medium',
        message: `Proyecto reciente: ${ageInMonths} meses`,
        impact: -10,
        detail: 'Historial limitado'
      });
    } else if (ageInYears >= 1) {
      factors.push({
        type: 'positive',
        message: `Proyecto establecido: ${ageInYears} año${ageInYears > 1 ? 's' : ''}`,
        impact: 0,
        detail: 'Ha demostrado resistencia temporal'
      });
    }
  }

  // ==================== 8. ANÁLISIS DE EXCHANGES ====================
  const tickers = basicInfo.tickers || [];
  const majorExchanges = ['binance', 'coinbase', 'kraken', 'okx', 'bybit', 'huobi', 'kucoin'];
  const listedOnMajorExchange = tickers.some(ticker => 
    majorExchanges.some(exchange => ticker.market?.identifier?.toLowerCase().includes(exchange))
  );
  
  advancedMetrics.exchangeListings = tickers.length;
  advancedMetrics.majorExchangeListing = listedOnMajorExchange;
  
  if (tickers.length === 0) {
    score -= 10;
    factors.push({
      type: 'medium',
      message: 'Sin listados en exchanges conocidos',
      impact: -10,
      detail: 'Dificultad para comprar/vender'
    });
  } else if (listedOnMajorExchange) {
    factors.push({
      type: 'positive',
      message: `Listado en exchanges importantes (${tickers.length} exchanges)`,
      impact: 0,
      detail: 'Mayor legitimidad y liquidez'
    });
  }

  // ==================== 9. ANÁLISIS DE COLAPSO DESDE ATH (para detectar casos como LUNC) ====================
  const athChangePercentage = basicInfo.athChangePercentage;
  
  if (athChangePercentage < -99) {
    score -= 50; // PENALIZACIÓN MASIVA
    factors.push({
      type: 'critical',
      message: `🚨🚨🚨 COLAPSO TOTAL: ${athChangePercentage.toFixed(2)}% desde máximo histórico`,
      impact: -50,
      detail: '⚠️ PERDIÓ MÁS DEL 99% DE SU VALOR - COLAPSO CATASTRÓFICO CONFIRMADO'
    });
    fraudIndicators.rugPull.points += 10;
    fraudIndicators.rugPull.indicators.push(`💀 COLAPSO BRUTAL: ${athChangePercentage.toFixed(2)}% desde ATH - RUG PULL o PROYECTO MUERTO`);
    fraudIndicators.pumpAndDump.points += 10;
    fraudIndicators.pumpAndDump.indicators.push(`📉 CAÍDA APOCALÍPTICA: ${athChangePercentage.toFixed(2)}% - PUMP & DUMP MASIVO CONFIRMADO`);
  } else if (athChangePercentage < -95) {
    score -= 40;
    factors.push({
      type: 'critical',
      message: `🚨 COLAPSO CATASTRÓFICO: ${athChangePercentage.toFixed(1)}% desde máximo histórico`,
      impact: -40,
      detail: 'El proyecto ha perdido más del 95% de su valor - señal de colapso o estafa'
    });
    fraudIndicators.rugPull.points += 8;
    fraudIndicators.rugPull.indicators.push(`Caída brutal: ${athChangePercentage.toFixed(1)}% desde ATH - posible rug pull ejecutado`);
    fraudIndicators.pumpAndDump.points += 7;
    fraudIndicators.pumpAndDump.indicators.push(`Colapso post-pump: ${athChangePercentage.toFixed(1)}% - patrón de pump & dump`);
  } else if (athChangePercentage < -90) {
    score -= 30;
    factors.push({
      type: 'critical',
      message: `⚠️ COLAPSO SEVERO: ${athChangePercentage.toFixed(1)}% desde máximo histórico`,
      impact: -30,
      detail: 'Pérdida masiva de valor - alta probabilidad de fraude o proyecto fallido'
    });
    fraudIndicators.rugPull.points += 5;
    fraudIndicators.rugPull.indicators.push(`Caída severa: ${athChangePercentage.toFixed(1)}% desde ATH`);
    fraudIndicators.pumpAndDump.points += 5;
    fraudIndicators.pumpAndDump.indicators.push(`Pérdida masiva: ${athChangePercentage.toFixed(1)}% - probable dump`);
  } else if (athChangePercentage < -80) {
    score -= 20;
    factors.push({
      type: 'high',
      message: `Caída importante: ${athChangePercentage.toFixed(1)}% desde ATH`,
      impact: -20,
      detail: 'El proyecto ha perdido la mayoría de su valor'
    });
    fraudIndicators.pumpAndDump.points += 3;
    fraudIndicators.pumpAndDump.indicators.push(`Caída significativa: ${athChangePercentage.toFixed(1)}%`);
  }

  // ==================== 10. ANÁLISIS DE DEXSCREENER (SI DISPONIBLE) ====================
  if (dexScreenerData && dexScreenerData.length > 0) {
    const mainPair = dexScreenerData[0];
    
    advancedMetrics.dexData = {
      pairAddress: mainPair.pairAddress,
      dex: mainPair.dexId,
      liquidity: mainPair.liquidity?.usd || 0,
      fdv: mainPair.fdv || 0,
      pairCreatedAt: mainPair.pairCreatedAt
    };
    
    // Análisis de liquidez DEX
    const dexLiquidity = mainPair.liquidity?.usd || 0;
    if (dexLiquidity < 10000) {
      score -= 15;
      factors.push({
        type: 'high',
        message: `⚠️ LIQUIDEZ DEX BAJA: $${(dexLiquidity / 1000).toFixed(1)}k`,
        impact: -15,
        detail: 'Alto riesgo de slippage y manipulación'
      });
      fraudIndicators.honeypot.points += 5;
      fraudIndicators.honeypot.indicators.push(`Liquidez DEX crítica: $${(dexLiquidity / 1000).toFixed(1)}k`);
    }
    
    // Edad del par
    if (mainPair.pairCreatedAt) {
      const pairAge = Math.floor((Date.now() - mainPair.pairCreatedAt) / (1000 * 60 * 60 * 24));
      if (pairAge < 7) {
        factors.push({
          type: 'medium',
          message: `Par de trading muy nuevo: ${pairAge} días`,
          impact: -5,
          detail: 'Liquidez no probada en el tiempo'
        });
      }
    }
  }

  // ==================== CALCULAR SCORE FINAL ====================
  score = Math.max(0, Math.min(100, score));

  // ==================== DETECCIÓN DE TIPO DE FRAUDE ====================
  let detectedFraudType = null;
  let fraudConfidence = 0;
  let fraudReasoning = [];

  const priorityMultipliers = {
    honeypot: 10,
    pumpAndDump: 8,
    washTrading: 7,
    ponzi: 6,
    rugPull: 5
  };

  const thresholds = {
    honeypot: 14,        
    pumpAndDump: 8,      // BAJADO de 10 a 8 - MUY fácil detectar
    washTrading: 10,     
    ponzi: 8,            
    rugPull: 10          // BAJADO de 12 a 10 - MUY fácil detectar
  };

  const weightedScores = Object.entries(fraudIndicators)
    .map(([type, data]) => ({
      type,
      score: data.points * priorityMultipliers[type],
      indicators: data.indicators,
      rawPoints: data.points
    }))
    .sort((a, b) => b.score - a.score);

  for (const fraud of weightedScores) {
    if (fraud.rawPoints >= thresholds[fraud.type]) {
      detectedFraudType = fraud.type;
      fraudConfidence = Math.min(95, fraud.score * 2);
      fraudReasoning = fraud.indicators;
      break;
    }
  }

  // ==================== NIVEL DE RIESGO ====================
  let riskLevel;
  if (score >= 80) riskLevel = 'Bajo';
  else if (score >= 60) riskLevel = 'Medio';
  else if (score >= 40) riskLevel = 'Alto';
  else riskLevel = 'Crítico';

  // ==================== EXPLICACIÓN DETALLADA ====================
  const explanation = generateDetailedExplanation(
    score,
    riskLevel,
    factors,
    basicInfo,
    advancedMetrics,
    fraudIndicators
  );

  return {
    score,
    level: riskLevel,
    factors,
    fraudType: detectedFraudType ? {
      type: detectedFraudType,
      confidence: fraudConfidence,
      reasoning: fraudReasoning,
      allIndicators: weightedScores
    } : null,
    explanation,
    advancedMetrics
  };
}

// ==================== GENERADOR DE EXPLICACIÓN ====================

function generateDetailedExplanation(score, riskLevel, factors, basicInfo, advancedMetrics, fraudIndicators) {
  let explanation = `📊 **Análisis Completo de ${basicInfo.name}**\n\n`;
  
  explanation += `**Puntuación de Confianza: ${score}/100** (Riesgo ${riskLevel})\n\n`;
  
  // Comparación con proyectos establecidos
  const btcMarketCap = 1200000000000; // $1.2T
  const ethMarketCap = 400000000000;  // $400B
  const marketCap = basicInfo.marketCap;
  
  explanation += `**📈 Métricas Fundamentales:**\n`;
  explanation += `• Market Cap: $${(marketCap / 1000000).toFixed(2)}M (${advancedMetrics.marketCapCategory})\n`;
  
  if (marketCap > 0) {
    if (marketCap > btcMarketCap * 0.01) {
      explanation += `  → Comparable a proyectos tier-1 (${(marketCap / btcMarketCap * 100).toFixed(2)}% del market cap de BTC)\n`;
    } else {
      explanation += `  → ${(marketCap / ethMarketCap * 100).toFixed(4)}% del market cap de ETH\n`;
    }
  }
  
  explanation += `• Volumen 24h: $${(basicInfo.volume24h / 1000000).toFixed(2)}M\n`;
  explanation += `• Ratio Vol/MCap: ${advancedMetrics.volumeToMarketCapRatio} (óptimo: 10-50%)\n`;
  explanation += `• Volatilidad 24h/7d/30d: ${advancedMetrics.volatility24h} / ${advancedMetrics.volatility7d} / ${advancedMetrics.volatility30d}\n\n`;
  
  explanation += `**👥 Comunidad y Adopción:**\n`;
  explanation += `• Seguidores totales: ${advancedMetrics.communitySize}\n`;
  explanation += `  → Twitter: ${advancedMetrics.communityBreakdown.twitter}\n`;
  explanation += `  → Reddit: ${advancedMetrics.communityBreakdown.reddit}\n`;
  explanation += `  → Telegram: ${advancedMetrics.communityBreakdown.telegram}\n\n`;
  
  if (advancedMetrics.developmentActivity) {
    explanation += `**💻 Actividad de Desarrollo:**\n`;
    explanation += `• Commits (4 semanas): ${advancedMetrics.developmentActivity.commits4Weeks}\n`;
    explanation += `• GitHub Stars: ${advancedMetrics.developmentActivity.stars}\n`;
    explanation += `• Issues abiertas: ${advancedMetrics.developmentActivity.issues}\n\n`;
  }
  
  if (advancedMetrics.projectAge) {
    explanation += `**📅 Edad del Proyecto:** ${advancedMetrics.projectAge}\n\n`;
  }
  
  explanation += `**⚠️ Factores de Riesgo Detectados:**\n`;
  factors.forEach(factor => {
    const icon = factor.type === 'critical' ? '🔴' : 
                 factor.type === 'high' ? '🟠' : 
                 factor.type === 'medium' ? '🟡' : '🟢';
    explanation += `${icon} ${factor.message}\n`;
    if (factor.detail) {
      explanation += `   └─ ${factor.detail}\n`;
    }
  });
  
  return explanation;
}

module.exports = {
  analyzeCryptocurrency
};