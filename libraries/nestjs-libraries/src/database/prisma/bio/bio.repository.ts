import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

const pageSelect = {
  id: true,
  slug: true,
  title: true,
  description: true,
  avatar: true,
  color: true,
  published: true,
  createdAt: true,
  links: {
    orderBy: { position: 'asc' as const },
    select: { id: true, title: true, url: true, position: true, clicks: true },
  },
} as const;

// Herkese açık sayfada yalnızca bunlar görünür (tıklama sayısı ve hesap bilgisi yok).
const publicSelect = {
  slug: true,
  title: true,
  description: true,
  avatar: true,
  color: true,
  links: {
    orderBy: { position: 'asc' as const },
    select: { id: true, title: true, url: true },
  },
} as const;

type PageValues = {
  slug?: string;
  title: string;
  description: string | null;
  avatar: string | null;
  color: string | null;
  published: boolean;
};

type LinkValues = { id?: string; title: string; url: string };

@Injectable()
export class BioRepository {
  constructor(
    private _page: PrismaRepository<'bioPage'>,
    private _link: PrismaRepository<'bioLink'>
  ) {}

  list(organizationId: string) {
    return this._page.model.bioPage.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
      select: pageSelect,
    });
  }

  count(organizationId: string) {
    return this._page.model.bioPage.count({
      where: { organizationId, deletedAt: null },
    });
  }

  // Silinmiş sayfaların adresi de dolu sayılır (adres benzersizdir)
  async slugTaken(slug: string, exceptId?: string) {
    const found = await this._page.model.bioPage.findUnique({
      where: { slug },
      select: { id: true },
    });
    return !!found && found.id !== exceptId;
  }

  async getOwned(organizationId: string, id: string) {
    return this._page.model.bioPage.findFirst({
      where: { id, organizationId, deletedAt: null },
      select: { id: true },
    });
  }

  async create(organizationId: string, page: PageValues, links: LinkValues[]) {
    return this._page.model.bioPage.create({
      data: {
        organizationId,
        slug: page.slug!,
        title: page.title,
        description: page.description,
        avatar: page.avatar,
        color: page.color,
        published: page.published,
        links: {
          create: links.map((link, position) => ({
            title: link.title,
            url: link.url,
            position,
          })),
        },
      },
      select: pageSelect,
    });
  }

  // Sayfa alanlarını günceller; bağlantılar: kimliği olanlar güncellenir (tıklama sayısı korunur),
  // kimliksizler eklenir, listede olmayanlar silinir.
  async update(
    organizationId: string,
    id: string,
    page: PageValues,
    links: LinkValues[]
  ) {
    await this._page.model.bioPage.updateMany({
      where: { id, organizationId, deletedAt: null },
      data: {
        ...(page.slug ? { slug: page.slug } : {}),
        title: page.title,
        description: page.description,
        avatar: page.avatar,
        color: page.color,
        published: page.published,
      },
    });

    const existing = await this._link.model.bioLink.findMany({
      where: { bioPageId: id },
      select: { id: true },
    });
    const existingIds = new Set(existing.map((l) => l.id));
    const keepIds = links
      .map((l) => l.id)
      .filter((value): value is string => !!value && existingIds.has(value));

    await this._link.model.bioLink.deleteMany({
      where: { bioPageId: id, id: { notIn: keepIds } },
    });

    for (let position = 0; position < links.length; position++) {
      const link = links[position];
      if (link.id && existingIds.has(link.id)) {
        await this._link.model.bioLink.update({
          where: { id: link.id },
          data: { title: link.title, url: link.url, position },
        });
      } else {
        await this._link.model.bioLink.create({
          data: { bioPageId: id, title: link.title, url: link.url, position },
        });
      }
    }

    return this._page.model.bioPage.findFirst({
      where: { id, organizationId },
      select: pageSelect,
    });
  }

  async remove(organizationId: string, id: string) {
    const result = await this._page.model.bioPage.updateMany({
      where: { id, organizationId, deletedAt: null },
      data: { deletedAt: new Date(), published: false },
    });
    return result.count > 0;
  }

  getPublic(slug: string) {
    return this._page.model.bioPage.findFirst({
      where: { slug, published: true, deletedAt: null },
      select: publicSelect,
    });
  }

  // Yalnızca yayındaki bir sayfanın bağlantısı sayılır
  async addClick(linkId: string) {
    const result = await this._link.model.bioLink.updateMany({
      where: { id: linkId, bioPage: { published: true, deletedAt: null } },
      data: { clicks: { increment: 1 } },
    });
    return result.count > 0;
  }
}
