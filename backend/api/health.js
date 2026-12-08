import { handleCors, sendJson } from './_lib/auth.js';

export default function handler(req, res) {
  if (handleCors(req, res)) return;

  sendJson(res, 200, {
    ok: true,
    service: 'aurora-backend',
    brand: 'Aurora FN',
    build: '10.40',
    changelist: 'CL-9127471',
    season: 'Chapter 1 · Season X',
    stage: 'pre-launch',
    timestamp: new Date().toISOString(),
  });
}
