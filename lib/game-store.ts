import { create } from 'zustand'

export type GameMode = 'sandbox' | 'challenge' | 'survival' | 'chaos' | 'zen'

export interface Stock {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
  history: { time: number; price: number }[]
  sector: string
  volatility: number
  marketCap: string
  pe: number
  dividend: number
  isDelisted?: boolean
  delistedAt?: number
  splitPending?: boolean
  splitRatio?: number
}

export interface Position {
  symbol: string
  shares: number
  avgPrice: number
  isShort: boolean
}

export interface LimitOrder {
  id: string
  symbol: string
  type: 'buy' | 'sell'
  orderType: 'limit' | 'stop'
  shares: number
  targetPrice: number
  createdAt: number
  isShort: boolean
}

export interface Transaction {
  id: string
  symbol: string
  type: 'buy' | 'sell' | 'short' | 'cover' | 'dividend' | 'margin_call' | 'delisted' | 'ipo' | 'split' | 'interest'
  shares: number
  price: number
  timestamp: number
}

export interface NewsEvent {
  id: string
  headline: string
  impact: 'positive' | 'negative' | 'neutral'
  affectedSectors: string[]
  affectedStocks: string[]
  timestamp: number
  multiplier: number
  isWorldEvent?: boolean
  severity?: 'minor' | 'major' | 'catastrophic'
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt?: number
  condition: (state: GameState) => boolean
}

interface GameState {
  cash: number
  positions: Position[]
  transactions: Transaction[]
  stocks: Stock[]
  selectedStock: string
  gameSpeed: number
  isRunning: boolean
  totalValue: number
  daysPassed: number
  limitOrders: LimitOrder[]
  watchlist: string[]
  newsEvents: NewsEvent[]
  unlockedAchievements: string[]
  marginEnabled: boolean
  marginUsed: number
  marginCallWarning: boolean
  marketSentiment: 'bullish' | 'bearish' | 'neutral'
  gameMode: GameMode
  marketHours: 'open' | 'closed' | 'premarket' | 'afterhours'
  interestRate: number
  highScore: number
  crashCount: number
  splitCount: number
  activePowerUps: string[]
  winStreak: number
  lossStreak: number
  totalTrades: number
  profitableTrades: number
}

interface GameActions {
  buyStock: (symbol: string, shares: number) => boolean
  sellStock: (symbol: string, shares: number) => boolean
  shortStock: (symbol: string, shares: number) => boolean
  coverShort: (symbol: string, shares: number) => boolean
  placeLimitOrder: (order: Omit<LimitOrder, 'id' | 'createdAt'>) => boolean
  cancelLimitOrder: (orderId: string) => void
  toggleWatchlist: (symbol: string) => void
  selectStock: (symbol: string) => void
  setGameSpeed: (speed: number) => void
  toggleRunning: () => void
  updatePrices: () => void
  resetGame: () => void
  calculateTotalValue: () => number
  toggleMargin: () => void
  setGameMode: (mode: GameMode) => void
  usePowerUp: (powerUpId: string, cost: number) => boolean
  clearPowerUp: (powerUpId: string) => void
}

type NewsHeadline = {
  headline: string
  sectors: string[]
}

