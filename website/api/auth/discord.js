export default function handler(req, res) {
  const clientId = process.env.DISCORD_CLIENT_ID || '1500194927521038439';
  const redirectUri =
    process.env.DISCORD_REDIRECT_URI ||
    'https://aurora-fn-bice.vercel.app/api/auth/discord/callback';

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'identify',
  });

  res.redirect(302, `https://discord.com/api/oauth2/authorize?${params.toString()}`);
}
