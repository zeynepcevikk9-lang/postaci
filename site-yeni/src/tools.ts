// Ücretsiz araçlar. Menü, araç dizini ve her araç sayfasındaki "Tüm araçlar" kartları buradan beslenir.
// Hepsi tarayıcıda çalışır; yazılan ya da yüklenen hiçbir şey sunucuya gönderilmez.
export type Tool = { slug: string; name: string; desc: string; icon: string; cat: string };
export type Category = { key: string; name: string };

export const categories: Category[] = [
  { key: 'genel', name: 'Genel' },
  { key: 'instagram', name: 'Instagram' },
  { key: 'facebook', name: 'Facebook' },
  { key: 'linkedin', name: 'LinkedIn' },
  { key: 'youtube', name: 'YouTube' },
  { key: 'tiktok', name: 'TikTok' },
  { key: 'x', name: 'X' },
  { key: 'pinterest', name: 'Pinterest' },
];

const ICON = {
  calendar: 'M7 2v3M17 2v3M3.5 9h17M5 4.5h14A1.5 1.5 0 0120.5 6v13A1.5 1.5 0 0119 20.500H5A1.5 1.5 0 013.500 19V6A1.5 1.5 0 015 4.500z',
  text: 'M4 7V5h16v2M12 5v14M9 19h6',
  link: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1',
  ratio: 'M4 6h16v12H4zM8 10h8v4H8z',
  percent: 'M19 5L5 19M7.500 8a1.500 1.500 0 100-3 1.500 1.500 0 000 3zM16.500 19a1.500 1.500 0 100-3 1.500 1.500 0 000 3z',
  compress: 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
  resize: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.500 20a7.500 7.500 0 0115 0',
  hash: 'M5 9h14M5 15h14M10 4L8 20M16 4l-2 16',
  case: 'M3 17l4-10 4 10M4.500 14h5M14 7h6M14 12h5M14 17h4',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  circle: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 15a3 3 0 100-6 3 3 0 000 6z',
  dice: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zM8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01',
  play: 'M4 6h16v12H4zM10 9.500v5l4.500-2.500z',
  spark: 'M12 4l1.800 4.700L18.500 10.500l-4.700 1.800L12 17l-1.800-4.700L5.500 10.500l4.700-1.800z',
};

const platformNames: Record<string, string> = Object.fromEntries(categories.map((c) => [c.key, c.name]));

