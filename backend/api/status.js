import { handleCors, sendJson } from './_lib/auth.js';

export default function handler(req, res) {
  if (handleCors(req, res)) return;

  sendJson(res, 200, {
    service: 'Aurora FN Core',
    build: '10.40',
    engine: 'UE 4.23',
    nodes: {
      api: { status: 'online', region: process.env.VERCEL_REGION || 'fra1' },
      discordOAuth: {
        status: process.env.DISCORD_CLIENT_ID ? 'configured' : 'demo_ready',
      },
      database: {
        status: process.env.DATABASE_URL ? 'configured' : 'ephemeral_prelaunch',
      },
      gameserverEU: { status: 'planned_stage_04', pingEstimateMs: 28 },
    },
    updatedAt: new Date().toISOString(),
  });
}
