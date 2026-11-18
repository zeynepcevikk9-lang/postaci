// Destek sayfalarının tarayıcı tarafı ortak kodu. İstekler uygulamanın /public/support uçlarına gider.
import { AI_API_URL } from '~/site-info';

// Yalnızca yerel geliştirmede yerel test sunucusuna gider; canlı sitede etkisi yoktur.
export const API = typeof location !== 'undefined' && location.hostname === 'localhost' ? 'http://127.0.0.1:4600' : AI_API_URL;

export const STATUS: Record<string, { label: string; tone: string }> = {
  WAITING_SUPPORT: { label: 'Destek yanıtı bekliyor', tone: 'st-support' },
  WAITING_USER: { label: 'Kullanıcıdan yanıt bekliyor', tone: 'st-user' },
  RESOLVED: { label: 'Çözüldü', tone: 'st-done' },
};

export const formatDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });

// Sunucu yanıtı: { ok, status, data }. Ağ hatasında status 0.
export async function call(path: string, method: 'GET' | 'POST', body?: unknown) {
  try {
    const res = await fetch(`${API}/public/support${path}`, {
      method,
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
    let data: any = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

export function errorText(status: number, fallback = 'İşlem yapılamadı. Biraz sonra tekrar deneyin.') {
  if (status === 0) return 'Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.';
  if (status === 429) return 'Çok fazla deneme yaptınız. Lütfen daha sonra tekrar deneyin.';
  if (status === 503) return 'Destek sistemi şu an kullanılamıyor. Biraz sonra tekrar deneyin.';
  if (status === 404) return 'Talep bulunamadı. Bağlantıyı kontrol edin.';
  return fallback;
}

// Metni HTML olarak değil, düz metin olarak ekler
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