const initialStocks: Stock[] = [
  // Technology (8 stocks)
  { symbol: 'TECH', name: 'TechCorp Industries', price: 156.42, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.03, marketCap: '890B', pe: 28.5, dividend: 0.8 },
  { symbol: 'CHIP', name: 'Quantum Semiconductors', price: 423.15, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.05, marketCap: '620B', pe: 35.2, dividend: 0 },
  { symbol: 'SOFT', name: 'CloudWave Software', price: 287.33, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.04, marketCap: '450B', pe: 42.1, dividend: 0 },
  { symbol: 'CYBA', name: 'CyberShield Security', price: 134.89, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.045, marketCap: '85B', pe: 52.3, dividend: 0 },
  { symbol: 'AIML', name: 'DeepMind AI Labs', price: 512.78, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.055, marketCap: '380B', pe: 95.2, dividend: 0 },
  { symbol: 'CLDI', name: 'CloudInfra Systems', price: 198.45, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.035, marketCap: '220B', pe: 38.4, dividend: 0.5 },
  { symbol: 'VRTU', name: 'VirtualReality Tech', price: 89.23, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.06, marketCap: '45B', pe: 68.4, dividend: 0 },
  { symbol: 'DTAI', name: 'DataAI Analytics', price: 234.56, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.042, marketCap: '120B', pe: 55.8, dividend: 0 },
  
  // Finance (6 stocks)
  { symbol: 'BANK', name: 'Global Banking Co', price: 89.21, change: 0, changePercent: 0, history: [], sector: 'Finance', volatility: 0.02, marketCap: '380B', pe: 12.4, dividend: 3.2 },
  { symbol: 'INVT', name: 'Capital Investments', price: 156.78, change: 0, changePercent: 0, history: [], sector: 'Finance', volatility: 0.025, marketCap: '95B', pe: 15.8, dividend: 2.1 },
  { symbol: 'INSR', name: 'SafeGuard Insurance', price: 78.45, change: 0, changePercent: 0, history: [], sector: 'Finance', volatility: 0.018, marketCap: '45B', pe: 11.2, dividend: 4.5 },
  { symbol: 'CRED', name: 'CreditFirst Holdings', price: 112.34, change: 0, changePercent: 0, history: [], sector: 'Finance', volatility: 0.022, marketCap: '68B', pe: 13.8, dividend: 2.8 },
  { symbol: 'FINX', name: 'FinTech Exchange', price: 67.89, change: 0, changePercent: 0, history: [], sector: 'Finance', volatility: 0.038, marketCap: '32B', pe: 45.2, dividend: 0 },
  { symbol: 'HEDG', name: 'HedgeFund Capital', price: 345.67, change: 0, changePercent: 0, history: [], sector: 'Finance', volatility: 0.028, marketCap: '28B', pe: 18.9, dividend: 1.5 },
  
  // Energy (6 stocks)
  { symbol: 'ENRG', name: 'Green Energy Ltd', price: 234.87, change: 0, changePercent: 0, history: [], sector: 'Energy', volatility: 0.04, marketCap: '120B', pe: 22.1, dividend: 1.5 },
  { symbol: 'OILX', name: 'PetroMax Global', price: 67.34, change: 0, changePercent: 0, history: [], sector: 'Energy', volatility: 0.035, marketCap: '180B', pe: 8.9, dividend: 5.8 },
  { symbol: 'SOLR', name: 'SunPower Systems', price: 45.67, change: 0, changePercent: 0, history: [], sector: 'Energy', volatility: 0.055, marketCap: '28B', pe: 65.2, dividend: 0 },
  { symbol: 'NUCL', name: 'AtomicPower Corp', price: 89.12, change: 0, changePercent: 0, history: [], sector: 'Energy', volatility: 0.025, marketCap: '95B', pe: 18.5, dividend: 2.2 },
  { symbol: 'WIND', name: 'TurbineWorks Energy', price: 56.78, change: 0, changePercent: 0, history: [], sector: 'Energy', volatility: 0.045, marketCap: '42B', pe: 32.1, dividend: 0.8 },
  { symbol: 'HYDR', name: 'HydrogenFuel Corp', price: 34.56, change: 0, changePercent: 0, history: [], sector: 'Energy', volatility: 0.065, marketCap: '18B', pe: 0, dividend: 0 },
  
  // Healthcare (6 stocks)
  { symbol: 'HLTH', name: 'HealthFirst Medical', price: 312.56, change: 0, changePercent: 0, history: [], sector: 'Healthcare', volatility: 0.025, marketCap: '250B', pe: 24.5, dividend: 1.2 },
  { symbol: 'PHRM', name: 'BioPharm Research', price: 189.23, change: 0, changePercent: 0, history: [], sector: 'Healthcare', volatility: 0.06, marketCap: '145B', pe: 18.7, dividend: 0.5 },
  { symbol: 'GENE', name: 'GeneTech Labs', price: 567.89, change: 0, changePercent: 0, history: [], sector: 'Healthcare', volatility: 0.07, marketCap: '95B', pe: 89.3, dividend: 0 },
  { symbol: 'MDVC', name: 'MedDevice Innovations', price: 234.56, change: 0, changePercent: 0, history: [], sector: 'Healthcare', volatility: 0.04, marketCap: '78B', pe: 28.9, dividend: 0.8 },
  { symbol: 'VAXX', name: 'VaxTech Biologics', price: 145.67, change: 0, changePercent: 0, history: [], sector: 'Healthcare', volatility: 0.075, marketCap: '52B', pe: 45.2, dividend: 0 },
  { symbol: 'TELE', name: 'TeleMed Services', price: 78.90, change: 0, changePercent: 0, history: [], sector: 'Healthcare', volatility: 0.035, marketCap: '35B', pe: 32.1, dividend: 0.5 },
  
  // Consumer (6 stocks)
  { symbol: 'RETL', name: 'MegaMart Retail', price: 45.33, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.02, marketCap: '310B', pe: 22.1, dividend: 2.8 },
  { symbol: 'FOOD', name: 'Organic Harvest Foods', price: 67.82, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.015, marketCap: '85B', pe: 19.4, dividend: 3.1 },
  { symbol: 'LUXE', name: 'Premium Brands Inc', price: 234.56, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.03, marketCap: '120B', pe: 28.9, dividend: 1.8 },
  { symbol: 'BREW', name: 'CraftBrew Holdings', price: 78.90, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.025, marketCap: '35B', pe: 21.5, dividend: 2.4 },
  { symbol: 'ATHX', name: 'AthleticWear Corp', price: 156.78, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.032, marketCap: '68B', pe: 35.2, dividend: 0.8 },
  { symbol: 'ECOM', name: 'E-Commerce Giant', price: 423.45, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.038, marketCap: '850B', pe: 65.8, dividend: 0 },
  
  // Automotive (4 stocks)
  { symbol: 'AUTO', name: 'Electric Motors Inc', price: 678.90, change: 0, changePercent: 0, history: [], sector: 'Automotive', volatility: 0.045, marketCap: '550B', pe: 78.2, dividend: 0 },
  { symbol: 'RIDE', name: 'AutoDrive Systems', price: 123.45, change: 0, changePercent: 0, history: [], sector: 'Automotive', volatility: 0.055, marketCap: '45B', pe: 125.4, dividend: 0 },
  { symbol: 'TRUK', name: 'HeavyHaul Trucks', price: 89.34, change: 0, changePercent: 0, history: [], sector: 'Automotive', volatility: 0.03, marketCap: '62B', pe: 15.8, dividend: 2.1 },
  { symbol: 'EVBT', name: 'EV Battery Tech', price: 234.56, change: 0, changePercent: 0, history: [], sector: 'Automotive', volatility: 0.058, marketCap: '85B', pe: 92.3, dividend: 0 },
  
  // Real Estate (4 stocks)
  { symbol: 'REIT', name: 'Urban Properties Trust', price: 89.12, change: 0, changePercent: 0, history: [], sector: 'Real Estate', volatility: 0.02, marketCap: '65B', pe: 18.5, dividend: 5.2 },
  { symbol: 'HOME', name: 'HomeBuilders Corp', price: 112.34, change: 0, changePercent: 0, history: [], sector: 'Real Estate', volatility: 0.025, marketCap: '42B', pe: 14.2, dividend: 2.4 },
  { symbol: 'MALL', name: 'RetailSpace REIT', price: 45.67, change: 0, changePercent: 0, history: [], sector: 'Real Estate', volatility: 0.028, marketCap: '28B', pe: 12.8, dividend: 6.8 },
  { symbol: 'OFFC', name: 'OfficeSpace Holdings', price: 67.89, change: 0, changePercent: 0, history: [], sector: 'Real Estate', volatility: 0.022, marketCap: '35B', pe: 15.5, dividend: 4.8 },
  
  // Industrial (5 stocks)
  { symbol: 'MFGR', name: 'Global Manufacturing', price: 145.67, change: 0, changePercent: 0, history: [], sector: 'Industrial', volatility: 0.022, marketCap: '180B', pe: 16.8, dividend: 2.2 },
  { symbol: 'AERO', name: 'AeroSpace Dynamics', price: 289.45, change: 0, changePercent: 0, history: [], sector: 'Industrial', volatility: 0.028, marketCap: '220B', pe: 21.5, dividend: 1.5 },
  { symbol: 'RAIL', name: 'TransContinental Rail', price: 178.90, change: 0, changePercent: 0, history: [], sector: 'Industrial', volatility: 0.018, marketCap: '95B', pe: 14.2, dividend: 3.5 },
  { symbol: 'SHIP', name: 'OceanFreight Logistics', price: 56.78, change: 0, changePercent: 0, history: [], sector: 'Industrial', volatility: 0.032, marketCap: '38B', pe: 11.5, dividend: 4.2 },
  { symbol: 'DFNS', name: 'Defense Systems Inc', price: 345.67, change: 0, changePercent: 0, history: [], sector: 'Industrial', volatility: 0.02, marketCap: '150B', pe: 18.9, dividend: 1.8 },
  
  // Crypto/Blockchain (4 stocks)
  { symbol: 'BLKC', name: 'BlockChain Technologies', price: 34.56, change: 0, changePercent: 0, history: [], sector: 'Crypto', volatility: 0.08, marketCap: '12B', pe: 0, dividend: 0 },
  { symbol: 'MINE', name: 'CryptoMine Holdings', price: 18.90, change: 0, changePercent: 0, history: [], sector: 'Crypto', volatility: 0.12, marketCap: '5B', pe: 0, dividend: 0 },
  { symbol: 'DEFI', name: 'DeFi Protocol Inc', price: 45.23, change: 0, changePercent: 0, history: [], sector: 'Crypto', volatility: 0.15, marketCap: '8B', pe: 0, dividend: 0 },
  { symbol: 'NFTX', name: 'NFT Exchange Corp', price: 23.45, change: 0, changePercent: 0, history: [], sector: 'Crypto', volatility: 0.18, marketCap: '3B', pe: 0, dividend: 0 },
  
  // Entertainment (4 stocks)
  { symbol: 'STRM', name: 'StreamFlix Media', price: 456.78, change: 0, changePercent: 0, history: [], sector: 'Entertainment', volatility: 0.035, marketCap: '195B', pe: 45.2, dividend: 0 },
  { symbol: 'GAME', name: 'GameWorld Studios', price: 89.34, change: 0, changePercent: 0, history: [], sector: 'Entertainment', volatility: 0.05, marketCap: '68B', pe: 32.1, dividend: 0.5 },
  { symbol: 'LIVE', name: 'LiveNation Events', price: 123.45, change: 0, changePercent: 0, history: [], sector: 'Entertainment', volatility: 0.04, marketCap: '45B', pe: 28.5, dividend: 0 },
  { symbol: 'MDIA', name: 'MediaConglomerate Inc', price: 234.56, change: 0, changePercent: 0, history: [], sector: 'Entertainment', volatility: 0.032, marketCap: '120B', pe: 22.8, dividend: 1.2 },
  
  // Precious Metals (5 stocks - Very Stable)
  { symbol: 'GOLD', name: 'Gold Bullion ETF', price: 1895.50, change: 0, changePercent: 0, history: [], sector: 'Metals', volatility: 0.008, marketCap: '85B', pe: 0, dividend: 0 },
  { symbol: 'SLVR', name: 'Silver Trust Fund', price: 23.45, change: 0, changePercent: 0, history: [], sector: 'Metals', volatility: 0.012, marketCap: '15B', pe: 0, dividend: 0 },
  { symbol: 'PLAT', name: 'Platinum Holdings', price: 987.65, change: 0, changePercent: 0, history: [], sector: 'Metals', volatility: 0.01, marketCap: '12B', pe: 0, dividend: 0 },
  { symbol: 'COPR', name: 'Copper Resources', price: 4.25, change: 0, changePercent: 0, history: [], sector: 'Metals', volatility: 0.015, marketCap: '8B', pe: 12.5, dividend: 1.8 },
  { symbol: 'PALL', name: 'Palladium Trust', price: 1456.78, change: 0, changePercent: 0, history: [], sector: 'Metals', volatility: 0.011, marketCap: '6B', pe: 0, dividend: 0 },
  
  // Telecom (4 stocks)
  { symbol: 'TELC', name: 'GlobalComm Networks', price: 45.67, change: 0, changePercent: 0, history: [], sector: 'Telecom', volatility: 0.018, marketCap: '180B', pe: 14.2, dividend: 5.5 },
  { symbol: 'WIFI', name: 'WirelessWave Inc', price: 78.90, change: 0, changePercent: 0, history: [], sector: 'Telecom', volatility: 0.025, marketCap: '95B', pe: 18.5, dividend: 3.2 },
  { symbol: 'SATL', name: 'Satellite Systems', price: 156.78, change: 0, changePercent: 0, history: [], sector: 'Telecom', volatility: 0.035, marketCap: '68B', pe: 28.9, dividend: 0 },
  { symbol: 'FIBR', name: 'FiberOptic Networks', price: 89.12, change: 0, changePercent: 0, history: [], sector: 'Telecom', volatility: 0.022, marketCap: '52B', pe: 16.8, dividend: 2.8 },
  
  // Utilities (4 stocks - Defensive)
  { symbol: 'UTIL', name: 'PowerGrid Utilities', price: 67.89, change: 0, changePercent: 0, history: [], sector: 'Utilities', volatility: 0.012, marketCap: '95B', pe: 15.2, dividend: 4.8 },
  { symbol: 'WATR', name: 'AquaPure Services', price: 45.23, change: 0, changePercent: 0, history: [], sector: 'Utilities', volatility: 0.01, marketCap: '42B', pe: 18.5, dividend: 3.5 },
  { symbol: 'GASU', name: 'NaturalGas Utilities', price: 34.56, change: 0, changePercent: 0, history: [], sector: 'Utilities', volatility: 0.015, marketCap: '28B', pe: 12.8, dividend: 5.2 },
  { symbol: 'WAST', name: 'WasteManagement Corp', price: 156.78, change: 0, changePercent: 0, history: [], sector: 'Utilities', volatility: 0.014, marketCap: '68B', pe: 24.5, dividend: 2.1 },
  
  // Meme Stocks (6 stocks - EXTREMELY VOLATILE)
  { symbol: 'YOLO', name: 'YOLO Trading Co', price: 42.69, change: 0, changePercent: 0, history: [], sector: 'Meme', volatility: 0.25, marketCap: '2B', pe: 0, dividend: 0 },
  { symbol: 'MOON', name: 'ToTheMoon Holdings', price: 13.37, change: 0, changePercent: 0, history: [], sector: 'Meme', volatility: 0.30, marketCap: '800M', pe: 0, dividend: 0 },
  { symbol: 'DOGE', name: 'DogeStyle Ventures', price: 8.08, change: 0, changePercent: 0, history: [], sector: 'Meme', volatility: 0.35, marketCap: '500M', pe: 0, dividend: 0 },
  { symbol: 'HODL', name: 'Diamond Hands Inc', price: 69.42, change: 0, changePercent: 0, history: [], sector: 'Meme', volatility: 0.28, marketCap: '1.5B', pe: 420, dividend: 0 },
  { symbol: 'APES', name: 'Apes Together Corp', price: 24.20, change: 0, changePercent: 0, history: [], sector: 'Meme', volatility: 0.32, marketCap: '650M', pe: 0, dividend: 0 },
  { symbol: 'FOMO', name: 'FearOfMissingOut Ltd', price: 88.88, change: 0, changePercent: 0, history: [], sector: 'Meme', volatility: 0.22, marketCap: '3B', pe: 999, dividend: 0 },
]

