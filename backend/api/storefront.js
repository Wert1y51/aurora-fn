import { handleCors, sendJson } from './_lib/auth.js';

export default function handler(req, res) {
  if (handleCors(req, res)) return;

  sendJson(res, 200, {
    refreshIntervalHrs: 24,
    dailyPurchaseHrs: 24,
    expiration: new Date(Date.now() + 86400_000).toISOString(),
    storefronts: [
      {
        name: 'BRWeeklyStorefront',
        catalogEntries: [
          {
            offerId: 'aurora-sx-catalyst-zero',
            title: 'Catalyst Zero',
            rarity: 'Legendary',
            price: 0,
            currencyType: 'MtxCurrency',
          },
        ],
      },
      {
        name: 'BRDailyStorefront',
        catalogEntries: [
          {
            offerId: 'aurora-sx-zeropoint-wrap',
            title: 'Zero Point Wrap',
            rarity: 'Epic',
            price: 0,
            currencyType: 'MtxCurrency',
          },
        ],
      },
    ],
  });
}
