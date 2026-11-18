---
title: 'UTM ile hangi paylaşımın ziyaretçi getirdiğini görün'
excerpt: 'Bağlantının sonuna eklenen üç küçük etiket, “bu gönderi işe yaradı mı?” sorusunu tahminden çıkarıp ölçüme çevirir.'
publishDate: 2026-11-14
category: 'Ölçüm'
author: 'Postacı'
---

Bir gönderi beğeni alabilir ama web sitenize kimseyi getirmemiş olabilir. Hangi paylaşımın gerçekten ziyaretçi getirdiğini görmenin en basit yolu **UTM etiketleridir**.

## UTM nedir?

Bağlantının sonuna eklenen, `utm_` ile başlayan küçük parametrelerdir. Ziyaretçi bağlantıya tıkladığında bu bilgiler analiz aracınıza (örneğin Google Analytics) ulaşır ve ziyaretin nereden geldiği raporlarda görünür.

## Üç temel etiket

- **utm_source:** Trafiğin geldiği yer. Örnek: `instagram`, `facebook`, `bulten`.
- **utm_medium:** Yolun türü. Örnek: `social`, `email`.
- **utm_campaign:** Kampanyanın adı. Örnek: `yaz-indirimi`.

Gerekirse `utm_content` ile aynı kampanyadaki farklı görselleri ya da metinleri ayırabilirsiniz.

## Örnek

Yaz indirimini Instagram’da duyuruyorsanız bağlantınız şöyle görünebilir:

`https://www.ornek.com/indirim?utm_source=instagram&utm_medium=social&utm_campaign=yaz-indirimi`

## Dikkat edilecek üç şey

1. **Küçük harf kullanın.** “Instagram” ile “instagram” raporlarda ayrı satır olur.
2. **Aynı yazımı koruyun.** Ekipte herkes aynı kaynak adlarını kullanmalı.
3. **Kendi sitenizin içindeki bağlantılara UTM eklemeyin.** Bu, ziyaretin gerçek kaynağını bozar.

Etiketleri elle yazmak yerine [UTM bağlantı oluşturucumuzu](/araclar/utm-olusturucu) kullanabilirsiniz; bilgileriniz tarayıcınızdan çıkmaz.