// Yapay zekâ araçları: arka uçtaki /public/ai-tools/<tür> ile eşleşir. Platform x tür matrisinden üretilir.
// Her tür için görev metni sunucuda sabittir; burada yalnızca sayfa adı, açıklama ve örnek metin vardır.
type AiKind = { noun: string; desc: string; base: string; label: string; placeholder: string; max?: number; sequence?: boolean };
const AI_KINDS: Record<string, AiKind> = {
  bio: { noun: 'bio oluşturucu', base: 'bio-olusturucu', desc: 'Profiliniz için üç farklı kısa biyografi önerisi alın.', label: 'Siz ya da işletmeniz', placeholder: 'Örn. İstanbul’da el yapımı seramik atölyesi işletiyorum, kupa ve tabak satıyorum.' },
  hook: { noun: 'açılış cümlesi oluşturucu', base: 'hook-olusturucu', desc: 'Gönderinizin ilk cümlesi için dikkat çekici beş öneri alın.', label: 'Gönderinin konusu', placeholder: 'Örn. Yeni sezon keten gömlekler mağazamızda.' },
  caption: { noun: 'açıklama yazısı oluşturucu', base: 'aciklama-olusturucu', desc: 'Gönderiniz için üç farklı açıklama yazısı önerisi alın.', label: 'Gönderinin konusu', placeholder: 'Örn. Hafta sonu kafemizde canlı müzik var.' },
  hashtag: { noun: 'hashtag oluşturucu', base: 'hashtag-olusturucu', desc: 'Konunuza uygun on hashtag önerisi alın.', label: 'Gönderinin konusu', placeholder: 'Örn. Yaz sezonu için yeni çanta koleksiyonu.' },
  post: { noun: 'gönderi oluşturucu', base: 'gonderi-olusturucu', desc: 'Açılış, gövde ve harekete çağrısıyla üç tam gönderi metni alın.', label: 'Gönderinin konusu', placeholder: 'Örn. Dükkânımızda hafta sonu indirim günleri başlıyor.' },
  rewrite: { noun: 'gönderi yeniden yazıcı', base: 'yeniden-yazici', desc: 'Mevcut metninizi aynı anlamla üç farklı biçimde yeniden yazdırın.', label: 'Yeniden yazılacak metin', placeholder: 'Metninizi buraya yapıştırın…', max: 800 },
  idea: { noun: 'içerik fikri oluşturucu', base: 'icerik-fikri-olusturucu', desc: 'Alanınıza uygun altı gönderi fikri alın.', label: 'İşletmeniz ya da hesabınızın alanı', placeholder: 'Örn. Küçük bir yoga stüdyosuyuz.' },
  cta: { noun: 'harekete çağrı oluşturucu', base: 'cta-olusturucu', desc: 'Gönderi sonu için beş kısa harekete çağrı cümlesi alın.', label: 'Gönderinin konusu', placeholder: 'Örn. Yeni ürünlerimiz için randevu alın.' },
  reply: { noun: 'yorum yanıtı oluşturucu', base: 'yorum-yaniti-olusturucu', desc: 'Bir yoruma verilebilecek üç nazik yanıt önerisi alın.', label: 'Yanıtlanacak yorum', placeholder: 'Örn. Ürün ne zaman stoğa gelir?', max: 600 },
  calendar: { noun: 'içerik takvimi oluşturucu', base: 'icerik-takvimi-olusturucu', desc: 'Alanınıza göre yedi günlük içerik planı taslağı alın.', label: 'İşletmeniz ya da hesabınızın alanı', placeholder: 'Örn. Evcil hayvan mamaları satan bir mağazayız.', sequence: true },
  username: { noun: 'kullanıcı adı oluşturucu', base: 'kullanici-adi-olusturucu', desc: 'Konunuza uygun on kullanıcı adı önerisi alın.', label: 'Siz ya da işletmeniz', placeholder: 'Örn. Bursa’da çiçekçi dükkânı.' },
  carousel: { noun: 'kaydırmalı gönderi (carousel) oluşturucu', base: 'carousel-icerik-olusturucu', desc: 'Yedi slaytlık kaydırmalı gönderi taslağı alın.', label: 'Gönderinin konusu', placeholder: 'Örn. Evde cilt bakımı için beş adım.', sequence: true },
  reels: { noun: 'Reels senaryosu oluşturucu', base: 'reels-senaryo-olusturucu', desc: 'Altı sahnelik kısa video senaryosu taslağı alın.', label: 'Videonun konusu', placeholder: 'Örn. Atölyemizde bir kupanın yapılışı.', sequence: true },
  story: { noun: 'hikâye içeriği oluşturucu', base: 'hikaye-icerik-olusturucu', desc: 'Beş kareli hikâye dizisi taslağı alın.', label: 'Hikâyenin konusu', placeholder: 'Örn. Yeni menümüzü tanıtıyoruz.', sequence: true },
  thread: { noun: 'seri (thread) oluşturucu', base: 'thread-olusturucu', desc: 'Altı gönderilik bir seri taslağı alın.', label: 'Serinin konusu', placeholder: 'Örn. Küçük işletmeler için dört vergi hatırlatması.', sequence: true },
  title: { noun: 'başlık oluşturucu', base: 'baslik-olusturucu', desc: 'İçeriğiniz için beş başlık önerisi alın.', label: 'İçeriğin konusu', placeholder: 'Örn. Evde kahve demleme yöntemleri.' },
  description: { noun: 'açıklama metni oluşturucu', base: 'aciklama-metni-olusturucu', desc: 'İçeriğiniz için üç farklı açıklama metni alın.', label: 'İçeriğin konusu', placeholder: 'Örn. Başlangıç seviyesi yoga dersi.' },
  script: { noun: 'kısa video senaryosu oluşturucu', base: 'senaryo-olusturucu', desc: 'Beş sahnelik kısa video senaryosu taslağı alın.', label: 'Videonun konusu', placeholder: 'Örn. Ürünümüzü 30 saniyede tanıtmak.', sequence: true },
};
// Hangi platformda hangi türler olsun. "genel": platformdan bağımsız (kullanıcı kutudan seçer).
const AI_MATRIX: Record<string, string[]> = {
  genel: ['bio', 'hook', 'caption', 'hashtag', 'post', 'rewrite', 'idea', 'cta', 'reply', 'calendar', 'username'],
  instagram: ['caption', 'hashtag', 'post', 'bio', 'hook', 'rewrite', 'carousel', 'reels', 'story'],
  facebook: ['caption', 'hashtag', 'post', 'bio', 'hook', 'rewrite'],
  linkedin: ['caption', 'hashtag', 'post', 'bio', 'hook', 'rewrite'],
  youtube: ['title', 'description', 'hashtag', 'script', 'hook', 'bio'],
  tiktok: ['caption', 'hashtag', 'script', 'hook', 'bio', 'rewrite'],
  x: ['thread', 'hashtag', 'post', 'hook', 'bio', 'rewrite'],
  pinterest: ['title', 'description', 'hashtag', 'caption'],
};
export const aiToolDefs = Object.entries(AI_MATRIX).flatMap(([platform, kinds]) =>
  kinds.map((key) => {
    const k = AI_KINDS[key];
    const pname = platform === 'genel' ? '' : platformNames[platform] + ' ';
    return {
      key,
      platform,
      slug: platform === 'genel' ? `ai-${k.base}` : `${platform}-ai-${k.base}`,
      name: `Yapay zekâ ${pname}${k.noun}`,
      desc: platform === 'genel' ? k.desc : k.desc.replace('Gönderinizin', platformNames[platform] + ' gönderinizin'),
      label: k.label,
      placeholder: k.placeholder,
      max: k.max || 400,
      sequence: !!k.sequence,
    };
  })
);

