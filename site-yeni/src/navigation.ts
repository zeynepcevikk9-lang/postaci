import { getPermalink } from './utils/permalinks';

// Uygulamanın adresi. Giriş ve kayıt düğmeleri buraya gider.
export const APP_URL = 'https://posta.pointcraft.com.tr';

// Menü sekmeleri ana sayfadaki bölümlere kayar.
export const headerData = {
  links: [
    { text: 'Nasıl çalışır', href: '/#nasil-calisir' },
    { text: 'Özellikler', href: '/#ozellikler' },
    { text: 'Fiyatlar', href: '/#fiyatlar' },
    { text: 'Sorular', href: '/#sorular' },
  ],
  actions: [
    { variant: 'secondary', text: 'Giriş yap', href: `${APP_URL}/auth/login` },
    { variant: 'primary', text: 'Kaydol', href: `${APP_URL}/auth` },
  ],
};

export const footerData = {
  links: [
    {
      title: 'Ürün',
      links: [
        { text: 'Nasıl çalışır', href: '/#nasil-calisir' },
        { text: 'Özellikler', href: '/#ozellikler' },
        { text: 'Fiyatlar', href: '/#fiyatlar' },
        { text: 'Sorular', href: '/#sorular' },
        
      ],
    },
    {
      title: 'Hesap',
      links: [
        { text: 'Giriş yap', href: `${APP_URL}/auth/login` },
        { text: 'Kaydol', href: `${APP_URL}/auth` },
      ],
    },
  ],
  secondaryLinks: [
    { text: 'Kullanım Koşulları', href: getPermalink('/kullanim-kosullari') },
    { text: 'Gizlilik ve Kişisel Veriler', href: getPermalink('/gizlilik') },
  ],
  socialLinks: [],
  footNote: `© ${new Date().getFullYear()} Postacı`,
};
