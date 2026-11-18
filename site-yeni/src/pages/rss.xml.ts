import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export const prerender = true;

export async function GET(context: { site?: URL }) {
  const posts = (await getCollection('post', (p) => !p.data.draft)).sort(
    (a, b) => (b.data.publishDate?.getTime() ?? 0) - (a.data.publishDate?.getTime() ?? 0)
  );
  return rss({
    title: 'Postacı Blog',
    description: 'Sosyal medya planlama, müşteri onayı ve raporlama üzerine yazılar.',
    site: context.site ?? 'https://site.pointcraft.com.tr',
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.excerpt,
      pubDate: p.data.publishDate,
      link: `/blog/${p.id}`,
    })),
    customData: '<language>tr</language>',
  });
}
