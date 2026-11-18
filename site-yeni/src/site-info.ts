// Sitenin iletişim bilgileri. Şirket kurulunca ve adresler belli olunca burası doldurulur;
// boş bırakılan alanlar sayfalarda "yakında" olarak görünür, uydurma bilgi yazılmaz.
export const CONTACT_EMAIL = ''; // örn. destek@alanadi.com

// Ücretsiz yapay zekâ araçlarının çağırdığı arka uç (uygulamanın API adresi).
// Sunucuda SITE_URL, bu sitenin adresine ayarlı olmalı; yoksa tarayıcı çağrıyı engeller.
import { APP_URL } from '~/navigation';
export const AI_API_URL = `${APP_URL}/api`;