// Platformlara göre önerilen görsel ölçüleri (piksel). Yaygın olarak önerilen değerlerdir;
// platformlar zamanla değiştirebilir.
export const platformSizes: Record<string, { label: string; w: number; h: number }[]> = {
  instagram: [
    { label: 'Kare gönderi', w: 1080, h: 1080 },
    { label: 'Dikey gönderi (4:5)', w: 1080, h: 1350 },
    { label: 'Hikâye ve Reels (9:16)', w: 1080, h: 1920 },
  ],
  facebook: [
    { label: 'Yatay gönderi', w: 1200, h: 630 },
    { label: 'Kare gönderi', w: 1080, h: 1080 },
    { label: 'Hikâye (9:16)', w: 1080, h: 1920 },
  ],
  linkedin: [
    { label: 'Yatay gönderi', w: 1200, h: 627 },
    { label: 'Kare gönderi', w: 1080, h: 1080 },
    { label: 'Dikey gönderi (4:5)', w: 1080, h: 1350 },
  ],
  youtube: [{ label: 'Video küçük resmi', w: 1280, h: 720 }],
  tiktok: [{ label: 'Dikey video kapağı (9:16)', w: 1080, h: 1920 }],
  x: [
    { label: 'Yatay gönderi (16:9)', w: 1600, h: 900 },
    { label: 'Kare gönderi', w: 1080, h: 1080 },
  ],
  pinterest: [
    { label: 'Standart pin (2:3)', w: 1000, h: 1500 },
    { label: 'Kare pin', w: 1000, h: 1000 },
  ],
};


const profilePlatforms = ['instagram', 'facebook', 'linkedin', 'youtube', 'tiktok', 'x'];

const ai: Tool[] = aiToolDefs.map((t) => ({ slug: t.slug, name: t.name, desc: t.desc, icon: ICON.spark, cat: t.platform }));

