export default async function handler(req, res) {
  const { code, state, error } = req.query || {};
  const launcherMatch =
    typeof state === 'string' ? state.match(/^launcher:(\d{4,5})$/) : null;
  const launcherPort = launcherMatch ? Number(launcherMatch[1]) : null;
  const validPort =
    launcherPort !== null && launcherPort >= 1024 && launcherPort <= 65535;

  const failRedirect = (reason) => {
    if (validPort) {
      return res.redirect(
        302,
        `http://127.0.0.1:${launcherPort}/auth/callback?error=${encodeURIComponent(reason)}`
      );
    }
    return res.redirect(302, `/?auth_error=${encodeURIComponent(reason)}`);
  };

  if (error) {
    return failRedirect(String(error));
  }

  if (!code || typeof code !== 'string') {
    return failRedirect('missing_code');
  }

  const clientId = process.env.DISCORD_CLIENT_ID || '1580194927521038439';
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri =
    process.env.DISCORD_REDIRECT_URI ||
    'https://aurora-fn-bice.vercel.app/api/auth/discord/callback';

  if (!clientSecret) {
    return failRedirect('missing_secret');
  }

  try {
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenRes.ok) {
      return failRedirect('token_exchange_failed');
    }

    const tokenData = await tokenRes.json();
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return failRedirect('user_fetch_failed');
    }

    const user = await userRes.json();
    const avatarUrl = user.avatar
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=128`
      : '';
    const payload = {
      name: user.global_name || user.username || 'Player',
      provider: 'discord',
      id: user.id,
      avatar: avatarUrl,
    };

    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
    if (validPort) {
      return res.redirect(
        302,
        `http://127.0.0.1:${launcherPort}/auth/callback?discord_user=${encoded}`
      );
    }
    return res.redirect(302, `/?discord_user=${encoded}`);
  } catch {
    return failRedirect('oauth_error');
  }
}
