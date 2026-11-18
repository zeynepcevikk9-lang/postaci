// Müşteri yorumları. BU DİZİ BOŞ OLDUĞU SÜRECE "Müşterilerimiz ne diyor?" bölümü sitede görünmez.
// Yalnızca gerçek müşterilerin, izniyle verdiği yorumları ekleyin. Uydurma yorum koymayın.
//
// Örnek (gerçek bir yorum geldiğinde açıp doldurun):
// { ad: 'Ayşe Y.', unvan: 'Sosyal medya yöneticisi', metin: 'Üç müşterimin onayını artık tek mesajla alıyorum.' },
export type Yorum = { ad: string; unvan: string; metin: string };

export const yorumlar: Yorum[] = [];