const generic: Tool[] = [
  { slug: 'ozel-gun-takvimi', name: 'Özel gün takvimi', desc: 'Resmî tatiller, bayramlar ve alışveriş günleri. Takvime ekleyin ya da PDF kaydedin.', icon: ICON.calendar, cat: 'genel' },
  { slug: 'karakter-sayaci', name: 'Sosyal medya karakter sayacı', desc: 'Yazınızın X, Instagram, LinkedIn ve diğer kanallardaki sınıra göre durumunu görün.', icon: ICON.text, cat: 'genel' },
  { slug: 'utm-olusturucu', name: 'UTM bağlantı oluşturucu', desc: 'Kampanya bağlantılarınıza kaynak, mecra ve kampanya adı ekleyin.', icon: ICON.link, cat: 'genel' },
  { slug: 'en-boy-orani-hesaplayici', name: 'En-boy oranı hesaplayıcı', desc: 'Bir görselin oranını bulun, yeni genişliğe göre yüksekliği hesaplayın.', icon: ICON.ratio, cat: 'genel' },
  { slug: 'etkilesim-orani-hesaplayici', name: 'Etkileşim oranı hesaplayıcı', desc: 'Beğeni, yorum ve paylaşım sayılarından etkileşim oranını bulun.', icon: ICON.percent, cat: 'genel' },
  { slug: 'gorsel-sikistirici', name: 'Görsel sıkıştırıcı', desc: 'Görselin dosya boyutunu küçültün; yükleme hızlansın, kalite kabul edilebilir kalsın.', icon: ICON.compress, cat: 'genel' },
  { slug: 'profil-fotografi-olusturucu', name: 'Profil fotoğrafı oluşturucu', desc: 'Fotoğrafınızı kare ya da daire olarak kırpın, 1080 × 1080 PNG indirin.', icon: ICON.user, cat: 'genel' },
  { slug: 'hashtag-bicimlendirici', name: 'Hashtag biçimlendirici', desc: 'Kelime listenizi tek tıkla hashtag’lere çevirin; boşlukları ve tekrarları temizleyin.', icon: ICON.hash, cat: 'genel' },
  { slug: 'buyuk-kucuk-harf-donusturucu', name: 'Türkçe büyük/küçük harf dönüştürücü', desc: 'İ, ı, Ş gibi harfleri bozmadan metni büyük, küçük ya da başlık biçimine çevirin.', icon: ICON.case, cat: 'genel' },
  { slug: 'instagram-izgara-olusturucu', name: 'Instagram ızgara oluşturucu', desc: 'Tek görseli profil ızgarasında bölünmüş bir bütün görünecek şekilde parçalara ayırın.', icon: ICON.grid, cat: 'instagram' },
  { slug: 'instagram-one-cikan-kapak-olusturucu', name: 'Instagram öne çıkan kapak oluşturucu', desc: 'Renk ve simgeyle öne çıkan hikâye kapağı hazırlayın.', icon: ICON.circle, cat: 'instagram' },
  { slug: 'instagram-cekilis-araci', name: 'Instagram çekiliş aracı', desc: 'Katılımcı listesinden rastgele ve adil biçimde kazanan seçin.', icon: ICON.dice, cat: 'instagram' },
  { slug: 'youtube-kucuk-resim-onizleme', name: 'YouTube küçük resim önizleme', desc: 'Küçük resminizin ve başlığınızın video listesinde nasıl görüneceğine bakın.', icon: ICON.play, cat: 'youtube' },
];

const profiles: Tool[] = profilePlatforms.map((p) => ({
  slug: `${p}-profil-fotografi-olusturucu`,
  name: `${platformNames[p]} profil fotoğrafı oluşturucu`,
  desc: `Fotoğrafınızı ${platformNames[p]} profili için kırpın ve indirin.`,
  icon: ICON.user,
  cat: p,
}));

const resizers: Tool[] = Object.keys(platformSizes).map((p) => ({
  slug: `${p}-gorsel-boyutlandirici`,
  name: `${platformNames[p]} görsel boyutlandırıcı`,
  desc: `Görselinizi ${platformNames[p]} için önerilen ölçülere getirin.`,
  icon: ICON.resize,
  cat: p,
}));

export const tools: Tool[] = [...ai, ...generic, ...profiles, ...resizers];
export const profileTools = profilePlatforms.map((p) => ({ key: p, name: platformNames[p], tool: `${p}-profil-fotografi-olusturucu` }));
export const resizerPlatforms = Object.keys(platformSizes).map((p) => ({ key: p, name: platformNames[p], tool: `${p}-gorsel-boyutlandirici` }));
