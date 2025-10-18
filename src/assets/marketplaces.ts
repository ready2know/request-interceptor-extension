// Marketplace icons
import steamIcon from "~assets/marketplaces/steam.png"
import csfloatIcon from "~assets/marketplaces/csfloat.png"
import buff163Icon from "~assets/marketplaces/buff163.png"
import csmoneyMarketIcon from "~assets/marketplaces/csmoney_market.png"
import csmoneyTradeIcon from "~assets/marketplaces/csmoney_trade.png"

export const marketplaceIcons = {
  steam: steamIcon,
  csfloat: csfloatIcon,
  buff163: buff163Icon,
  csmoney_market: csmoneyMarketIcon,
  csmoney_trade: csmoneyTradeIcon,
}

export type MarketplaceId = keyof typeof marketplaceIcons