// Potential IPO stocks
const potentialIPOs: Stock[] = [
  { symbol: 'NEON', name: 'NeonLabs Biotech', price: 28.50, change: 0, changePercent: 0, history: [], sector: 'Healthcare', volatility: 0.08, marketCap: '2B', pe: 0, dividend: 0 },
  { symbol: 'QBIT', name: 'QuantumBit Computing', price: 45.00, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.09, marketCap: '5B', pe: 0, dividend: 0 },
  { symbol: 'SPCE', name: 'Orbital Space Tours', price: 32.00, change: 0, changePercent: 0, history: [], sector: 'Industrial', volatility: 0.1, marketCap: '3B', pe: 0, dividend: 0 },
  { symbol: 'ROBO', name: 'RoboWorx Automation', price: 55.00, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.07, marketCap: '8B', pe: 85.2, dividend: 0 },
  { symbol: 'HEMP', name: 'GreenLeaf Agriculture', price: 12.50, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.11, marketCap: '1.5B', pe: 0, dividend: 0 },
  { symbol: 'MTAV', name: 'MetaVerse Worlds', price: 38.00, change: 0, changePercent: 0, history: [], sector: 'Entertainment', volatility: 0.12, marketCap: '4B', pe: 0, dividend: 0 },
  { symbol: 'DRNK', name: 'FitDrink Beverages', price: 22.00, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.05, marketCap: '2.5B', pe: 35.2, dividend: 0 },
  { symbol: 'PETS', name: 'PetCare Technologies', price: 18.50, change: 0, changePercent: 0, history: [], sector: 'Consumer', volatility: 0.045, marketCap: '1.8B', pe: 42.1, dividend: 0 },
  { symbol: 'AGRI', name: 'AgriTech Solutions', price: 34.00, change: 0, changePercent: 0, history: [], sector: 'Industrial', volatility: 0.055, marketCap: '4B', pe: 28.5, dividend: 0 },
  { symbol: 'EDUX', name: 'EduTech Learning', price: 28.00, change: 0, changePercent: 0, history: [], sector: 'Technology', volatility: 0.06, marketCap: '3B', pe: 45.2, dividend: 0 },
]

const newsHeadlines: Record<NewsEvent['impact'], NewsHeadline[]> = {
  positive: [
    { headline: 'Fed signals potential rate cuts ahead', sectors: ['Finance', 'Real Estate'] },
    { headline: 'Major breakthrough in renewable energy efficiency', sectors: ['Energy'] },
    { headline: 'New drug shows promising clinical trial results', sectors: ['Healthcare'] },
    { headline: 'Strong earnings beat market expectations', sectors: ['Technology', 'Consumer'] },
    { headline: 'Government announces major infrastructure spending', sectors: ['Industrial'] },
    { headline: 'Consumer confidence hits 5-year high', sectors: ['Consumer', 'Real Estate'] },
    { headline: 'AI revolution drives tech sector growth', sectors: ['Technology'] },
    { headline: 'Electric vehicle sales surge globally', sectors: ['Automotive', 'Energy'] },
    { headline: 'Streaming subscriber growth exceeds forecasts', sectors: ['Entertainment'] },
    { headline: 'Bitcoin ETF approval drives crypto rally', sectors: ['Crypto'] },
    { headline: 'Gold prices rise amid economic uncertainty', sectors: ['Metals'] },
    { headline: '5G rollout accelerates, boosting telecom stocks', sectors: ['Telecom'] },
    { headline: 'Utility stocks rally as investors seek safety', sectors: ['Utilities'] },
    { headline: 'Defense contracts boost aerospace sector', sectors: ['Industrial'] },
    { headline: 'Semiconductor demand hits all-time high', sectors: ['Technology'] },
    { headline: 'Housing starts surge to multi-year highs', sectors: ['Real Estate'] },
    { headline: 'Healthcare innovation drives sector gains', sectors: ['Healthcare'] },
    { headline: 'Consumer spending shows robust growth', sectors: ['Consumer', 'Retail'] },
    { headline: 'Electric grid investments accelerate', sectors: ['Utilities', 'Energy'] },
    { headline: 'Autonomous vehicle tests show major progress', sectors: ['Automotive', 'Technology'] },
  ],
  negative: [
    { headline: 'Inflation concerns rattle markets', sectors: ['Finance', 'Consumer'] },
    { headline: 'Supply chain disruptions intensify', sectors: ['Industrial', 'Automotive'] },
    { headline: 'Regulatory crackdown hits tech giants', sectors: ['Technology'] },
    { headline: 'Oil prices spike amid geopolitical tensions', sectors: ['Energy'] },
    { headline: 'Drug trial fails to meet primary endpoint', sectors: ['Healthcare'] },
    { headline: 'Housing market shows signs of cooling', sectors: ['Real Estate'] },
    { headline: 'Chip shortage impacts production', sectors: ['Technology', 'Automotive'] },
    { headline: 'Cyberattack disrupts major operations', sectors: ['Technology'] },
    { headline: 'Content costs squeeze streaming profits', sectors: ['Entertainment'] },
    { headline: 'Crypto exchange faces regulatory probe', sectors: ['Crypto'] },
    { headline: 'Mining operations face environmental restrictions', sectors: ['Metals'] },
    { headline: 'Network outage affects telecom providers', sectors: ['Telecom'] },
    { headline: 'Regulatory pressure increases on utility rates', sectors: ['Utilities'] },
    { headline: 'Trade tensions escalate, affecting exports', sectors: ['Industrial'] },
    { headline: 'Consumer debt levels reach concerning highs', sectors: ['Finance', 'Consumer'] },
    { headline: 'Recall announcement impacts auto stocks', sectors: ['Automotive'] },
    { headline: 'Interest rate fears spook investors', sectors: ['Finance', 'Real Estate'] },
    { headline: 'Labor shortages affect production', sectors: ['Industrial', 'Consumer'] },
    { headline: 'Data breach exposes millions of users', sectors: ['Technology'] },
    { headline: 'Competition intensifies in streaming wars', sectors: ['Entertainment'] },
  ],
  neutral: [
    { headline: 'Markets mixed ahead of earnings season', sectors: [] },
    { headline: 'Merger talks continue between industry leaders', sectors: [] },
    { headline: 'New CEO appointed at major corporation', sectors: [] },
    { headline: 'Analysts revise sector outlook', sectors: [] },
    { headline: 'Trading volume remains subdued', sectors: [] },
    { headline: 'Markets await Fed decision', sectors: [] },
    { headline: 'Sector rotation continues as investors rebalance', sectors: [] },
    { headline: 'Quarterly rebalancing drives trading activity', sectors: [] },
  ],
}

