import crypto from 'node:crypto';
import { handleCors, readBody, sendJson, signJwt } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;

  // If Discord OAuth2 env vars are configured, GET redirects to Discord
  if (req.method === 'GET') {
    const clientId = process.env.DISCORD_CLIENT_ID;
    const redirectUri = process.env.DISCORD_REDIRECT_URI;
    if (!clientId || !redirectUri) {
      return sendJson(res, 200, {
        configured: false,
        mode: 'demo',
        message: 'Set DISCORD_CLIENT_ID and DISCORD_REDIRECT_URI in Vercel Environment Variables to enable live OAuth2.',
      });
    }
    const url = new URL('https://discord.com/api/oauth2/authorize');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', 'identify');
    res.statusCode = 302;
    res.setHeader('Location', url.toString());
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const body = await readBody(req);
  const nickname = String(body.nickname || 'ZeroFrost').trim().slice(0, 20) || 'ZeroFrost';
  const id = crypto.randomUUID();
  const tag = `#SX-${String(Math.floor(1000 + Math.random() * 8999))}`;
  const token = signJwt({ sub: id, name: nickname, provider: 'discord', tag });

  return sendJson(res, 200, {
    token,
    mode: process.env.DISCORD_CLIENT_ID ? 'oauth_ready' : 'demo',
    user: {
      id,
      name: nickname,
      provider: 'discord',
      tag,
      build: '10.40',
    },
  });
}
