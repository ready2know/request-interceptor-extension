type Marketplace = 'csfloat' | 'csmoney' | 'buff163' | null;

export function detectMarketplace(url: string): Marketplace {
  if (url.includes('csfloat.com')) {
    return 'csfloat';
  }
  if (url.includes('cs.money')) {
    return 'csmoney';
  }
  if (url.includes('buff.163.com')) {
    return 'buff163';
  }
  return null;
}

export function shouldInterceptUrl(url: string): boolean {
  return detectMarketplace(url) !== null;
}

export const MARKETPLACE_PATTERNS = [
  '*://*.csfloat.com/*',
  '*://csfloat.com/*',
  '*://cs.money/*',
  '*://*.cs.money/*',
  '*://buff.163.com/*',
  '*://*.buff.163.com/*'
];