const worldEvents = {
  positive: [
    { headline: 'BREAKING: Global trade deal signed - Markets surge worldwide', multiplier: 2.5, severity: 'major' as const },
    { headline: 'BREAKING: Vaccine breakthrough announced - Risk-on sentiment sweeps markets', multiplier: 2.0, severity: 'major' as const },
    { headline: 'BREAKING: Central banks coordinate massive stimulus - Bull market begins', multiplier: 3.0, severity: 'major' as const },
    { headline: 'BREAKING: Major peace treaty signed - Global markets rally hard', multiplier: 2.2, severity: 'major' as const },
    { headline: 'BREAKING: Revolutionary tech discovery promises new era of growth', multiplier: 2.8, severity: 'major' as const },
    { headline: 'BREAKING: Inflation falls sharply - Rate cuts expected', multiplier: 1.8, severity: 'minor' as const },
    { headline: 'BREAKING: Strong jobs report exceeds all expectations', multiplier: 1.5, severity: 'minor' as const },
    { headline: 'BREAKING: Major merger creates industry giant - Sector rallies', multiplier: 1.6, severity: 'minor' as const },
    { headline: 'BREAKING: Government announces trillion-dollar infrastructure plan', multiplier: 2.0, severity: 'major' as const },
    { headline: 'BREAKING: Oil prices plummet as new reserves discovered', multiplier: 1.7, severity: 'minor' as const },
  ],
  negative: [
    { headline: 'BREAKING: Global recession fears mount - Market crash imminent', multiplier: -3.5, severity: 'catastrophic' as const },
    { headline: 'BREAKING: Major bank collapse triggers worldwide panic selling', multiplier: -4.0, severity: 'catastrophic' as const },
    { headline: 'BREAKING: War outbreak sends global markets tumbling', multiplier: -3.0, severity: 'catastrophic' as const },
    { headline: 'BREAKING: Pandemic resurgence fears grip markets', multiplier: -2.5, severity: 'major' as const },
    { headline: 'BREAKING: Currency crisis spreads across emerging markets', multiplier: -2.8, severity: 'major' as const },
    { headline: 'BREAKING: Flash crash - Circuit breakers triggered globally', multiplier: -5.0, severity: 'catastrophic' as const },
    { headline: 'BREAKING: Trade war escalates - Tariffs announced', multiplier: -2.2, severity: 'major' as const },
    { headline: 'BREAKING: Sovereign debt crisis threatens global stability', multiplier: -3.2, severity: 'catastrophic' as const },
    { headline: 'BREAKING: Central bank raises rates unexpectedly - Stocks plunge', multiplier: -2.0, severity: 'major' as const },
    { headline: 'BREAKING: Major fraud uncovered at Fortune 500 company', multiplier: -1.8, severity: 'minor' as const },
    { headline: 'BREAKING: Natural disaster disrupts global supply chains', multiplier: -2.3, severity: 'major' as const },
    { headline: 'BREAKING: Cyber attack cripples financial infrastructure', multiplier: -2.5, severity: 'major' as const },
    { headline: 'BREAKING: Political crisis triggers emergency measures', multiplier: -2.0, severity: 'major' as const },
    { headline: 'BREAKING: Inflation hits 40-year high - Markets in freefall', multiplier: -2.8, severity: 'major' as const },
    { headline: 'ALERT: Black Monday - Worst day since 2008 crisis', multiplier: -6.0, severity: 'catastrophic' as const },
  ],
}

const achievements: Achievement[] = [
  { id: 'first_trade', title: 'First Steps', description: 'Complete your first trade', icon: '1', condition: (s) => s.transactions.length >= 1 },
  { id: 'portfolio_10k', title: 'Growing Portfolio', description: 'Reach $110,000 portfolio value', icon: '2', condition: (s) => s.totalValue >= 110000 },
  { id: 'portfolio_50k_gain', title: 'Market Master', description: 'Reach $150,000 portfolio value', icon: '3', condition: (s) => s.totalValue >= 150000 },
  { id: 'double_money', title: 'Double or Nothing', description: 'Double your initial investment', icon: '4', condition: (s) => s.totalValue >= 200000 },
  { id: 'diversified', title: 'Diversified', description: 'Own stocks in 5 different sectors', icon: '5', condition: (s) => {
    const sectors = new Set(s.positions.filter(p => !p.isShort).map(p => s.stocks.find(st => st.symbol === p.symbol)?.sector))
    return sectors.size >= 5
  }},
  { id: 'day_trader', title: 'Day Trader', description: 'Complete 10 trades', icon: '6', condition: (s) => s.transactions.filter(t => ['buy', 'sell', 'short', 'cover'].includes(t.type)).length >= 10 },
  { id: 'whale', title: 'Whale', description: 'Hold a position worth over $50,000', icon: '7', condition: (s) => {
    return s.positions.some(p => {
      const stock = s.stocks.find(st => st.symbol === p.symbol)
      return stock && stock.price * p.shares >= 50000
    })
  }},
  { id: 'short_seller', title: 'Bear Market', description: 'Profit from a short position', icon: '8', condition: (s) => {
    return s.transactions.some(t => t.type === 'cover')
  }},
  { id: 'survivor', title: 'Survivor', description: 'Play for 100 days', icon: '9', condition: (s) => s.daysPassed >= 100 },
  { id: 'millionaire', title: 'Millionaire', description: 'Reach $1,000,000 portfolio value', icon: '10', condition: (s) => s.totalValue >= 1000000 },
  { id: 'gold_bug', title: 'Gold Bug', description: 'Own gold worth over $10,000', icon: '11', condition: (s) => {
    const goldPos = s.positions.find(p => p.symbol === 'GOLD' && !p.isShort)
    const gold = s.stocks.find(st => st.symbol === 'GOLD')
    return goldPos !== undefined && gold !== undefined && goldPos.shares * gold.price >= 10000
  }},
  { id: 'margin_master', title: 'Margin Master', description: 'Successfully use margin to profit', icon: '12', condition: (s) => s.marginEnabled && s.totalValue > 120000 },
  { id: 'ipo_hunter', title: 'IPO Hunter', description: 'Buy shares in a newly IPOd company', icon: '13', condition: (s) => {
    return s.transactions.some(t => t.type === 'ipo')
  }},
  { id: 'crisis_survivor', title: 'Crisis Survivor', description: 'Survive a market crash with positive returns', icon: '14', condition: (s) => {
    const hasCrash = s.newsEvents.some(n => n.isWorldEvent && n.impact === 'negative')
    return hasCrash && s.totalValue > 100000
  }},
  { id: 'speed_demon', title: 'Speed Demon', description: 'Complete 50 trades', icon: '15', condition: (s) => s.transactions.filter(t => ['buy', 'sell', 'short', 'cover'].includes(t.type)).length >= 50 },
  { id: 'sector_master', title: 'Sector Master', description: 'Own stocks in all 13 sectors', icon: '16', condition: (s) => {
    const sectors = new Set(s.positions.filter(p => !p.isShort).map(p => s.stocks.find(st => st.symbol === p.symbol)?.sector))
    return sectors.size >= 13
  }},
  { id: 'diamond_hands', title: 'Diamond Hands', description: 'Hold a position through a crash and profit', icon: '17', condition: (s) => {
    return s.crashCount > 0 && s.totalValue > 120000
  }},
  { id: 'paper_hands', title: 'Paper Hands', description: 'Sell during a crash', icon: '18', condition: (s) => {
    const recentCrash = s.newsEvents.find(n => n.isWorldEvent && n.impact === 'negative' && Date.now() - n.timestamp < 60000)
    const recentSell = s.transactions.find(t => t.type === 'sell' && Date.now() - t.timestamp < 60000)
    return recentCrash !== undefined && recentSell !== undefined
  }},
  { id: 'split_winner', title: 'Split Winner', description: 'Benefit from a stock split', icon: '19', condition: (s) => s.splitCount > 0 },
  { id: 'dividend_collector', title: 'Dividend Collector', description: 'Receive 10 dividend payments', icon: '20', condition: (s) => s.transactions.filter(t => t.type === 'dividend').length >= 10 },
]

