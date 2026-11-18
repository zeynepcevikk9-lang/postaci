// Entegrasyonlar. Menü, /entegrasyonlar sayfası ve platform sayfaları buradan beslenir.
// Liste uygulamadaki sağlayıcılarla uyumludur. `page: true` olanların kendi sayfası vardır.
export type Integration = { n: string; slug: string; desc: string; page?: boolean };
export type IntegrationGroup = { key: string; name: string; sub: string; items: Integration[] };

const s = (n: string, slug: string, desc: string, page = false): Integration => ({ n, slug, desc, page });

export const integrationGroups: IntegrationGroup[] = [
  {
    key: 'sosyal-aglar',
    name: 'Sosyal ağlar',
    sub: 'Gönderi ve video paylaşımı için en çok kullanılan kanallar.',
    items: [
      s('Instagram', 'instagram', 'Gönderilerinizi takvimde planlayın, müşteri onayına sunun ve zamanı gelince yayımlayın.', true),
      s('Facebook', 'facebook', 'Facebook sayfalarınız için gönderileri planlayın ve onaylatın.', true),
      s('TikTok', 'tiktok', 'Videolarınızı planlayın, ekip ve müşteriyle onay sürecini tek yerden yürütün.', true),
      s('YouTube', 'youtube', 'Video yayınlarınızı takvimde görün ve zamanlayın.', true),
      s('LinkedIn', 'linkedin', 'Profil ve şirket sayfası gönderilerinizi planlayın.', true),
      s('X', 'x', 'Gönderilerinizi planlayın ve yayın akışınızı takvimde görün.', true),
      s('Pinterest', 'pinterest', 'Pinlerinizi planlayın ve diğer kanallarınızla birlikte yönetin.', true),
      s('Threads', 'threads', 'Threads gönderilerinizi diğer kanallarla aynı takvimden yönetin.', true),
      s('Google İşletme', 'google-isletme', 'İşletme profilinize gönderi ve duyuruları planlayın.', true),
    ],
  },
  {
    key: 'topluluk',
    name: 'Topluluk ve mesajlaşma',
    sub: 'Topluluklarınıza ve kanallarınıza yazı gönderin.',
    items: [
      s('Telegram', 'telegram', 'Telegram kanal ve gruplarınıza gönderileri planlayın.', true),
      s('Discord', 'discord', 'Discord sunucunuzdaki kanallara gönderi planlayın.'),
      s('Slack', 'slack', 'Slack kanallarına gönderi planlayın.'),
      s('Reddit', 'reddit', 'Reddit topluluklarına gönderi planlayın.'),
      s('Mastodon', 'mastodon', 'Mastodon hesabınıza gönderi planlayın.'),
      s('Bluesky', 'bluesky', 'Bluesky gönderilerinizi planlayın.'),
      s('Lemmy', 'lemmy', 'Lemmy topluluklarına gönderi planlayın.'),
      s('Twitch', 'twitch', 'Twitch kanalınız için duyuru planlayın.'),
      s('Kick', 'kick', 'Kick kanalınız için duyuru planlayın.'),
      s('VK', 'vk', 'VK sayfanıza gönderi planlayın.'),
      s('MeWe', 'mewe', 'MeWe hesabınıza gönderi planlayın.'),
      s('Nostr', 'nostr', 'Nostr’a gönderi planlayın.'),
      s('Farcaster', 'farcaster', 'Farcaster’a gönderi planlayın.'),
    ],
  },
  {
    key: 'yayin',
    name: 'Blog ve yayın',
    sub: 'Uzun yazıları ve içerikleri blog platformlarına gönderin.',
    items: [
      s('WordPress', 'wordpress', 'WordPress sitenize yazı gönderin.'),
      s('Medium', 'medium', 'Medium’a yazı gönderin.'),
      s('Dev.to', 'dev-to', 'Dev.to’ya yazı gönderin.'),
      s('Hashnode', 'hashnode', 'Hashnode’a yazı gönderin.'),
      s('Tumblr', 'tumblr', 'Tumblr blogunuza gönderi planlayın.'),
      s('Dribbble', 'dribbble', 'Dribbble’a çalışma paylaşın.'),
      s('Skool', 'skool', 'Skool topluluğunuza gönderi planlayın.'),
      s('Whop', 'whop', 'Whop topluluğunuza gönderi planlayın.'),
      s('Listmonk', 'listmonk', 'Listmonk ile e-posta bülteni gönderin.'),
    ],
  },
];

export const allIntegrations = integrationGroups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.key })));
