import crypto from 'node:crypto';
import {
  getMemoryUsers,
  handleCors,
  hashPassword,
  readBody,
  sendJson,
  signJwt,
  verifyPassword,
} from '../_lib/auth.js';

export default async function handler(req, res) {
  if (handleCors(req, res)) return;
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const body = await readBody(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const nickname = String(body.nickname || email.split('@')[0] || 'AuroraPlayer').trim().slice(0, 20);

  if (!email.includes('@') || !email.includes('.')) {
    return sendJson(res, 400, { error: 'Укажи корректный Email' });
  }
  if (password.length < 6) {
    return sendJson(res, 400, { error: 'Пароль должен быть не короче 6 символов' });
  }

  const users = getMemoryUsers();
  let user = users.get(email);

  if (user) {
    if (!verifyPassword(password, user.passwordHash)) {
      return sendJson(res, 401, { error: 'Неверный пароль для этого Email' });
    }
  } else {
    user = {
      id: crypto.randomUUID(),
      email,
      name: nickname || 'AuroraPlayer',
      provider: 'email',
      tag: `#SX-${String(Math.floor(1000 + Math.random() * 8999))}`,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    users.set(email, user);
  }

  const token = signJwt({ sub: user.id, name: user.name, provider: user.provider, tag: user.tag });

  return sendJson(res, 200, {
    token,
    user: {
      id: user.id,
      name: user.name,
      provider: user.provider,
      tag: user.tag,
      build: '10.40',
    },
  });
}