const initializeStocks = (baseTime: number): Stock[] => {
  return initialStocks.map((stock) => {
    const history: { time: number; price: number }[] = []
    let price = stock.price * (0.8 + Math.random() * 0.4)
    
    for (let i = 50; i >= 0; i--) {
      const change = (Math.random() - 0.5) * 2 * stock.volatility * price
      price = Math.max(1, price + change)
      history.push({ time: baseTime - i * 60000, price })
    }
    
    const lastPrice = history[history.length - 2]?.price || stock.price
    const currentPrice = history[history.length - 1]?.price || stock.price
    const change = currentPrice - lastPrice
    const changePercent = (change / lastPrice) * 100
    
    return {
      ...stock,
      price: currentPrice,
      change,
      changePercent,
      history,
    }
  })
}

const createInitialStocks = (): Stock[] => {
  return initialStocks.map((stock) => ({
    ...stock,
    history: [{ time: 0, price: stock.price }],
  }))
}

const INITIAL_CASH = 100000
const MARGIN_CALL_THRESHOLD = 0.3
const MAX_ORDER_SHARES = 1_000_000
const MAX_PENDING_ORDERS = 100
const ALLOWED_GAME_SPEEDS = new Set([0.5, 1, 2, 5, 10])

const isValidShareCount = (shares: number): boolean =>
  Number.isSafeInteger(shares) && shares > 0 && shares <= MAX_ORDER_SHARES

const isValidPrice = (price: number): boolean =>
  Number.isFinite(price) && price > 0 && price <= Number.MAX_SAFE_INTEGER

