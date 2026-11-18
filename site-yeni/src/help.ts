// Destek sayfasındaki yardım maddeleri. Her cevap, ürünün gerçekte yaptığıyla sınırlıdır; uydurma vaat yoktur.
export type Help = { cat: string; q: string; a: string };

export const helpCategories = ['Başlarken', 'Müşteri onayı', 'Planlar ve ödeme', 'Ücretsiz araçlar'] as const;

export const help: Help[] = [
  { cat: 'Başlarken', q: 'Hangi kanallara paylaşım yapabilirim?', a: 'Instagram, Facebook, TikTok, YouTube, X, LinkedIn, Pinterest, Threads, Telegram ve Google İşletme başta olmak üzere 28’den fazla kanala paylaşım yapabilirsiniz. Tam liste Entegrasyonlar sayfasındadır. Kanalların kullanılabilirliği platformların kendi izin ve kurallarına bağlıdır.' },
  { cat: 'Başlarken', q: 'Hesabımı nasıl açarım, kanallarımı nasıl bağlarım?', a: 'Kaydolup panele girin, “kanal ekle” deyip kanalı seçin. Platformun kendi yetkilendirme ekranı açılır; orada izin verirsiniz. Şifreniz Postacı’ya ulaşmaz. Ücretsiz plan için kredi kartı gerekmez.' },
  { cat: 'Başlarken', q: 'Tek bir işletmeyim. Kullanabilir miyim?', a: 'Evet. Yalnızca kendi kanallarınızı planlayıp paylaşırsınız; müşteri onayı adımı isteğe bağlıdır.' },
  { cat: 'Başlarken', q: 'Ekibimdeki herkes aynı hesabı mı kullanacak?', a: 'Hayır. Plus plandan itibaren her ekip üyesi kendi kullanıcısıyla girer.' },
  { cat: 'Başlarken', q: 'Yayın zamanı gelince gönderi kendiliğinden mi yayımlanır?', a: 'Evet. Planladığınız tarih ve saatte Postacı gönderiyi yayımlar. Yayımlanamayan bir gönderi olursa bildirim alırsınız.' },

  { cat: 'Müşteri onayı', q: 'Müşterimin uygulama indirmesi ya da hesap açması gerekiyor mu?', a: 'Hayır. Onay bağlantısı telefonun tarayıcısında açılır. Müşteriniz gönderileri görür, onaylar ya da not yazarak düzeltme ister.' },
  { cat: 'Müşteri onayı', q: 'WhatsApp’tan müşteri onayı hangi planda?', a: 'Premium planda. Diğer planlarda onay bağlantısını başka bir yolla da gönderebilirsiniz.' },
  { cat: 'Müşteri onayı', q: 'Müşterim kendi hesaplarının şifresini bana vermek zorunda mı?', a: 'Hayır. Hesaplar platformların kendi yetkilendirme ekranıyla bağlanır; şifre paylaşılmaz. Müşteriniz bir davet bağlantısıyla hesabını kendisi bağlayabilir ve yetkiyi istediği an geri alabilir.' },
  { cat: 'Müşteri onayı', q: 'Müşterim değişiklik isterse ne olur?', a: 'Müşterinin notunu gönderinin üzerinde görürsünüz. Gönderiyi güncelleyip yeniden onaya gönderirsiniz. Hangi planın onaylandığını, hangisinin beklediğini tek ekranda takip edersiniz.' },
  { cat: 'Müşteri onayı', q: 'Aylık raporda neler var?', a: 'Seçtiğiniz döneme ait yayımlanmış gönderiler ve kanal rakamları bir rapor sayfasında toplanır. Sayfayı bağlantıyla müşterinize gönderebilir ya da tarayıcınızdan PDF olarak kaydedebilirsiniz. Raporda kendi adınız ve logonuz görünür.' },

  { cat: 'Planlar ve ödeme', q: 'Ücretsiz plan var mı?', a: 'Evet. 3 sosyal medya hesabı ve ayda 50 paylaşımla ücretsiz başlayabilirsiniz; kredi kartı gerekmez.' },
  { cat: 'Planlar ve ödeme', q: 'Fatura alabilir miyim?', a: 'Evet. Ödemeler TL ile alınır ve her ödeme için faturanız kesilir.' },
  { cat: 'Planlar ve ödeme', q: 'Planımı sonradan değiştirebilir miyim, iptal edebilir miyim?', a: 'Evet. Plan değiştirmek için bize yazmanız yeterli. Aboneliği istediğiniz zaman iptal edebilirsiniz; ödediğiniz dönemin sonuna kadar kullanmaya devam edersiniz.' },
  { cat: 'Planlar ve ödeme', q: 'Yıllık ödemede indirim var mı?', a: 'Evet. Yıllık ödemede aylık fiyata göre yaklaşık %27 indirim uygulanır.' },

  { cat: 'Ücretsiz araçlar', q: 'Ücretsiz araçları kullanmak için kayıt gerekiyor mu?', a: 'Hayır. Kayıt ya da kredi kartı gerekmez.' },
  { cat: 'Ücretsiz araçlar', q: 'Araçlara yazdığım metin ve yüklediğim görsel bir yere gönderiliyor mu?', a: 'Karakter sayacı, UTM oluşturucu, görsel araçları ve diğer araçlar tamamen tarayıcınızda çalışır; hiçbir şey sunucuya gönderilmez. Yalnızca yapay zekâ araçlarında yazdığınız konu, öneri üretmek için bir yapay zekâ sağlayıcısına iletilir; bu araçlarda kişisel ya da gizli bilgi yazmayın.' },
  { cat: 'Ücretsiz araçlar', q: 'Yapay zekâ aracı neden bazen “kullanılamıyor” diyor?', a: 'Yapay zekâ araçları günlük bir kotayla ücretsiz sunuluyor. Kota dolduğunda ya da sağlayıcı yanıt vermediğinde araç geçici olarak kapanır; yarın ya da biraz sonra tekrar deneyin.' },
  { cat: 'Ücretsiz araçlar', q: 'Özel gün takvimindeki bayram tarihleri nereden alınıyor?', a: 'Dinî günler Diyanet İşleri Başkanlığı’nın yıllık takvimine göredir; yeni takvim yayımlandıkça güncelliyoruz.' },
];

// Destek talebi formundaki kategoriler. Uygulamadaki liste (SUPPORT_CATEGORIES) ile aynı olmalı.
export const SUPPORT_CATEGORIES = ['Başlarken', 'Müşteri onayı', 'Planlar ve ödeme', 'Ücretsiz araçlar', 'Diğer'];
