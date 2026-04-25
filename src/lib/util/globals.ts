export const EXTENSION_NAME = "Interceptor";

export const EVENTS = {
	SEND_TO_BACKGROUND: "SEND_TO_BACKGROUND",
};

export const MESSAGES = {
	FORWARD_REQUEST: "forwardRequest",
};

export const INJECTION_DOMAINS = [
	"aim.market",
	"avan.market",
	"bitskins.com",
	"buff.163.com",
	"buff.market",
	"cs.money",
	"csfloat.com",
	"dmarket.com",
	"gamerpay.gg",
	"shadowpay.com",
	"skin.place",
	"skinbaron.de",
	"skinbid.com",
	"skinflow.gg",
	"skinout.gg",
	"skinport.com",
	"skinsmonkey.com",
	"skinswap.com",
	"swap.gg",
	"tradeit.gg",
	"waxpeer.com",
	"white.market",
];

export const TRACKING_API = [
	"https://csfloat.com/api/v1/listings",
	"https://cs.money/*/market/sell-orders",
	"https://cs.money/*/load_bots_inventory/730",
	"https://buff.163.com/api/market/goods",
	"https://aim.market/v1/api/graphql",
	"https://csfloat.com/api/v1/listings/*",
	"https://csfloat.com/api/v1/listings/*/*",
];