const createId = (prefix: string): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`

const getShortMarginRequirement = (positions: Position[]): number =>
  positions
    .filter((position) => position.isShort)
    .reduce((total, position) => total + position.avgPrice * position.shares * 0.5, 0)

interface GameStore extends GameState, GameActions {
  isInitialized: boolean
  initializeGame: () => void
  achievements: Achievement[]
  availableIPOs: Stock[]
}

export const useGameStore = create<GameStore>((set, get) => ({
  cash: INITIAL_CASH,
  positions: [],
  transactions: [],
  stocks: createInitialStocks(),
  selectedStock: 'TECH',
  gameSpeed: 1,
  isRunning: false,
  totalValue: INITIAL_CASH,
  daysPassed: 0,
  isInitialized: false,
  limitOrders: [],
  watchlist: ['TECH', 'AUTO', 'GOLD', 'YOLO'],
  newsEvents: [],
  unlockedAchievements: [],
  marginEnabled: false,
  marginUsed: 0,
  marginCallWarning: false,
  marketSentiment: 'neutral',
  achievements,
  availableIPOs: [...potentialIPOs],
  activePowerUps: [],
  winStreak: 0,
  lossStreak: 0,
  totalTrades: 0,
  profitableTrades: 0,
  gameMode: 'sandbox',
  marketHours: 'open',
  interestRate: 0.05,
  highScore: 0,
  crashCount: 0,
  splitCount: 0,

  initializeGame: () => {
    if (get().isInitialized) return
    set({
      stocks: initializeStocks(Date.now()),
      isRunning: true,
      isInitialized: true,
    })
  },

  setGameMode: (mode: GameMode) => {
    const state = get()
    if (state.gameMode === mode || !['sandbox', 'challenge', 'survival', 'chaos', 'zen'].includes(mode)) return
    let newCash = INITIAL_CASH
    let newMarginEnabled = false
    
    if (mode === 'challenge') {
      newCash = 50000
    } else if (mode === 'survival') {
      newCash = 25000
      newMarginEnabled = true
    } else if (mode === 'chaos') {
      newCash = 75000
    }
    
    set({
      gameMode: mode,
      cash: newCash,
      totalValue: newCash,
      positions: [],
      transactions: [],
      limitOrders: [],
      marginEnabled: newMarginEnabled,
      marginUsed: 0,
      marginCallWarning: false,
      stocks: initializeStocks(Date.now()),
      newsEvents: [],
      availableIPOs: [...potentialIPOs],
      activePowerUps: [],
      unlockedAchievements: state.unlockedAchievements,
      daysPassed: 0,
      gameSpeed: mode === 'zen' ? 0.5 : 1,
      isRunning: true,
    })
  },

  buyStock: (symbol: string, shares: number) => {
    const state = get()
    const stock = state.stocks.find((s) => s.symbol === symbol)
    if (!stock || stock.isDelisted || !isValidShareCount(shares) || !isValidPrice(stock.price)) return false
    
    const cost = stock.price * shares
    const availableCash = state.marginEnabled ? state.cash + (INITIAL_CASH * 0.5 - state.marginUsed) : state.cash
    if (cost > availableCash) return false
    
    const usingMargin = cost > state.cash
    const marginAmount = usingMargin ? cost - state.cash : 0
    
    const existingPosition = state.positions.find((p) => p.symbol === symbol && !p.isShort)
    
    let newPositions: Position[]
    if (existingPosition) {
      const totalShares = existingPosition.shares + shares
      const totalCost = existingPosition.shares * existingPosition.avgPrice + cost
      newPositions = state.positions.map((p) =>
        p.symbol === symbol && !p.isShort
          ? { ...p, shares: totalShares, avgPrice: totalCost / totalShares }
          : p
      )
    } else {
      newPositions = [...state.positions, { symbol, shares, avgPrice: stock.price, isShort: false }]
    }
    
    const isIPO = state.availableIPOs.some(ipo => ipo.symbol === symbol)
    
    const transaction: Transaction = {
      id: createId('trade'),
      symbol,
      type: isIPO ? 'ipo' : 'buy',
      shares,
      price: stock.price,
      timestamp: Date.now(),
    }
    
    set({
      cash: usingMargin ? 0 : state.cash - cost,
      marginUsed: state.marginUsed + marginAmount,
      positions: newPositions,
      transactions: [transaction, ...state.transactions].slice(0, 100),
    })
    set({ totalValue: get().calculateTotalValue() })
    
    return true
  },

  sellStock: (symbol: string, shares: number) => {
    const state = get()
    const stock = state.stocks.find((s) => s.symbol === symbol)
    const position = state.positions.find((p) => p.symbol === symbol && !p.isShort)
    
    if (!stock || stock.isDelisted || !position || !isValidShareCount(shares) || position.shares < shares || !isValidPrice(stock.price)) return false
    
    const revenue = stock.price * shares
    const remainingShares = position.shares - shares
    
    const newPositions =
      remainingShares === 0
        ? state.positions.filter((p) => !(p.symbol === symbol && !p.isShort))
        : state.positions.map((p) =>
            p.symbol === symbol && !p.isShort ? { ...p, shares: remainingShares } : p
          )
    
    const transaction: Transaction = {
      id: createId('trade'),
      symbol,
      type: 'sell',
      shares,
      price: stock.price,
      timestamp: Date.now(),
    }
    
    let newCash = state.cash
    let newMargin = state.marginUsed
    const shortMarginRequirement = getShortMarginRequirement(state.positions)
    const repayableMarginDebt = Math.max(0, state.marginUsed - shortMarginRequirement)
    if (repayableMarginDebt > 0) {
      const marginPayment = Math.min(revenue, repayableMarginDebt)
      newMargin -= marginPayment
      newCash += revenue - marginPayment
    } else {
      newCash += revenue
    }
    
    set({
      cash: newCash,
      marginUsed: newMargin,
      positions: newPositions,
      transactions: [transaction, ...state.transactions].slice(0, 100),
      totalTrades: state.totalTrades + 1,
      profitableTrades: state.profitableTrades + (stock.price >= position.avgPrice ? 1 : 0),
      winStreak: stock.price >= position.avgPrice ? state.winStreak + 1 : 0,
      lossStreak: stock.price < position.avgPrice ? state.lossStreak + 1 : 0,
    })
    set({ totalValue: get().calculateTotalValue() })
    
    return true
  },

  shortStock: (symbol: string, shares: number) => {
    const state = get()
    if (!state.marginEnabled) return false
    
    const stock = state.stocks.find((s) => s.symbol === symbol)
    if (!stock || stock.isDelisted || !isValidShareCount(shares) || !isValidPrice(stock.price)) return false
    
    const marginRequired = stock.price * shares * 0.5
    const availableMargin = INITIAL_CASH * 0.5 - state.marginUsed
    if (marginRequired > availableMargin) return false
    
    const existingShort = state.positions.find((p) => p.symbol === symbol && p.isShort)
    
    let newPositions: Position[]
    if (existingShort) {
      const totalShares = existingShort.shares + shares
      const totalCost = existingShort.shares * existingShort.avgPrice + stock.price * shares
      newPositions = state.positions.map((p) =>
        p.symbol === symbol && p.isShort
          ? { ...p, shares: totalShares, avgPrice: totalCost / totalShares }
          : p
      )
    } else {
      newPositions = [...state.positions, { symbol, shares, avgPrice: stock.price, isShort: true }]
    }
    
    const transaction: Transaction = {
      id: createId('trade'),
      symbol,
      type: 'short',
      shares,
      price: stock.price,
      timestamp: Date.now(),
    }
    
    set({
      cash: state.cash + stock.price * shares,
      marginUsed: state.marginUsed + marginRequired,
      positions: newPositions,
      transactions: [transaction, ...state.transactions].slice(0, 100),
    })
    set({ totalValue: get().calculateTotalValue() })
    
    return true
  },

  coverShort: (symbol: string, shares: number) => {
    const state = get()
    const stock = state.stocks.find((s) => s.symbol === symbol)
    const position = state.positions.find((p) => p.symbol === symbol && p.isShort)
    
    if (!stock || stock.isDelisted || !position || !isValidShareCount(shares) || position.shares < shares || !isValidPrice(stock.price)) return false
    
    const cost = stock.price * shares
    if (cost > state.cash) return false
    
    const remainingShares = position.shares - shares
    const marginReleased = position.avgPrice * shares * 0.5
    
    const newPositions =
      remainingShares === 0
        ? state.positions.filter((p) => !(p.symbol === symbol && p.isShort))
        : state.positions.map((p) =>
            p.symbol === symbol && p.isShort ? { ...p, shares: remainingShares } : p
          )
    
    const transaction: Transaction = {
      id: createId('trade'),
      symbol,
      type: 'cover',
      shares,
      price: stock.price,
      timestamp: Date.now(),
    }
    
    set({
      cash: state.cash - cost,
      marginUsed: Math.max(0, state.marginUsed - marginReleased),
      positions: newPositions,
      transactions: [transaction, ...state.transactions].slice(0, 100),
      totalTrades: state.totalTrades + 1,
      profitableTrades: state.profitableTrades + (stock.price <= position.avgPrice ? 1 : 0),
      winStreak: stock.price <= position.avgPrice ? state.winStreak + 1 : 0,
      lossStreak: stock.price > position.avgPrice ? state.lossStreak + 1 : 0,
    })
    set({ totalValue: get().calculateTotalValue() })
    
    return true
  },

  placeLimitOrder: (order) => {
    const state = get()
    const stock = state.stocks.find((item) => item.symbol === order.symbol)
    if (
      !stock ||
      stock.isDelisted ||
      state.limitOrders.length >= MAX_PENDING_ORDERS ||
      !isValidShareCount(order.shares) ||
      !isValidPrice(order.targetPrice) ||
      !['buy', 'sell'].includes(order.type) ||
      !['limit', 'stop'].includes(order.orderType) ||
      (order.isShort && !state.marginEnabled)
    ) return false

    const newOrder: LimitOrder = {
      ...order,
      id: createId('order'),
      createdAt: Date.now(),
    }
    set({ limitOrders: [...state.limitOrders, newOrder] })
    return true
  },

  cancelLimitOrder: (orderId: string) => {
    const state = get()
    set({ limitOrders: state.limitOrders.filter((o) => o.id !== orderId) })
  },

  toggleWatchlist: (symbol: string) => {
    const state = get()
    if (!state.stocks.some((stock) => stock.symbol === symbol && !stock.isDelisted)) return
    const isInWatchlist = state.watchlist.includes(symbol)
    set({
      watchlist: isInWatchlist
        ? state.watchlist.filter((s) => s !== symbol)
        : [...state.watchlist, symbol],
    })
  },

  selectStock: (symbol: string) => {
    if (!get().stocks.some((stock) => stock.symbol === symbol && !stock.isDelisted)) return
    set({ selectedStock: symbol })
  },

  setGameSpeed: (speed: number) => {
    if (!ALLOWED_GAME_SPEEDS.has(speed)) return
    set({ gameSpeed: speed })
  },

  toggleRunning: () => {
    set((state) => ({ isRunning: !state.isRunning }))
  },

  toggleMargin: () => {
    set((state) => {
      const hasOpenMarginExposure = state.marginUsed > 0 || state.positions.some((position) => position.isShort)
      if (state.marginEnabled && hasOpenMarginExposure) return state
      return { marginEnabled: !state.marginEnabled }
    })
  },

  updatePrices: () => {
    const state = get()
    if (!state.isRunning) return
    
    // Survival mode: Game over if value drops below $10,000
    if (state.gameMode === 'survival' && state.totalValue < 10000) {
      set({ isRunning: false })
      return
    }
    
    // World event check (1.5% chance)
    let worldEvent: NewsEvent | null = null
    const worldEventChance = state.gameMode === 'chaos'
      ? 0.06
      : state.gameMode === 'survival'
        ? 0.025
        : state.gameMode === 'zen'
          ? 0.003
          : 0.015
    if (Math.random() < worldEventChance) {
      const isPositive = Math.random() < 0.35
      const events = isPositive ? worldEvents.positive : worldEvents.negative
      const event = events[Math.floor(Math.random() * events.length)]
      
      worldEvent = {
        id: `world-${Date.now()}`,
        headline: event.headline,
        impact: isPositive ? 'positive' : 'negative',
        affectedSectors: [],
        affectedStocks: state.stocks.map(s => s.symbol),
        timestamp: Date.now(),
        multiplier: event.multiplier,
        isWorldEvent: true,
        severity: event.severity,
      }
      
      if (!isPositive) {
        set({ crashCount: state.crashCount + 1 })
      }
    }
    
    // Regular news event check (6% chance)
    let activeNews: NewsEvent | null = null
    const newsEventChance = state.gameMode === 'chaos' ? 0.2 : state.gameMode === 'zen' ? 0.02 : 0.06
    if (!worldEvent && Math.random() < newsEventChance) {
      const impact = Math.random() < 0.4 ? 'positive' : Math.random() < 0.7 ? 'negative' : 'neutral'
      const headlines = newsHeadlines[impact]
      const newsItem = headlines[Math.floor(Math.random() * headlines.length)]
      
      const affectedStocks = state.stocks
        .filter(s => newsItem.sectors.includes(s.sector))
        .map(s => s.symbol)
      
      activeNews = {
        id: Date.now().toString(),
        headline: newsItem.headline,
        impact,
        affectedSectors: newsItem.sectors,
        affectedStocks,
        timestamp: Date.now(),
        multiplier: impact === 'positive' ? 1.5 + Math.random() : impact === 'negative' ? -(1.5 + Math.random()) : 0,
      }
    }
    
    const currentNews = worldEvent || activeNews
    
    // Update market sentiment
    let newSentiment = state.marketSentiment
    if (worldEvent) {
      newSentiment = worldEvent.impact === 'positive' ? 'bullish' : 'bearish'
    } else if (Math.random() < 0.02) {
      const roll = Math.random()
      newSentiment = roll < 0.33 ? 'bullish' : roll < 0.66 ? 'bearish' : 'neutral'
    }
    
    // IPO check (0.5% chance)
    let newIPOStock: Stock | null = null
    const availableIPOs = state.availableIPOs
    if (availableIPOs.length > 0 && Math.random() < 0.005) {
      const ipoIndex = Math.floor(Math.random() * availableIPOs.length)
      const ipo = availableIPOs[ipoIndex]
      
      const history: { time: number; price: number }[] = []
      let price = ipo.price * (0.9 + Math.random() * 0.2)
      for (let i = 10; i >= 0; i--) {
        history.push({ time: Date.now() - i * 60000, price })
        price = Math.max(1, price + (Math.random() - 0.5) * ipo.volatility * price)
      }
      
      newIPOStock = {
        ...ipo,
        price: history[history.length - 1].price,
        change: 0,
        changePercent: 0,
        history,
      }
    }
    
    // Delisting check (0.15% chance for cheap stocks)
    let delistedStock: Stock | null = null
    const delistableStocks = state.stocks.filter(s => 
      !s.isDelisted && 
      s.sector !== 'Metals' && 
      s.sector !== 'Utilities' &&
      s.price < 15 &&
      !state.positions.some(p => p.symbol === s.symbol)
    )
    
    if (delistableStocks.length > 0 && Math.random() < 0.0015) {
      delistedStock = delistableStocks[Math.floor(Math.random() * delistableStocks.length)]
    }
    
    // Stock split check (0.2% chance for high-priced stocks)
    let splitStock: Stock | null = null
    let splitTransactions: Transaction[] = []
    const splitCandidates = state.stocks.filter(s => !s.isDelisted && s.price > 500)
    if (splitCandidates.length > 0 && Math.random() < 0.002) {
      splitStock = splitCandidates[Math.floor(Math.random() * splitCandidates.length)]
    }
    
    const newStocks = state.stocks.map((stock) => {
      if (stock.isDelisted) return stock
      if (delistedStock && stock.symbol === delistedStock.symbol) {
        return { ...stock, isDelisted: true, delistedAt: Date.now() }
      }
      
      // Handle stock split
      if (splitStock && stock.symbol === splitStock.symbol) {
        const splitRatio = 4
        const newPrice = stock.price / splitRatio
        
        // Update position if exists
        const position = state.positions.find(p => p.symbol === stock.symbol && !p.isShort)
        if (position) {
          splitTransactions.push({
            id: `split-${Date.now()}`,
            symbol: stock.symbol,
            type: 'split',
            shares: position.shares * (splitRatio - 1),
            price: newPrice,
            timestamp: Date.now(),
          })
        }
        
        return {
          ...stock,
          price: newPrice,
          history: stock.history.map(h => ({ ...h, price: h.price / splitRatio })),
        }
      }
      
      const sentimentMod = newSentiment === 'bullish' ? 1.2 : newSentiment === 'bearish' ? 0.8 : 1
      
      let trend = Math.random() > 0.5 ? 1 : -1
      const modeVolatility = state.gameMode === 'chaos' ? 1.8 : state.gameMode === 'zen' ? 0.35 : 1
      let magnitude = Math.random() * stock.volatility * sentimentMod * modeVolatility
      
      if (worldEvent) {
        const severityMultiplier = worldEvent.severity === 'catastrophic' ? 1.5 : worldEvent.severity === 'major' ? 1.2 : 1
        magnitude *= 3 * severityMultiplier
        trend = worldEvent.impact === 'positive' ? 1 : -1
        
        // Metals inverse correlation during crashes
        if (stock.sector === 'Metals' && worldEvent.impact === 'negative') {
          trend = 1
          magnitude *= 0.5
        }
        // Utilities are defensive
        if (stock.sector === 'Utilities' && worldEvent.impact === 'negative') {
          magnitude *= 0.3
        }
      } else if (activeNews && activeNews.affectedStocks.includes(stock.symbol)) {
        magnitude *= 2
        trend = activeNews.impact === 'positive' ? 1 : activeNews.impact === 'negative' ? -1 : trend
      }
      
      const change = stock.price * magnitude * trend
      const newPrice = Math.max(0.01, stock.price + change)
      
      const newHistory = [
        ...stock.history.slice(-99),
        { time: Date.now(), price: newPrice },
      ]
      
      const previousPrice = stock.history[stock.history.length - 1]?.price || stock.price
      const priceChange = newPrice - previousPrice
      const changePercent = (priceChange / previousPrice) * 100
      
      return {
        ...stock,
        price: newPrice,
        change: priceChange,
        changePercent,
        history: newHistory,
      }
    })
    
    if (newIPOStock) {
      newStocks.push(newIPOStock)
    }
    
    // Check limit orders
    const { limitOrders } = get()
    const triggeredOrders: LimitOrder[] = []
    
    limitOrders.forEach((order) => {
      const stock = newStocks.find((s) => s.symbol === order.symbol)
      if (!stock || stock.isDelisted) return
      
      let shouldExecute = false
      if (order.orderType === 'limit') {
        if (order.type === 'buy' && stock.price <= order.targetPrice) shouldExecute = true
        if (order.type === 'sell' && stock.price >= order.targetPrice) shouldExecute = true
      } else if (order.orderType === 'stop') {
        if (order.type === 'buy' && stock.price >= order.targetPrice) shouldExecute = true
        if (order.type === 'sell' && stock.price <= order.targetPrice) shouldExecute = true
      }
      
      if (shouldExecute) {
        triggeredOrders.push(order)
      }
    })
    
    // Handle stock split positions
    let newPositions = [...state.positions]
    if (splitStock) {
      newPositions = newPositions.map(p => {
        if (p.symbol === splitStock!.symbol && !p.isShort) {
          return { ...p, shares: p.shares * 4, avgPrice: p.avgPrice / 4 }
        }
        return p
      })
      set({ splitCount: state.splitCount + 1 })
    }
    
    // Dividends (every 90 days)
    const newDaysPassed = state.daysPassed + 1
    let dividendCash = 0
    const dividendTransactions: Transaction[] = []
    
    if (newDaysPassed % 90 === 0) {
      state.positions.filter(p => !p.isShort).forEach((position) => {
        const stock = newStocks.find((s) => s.symbol === position.symbol)
        if (stock && stock.dividend > 0 && !stock.isDelisted) {
          const dividendAmount = (stock.dividend / 100 / 4) * stock.price * position.shares
          dividendCash += dividendAmount
          dividendTransactions.push({
            id: `div-${Date.now()}-${position.symbol}`,
            symbol: position.symbol,
            type: 'dividend',
            shares: position.shares,
            price: dividendAmount / position.shares,
            timestamp: Date.now(),
          })
        }
      })
    }
    
    // Interest on margin (charged daily)
    let interestCharge = 0
    const interestTransactions: Transaction[] = []
    if (state.marginUsed > 0) {
      interestCharge = state.marginUsed * (state.interestRate / 365)
      if (interestCharge > 0.01) {
        interestTransactions.push({
          id: `interest-${Date.now()}`,
          symbol: 'MARGIN',
          type: 'interest',
          shares: 0,
          price: -interestCharge,
          timestamp: Date.now(),
        })
      }
    }
    
    // Calculate total value
    const longPositionsValue = newPositions.filter(p => !p.isShort).reduce((total, pos) => {
      const stock = newStocks.find((s) => s.symbol === pos.symbol)
      return total + (stock ? stock.price * pos.shares : 0)
    }, 0)
    
    const shortPositionsLiability = newPositions.filter(p => p.isShort).reduce((total, pos) => {
      const stock = newStocks.find((s) => s.symbol === pos.symbol)
      return total + (stock ? stock.price * pos.shares : 0)
    }, 0)
    const shortMarginRequirement = getShortMarginRequirement(newPositions)
    const borrowedMarginDebt = Math.max(0, state.marginUsed - shortMarginRequirement)
    const newTotalValue = state.cash + dividendCash - interestCharge + longPositionsValue - shortPositionsLiability - borrowedMarginDebt
    
    // Margin call check
    let marginCallTriggered = false
    const marginCallTransactions: Transaction[] = []
    let newCash = state.cash + dividendCash - interestCharge
    let newMarginUsed = state.marginUsed
    
    if (state.marginEnabled && state.marginUsed > 0) {
      const equity = newTotalValue
      const marginRatio = equity / state.marginUsed
      
      if (marginRatio < MARGIN_CALL_THRESHOLD) {
        marginCallTriggered = true
        
        const longPositions = newPositions.filter(p => !p.isShort)
        for (const pos of longPositions) {
          const stock = newStocks.find(s => s.symbol === pos.symbol)
          if (!stock) continue
          
          const value = stock.price * pos.shares
          const repayableDebt = Math.max(0, newMarginUsed - shortMarginRequirement)
          const marginPayment = Math.min(value, repayableDebt)
          newCash += value - marginPayment
          newMarginUsed = Math.max(shortMarginRequirement, newMarginUsed - marginPayment)
          
          marginCallTransactions.push({
            id: `margin-${Date.now()}-${pos.symbol}`,
            symbol: pos.symbol,
            type: 'margin_call',
            shares: pos.shares,
            price: stock.price,
            timestamp: Date.now(),
          })
          
          const remainingBorrowedDebt = Math.max(0, newMarginUsed - shortMarginRequirement)
          const newEquity = newCash - shortPositionsLiability - remainingBorrowedDebt
          if (newMarginUsed === 0 || newEquity / newMarginUsed >= MARGIN_CALL_THRESHOLD) break
        }
        
        newPositions = newPositions.filter(p => 
          p.isShort || !marginCallTransactions.some(t => t.symbol === p.symbol)
        )
      }
    }
    
    // Handle delisted positions
    const delistedTransactions: Transaction[] = []
    if (delistedStock) {
      const delistedPos = state.positions.find(p => p.symbol === delistedStock!.symbol)
      if (delistedPos) {
        const compensation = delistedStock.price * delistedPos.shares * 0.1
        newCash += compensation
        delistedTransactions.push({
          id: `delist-${Date.now()}`,
          symbol: delistedStock.symbol,
          type: 'delisted',
          shares: delistedPos.shares,
          price: compensation / delistedPos.shares,
          timestamp: Date.now(),
        })
        newPositions = newPositions.filter(p => p.symbol !== delistedStock!.symbol)
      }
    }
    
    // Check achievements
    const newState = {
      ...state,
      stocks: newStocks,
      totalValue: newTotalValue,
      daysPassed: newDaysPassed,
    }
    
    const newlyUnlocked: string[] = []
    achievements.forEach((achievement) => {
      if (!state.unlockedAchievements.includes(achievement.id) && achievement.condition(newState)) {
        newlyUnlocked.push(achievement.id)
      }
    })
    
    // Build news array
    const newsUpdates = currentNews 
      ? [currentNews, ...state.newsEvents].slice(0, 25)
      : state.newsEvents
    
    if (delistedStock) {
      const delistNews: NewsEvent = {
        id: `delist-news-${Date.now()}`,
        headline: `DELISTED: ${delistedStock.symbol} removed from exchange`,
        impact: 'negative',
        affectedSectors: [delistedStock.sector],
        affectedStocks: [delistedStock.symbol],
        timestamp: Date.now(),
        multiplier: 0,
      }
      newsUpdates.unshift(delistNews)
    }
    
    if (newIPOStock) {
      const ipoNews: NewsEvent = {
        id: `ipo-news-${Date.now()}`,
        headline: `NEW IPO: ${newIPOStock.name} (${newIPOStock.symbol}) at $${newIPOStock.price.toFixed(2)}`,
        impact: 'positive',
        affectedSectors: [newIPOStock.sector],
        affectedStocks: [newIPOStock.symbol],
        timestamp: Date.now(),
        multiplier: 0,
      }
      newsUpdates.unshift(ipoNews)
    }
    
    if (splitStock) {
      const splitNews: NewsEvent = {
        id: `split-news-${Date.now()}`,
        headline: `STOCK SPLIT: ${splitStock.symbol} executes 4-for-1 split`,
        impact: 'positive',
        affectedSectors: [splitStock.sector],
        affectedStocks: [splitStock.symbol],
        timestamp: Date.now(),
        multiplier: 0,
      }
      newsUpdates.unshift(splitNews)
    }
    
    set({
      stocks: newStocks,
      totalValue: newTotalValue,
      daysPassed: newDaysPassed,
      cash: newCash,
      marginUsed: newMarginUsed,
      positions: newPositions,
      limitOrders: state.limitOrders,
      newsEvents: newsUpdates.slice(0, 25),
      transactions: [
        ...splitTransactions,
        ...marginCallTransactions,
        ...delistedTransactions,
        ...interestTransactions,
        ...dividendTransactions, 
        ...state.transactions
      ].slice(0, 100),
      unlockedAchievements: [...state.unlockedAchievements, ...newlyUnlocked],
      marginCallWarning: marginCallTriggered,
      marketSentiment: newSentiment,
      availableIPOs: newIPOStock 
        ? state.availableIPOs.filter(ipo => ipo.symbol !== newIPOStock!.symbol)
        : state.availableIPOs,
      highScore: Math.max(state.highScore, newTotalValue),
    })

    // Execute triggered orders only after publishing the new market prices. Keeping
    // failed orders pending avoids silently discarding orders without funds/shares.
    const executedOrderIds: string[] = []
    triggeredOrders.forEach((order) => {
      const current = get()
      const succeeded = order.isShort
        ? order.type === 'buy'
          ? current.coverShort(order.symbol, order.shares)
          : current.shortStock(order.symbol, order.shares)
        : order.type === 'buy'
          ? current.buyStock(order.symbol, order.shares)
          : current.sellStock(order.symbol, order.shares)

      if (succeeded) executedOrderIds.push(order.id)
    })

    if (executedOrderIds.length > 0) {
      set((current) => ({
        limitOrders: current.limitOrders.filter((order) => !executedOrderIds.includes(order.id)),
        totalValue: current.calculateTotalValue(),
      }))
    }
  },

  calculateTotalValue: () => {
    const state = get()
    const positionsValue = state.positions.reduce((total, pos) => {
      const stock = state.stocks.find((s) => s.symbol === pos.symbol)
      if (!stock) return total
      return pos.isShort
        ? total - stock.price * pos.shares
        : total + stock.price * pos.shares
    }, 0)
    const borrowedMarginDebt = Math.max(0, state.marginUsed - getShortMarginRequirement(state.positions))
    return state.cash + positionsValue - borrowedMarginDebt
  },

  usePowerUp: (powerUpId: string, cost: number) => {
    const state = get()
    if (!powerUpId || !isValidPrice(cost) || state.cash < cost || state.activePowerUps.includes(powerUpId)) {
      return false
    }
    
    set({
      cash: state.cash - cost,
      activePowerUps: [...state.activePowerUps, powerUpId],
    })
    set({ totalValue: get().calculateTotalValue() })
    
    // Auto-clear power-ups after duration
    setTimeout(() => {
      get().clearPowerUp(powerUpId)
    }, 30000) // 30 seconds
    
    return true
  },

  clearPowerUp: (powerUpId: string) => {
    const state = get()
    set({
      activePowerUps: state.activePowerUps.filter(id => id !== powerUpId),
    })
  },

  resetGame: () => {
    const state = get()
    const startingCash = state.gameMode === 'challenge' ? 50000 : state.gameMode === 'survival' ? 25000 : INITIAL_CASH
    
    set({
      cash: startingCash,
      positions: [],
      transactions: [],
      stocks: initializeStocks(Date.now()),
      selectedStock: 'TECH',
      gameSpeed: 1,
      isRunning: true,
      totalValue: startingCash,
      daysPassed: 0,
      limitOrders: [],
      watchlist: ['TECH', 'AUTO', 'GOLD', 'YOLO'],
      newsEvents: [],
      marginEnabled: state.gameMode === 'survival',
      marginUsed: 0,
      marginCallWarning: false,
      marketSentiment: 'neutral',
      availableIPOs: [...potentialIPOs],
      crashCount: 0,
      splitCount: 0,
      activePowerUps: [],
      winStreak: 0,
      lossStreak: 0,
      totalTrades: 0,
      profitableTrades: 0,
    })
  },
}))
