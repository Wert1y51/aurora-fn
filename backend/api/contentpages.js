import { handleCors, sendJson } from './_lib/auth.js';

export default function handler(req, res) {
  if (handleCors(req, res)) return;

  sendJson(res, 200, {
    _title: 'Fortnite Game',
    _activeDate: '2026-12-08T00:00:00.000Z',
    lastModified: new Date().toISOString(),
    battleroyalenews: {
      news: {
        _type: 'Battle Royale News',
        motds: [
          {
            id: 'aurora-1040-welcome',
            title: 'AURORA FN · SEASON X (10.40)',
            tabTitleOverride: 'Aurora 10.40',
            body: 'Чистый Daylight Frost интерфейс без визуального шума. Классический баланс 10.40, бесплатный шкафчик и поддержка Aurora ID.',
            sortingPriority: 100,
            spotlight: true,
          },
          {
            id: 'aurora-1040-rift',
            title: 'Зоны Разлома активны',
            tabTitleOverride: 'Rift Zones',
            body: 'Loot Lake Zero Point, Dusty Depot, Tilted Town, Retail Row и Starry Suburbs готовы к ротации.',
            sortingPriority: 90,
            spotlight: false,
          },
        ],
      },
    },
    dynamicbackgrounds: {
      backgrounds: {
        backgrounds: [
          {
            stage: 'season10',
            _type: 'DynamicBackground',
            key: 'lobby',
            theme: 'DaylightFrost',
          },
        ],
      },
    },
    playlistinformation: {
      playlist_info: {
        playlists: [
          { playlist_name: 'Playlist_DefaultSolo', display_name: 'SOLO · SEASON X (10.40)' },
          { playlist_name: 'Playlist_DefaultDuo', display_name: 'DUOS · SEASON X (10.40)' },
        ],
      },
    },
  });
}
