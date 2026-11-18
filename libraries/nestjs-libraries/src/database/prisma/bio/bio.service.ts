import { HttpException, Injectable } from '@nestjs/common';
import { BioRepository } from '@gitroom/nestjs-libraries/database/prisma/bio/bio.repository';
import { BioPageDto } from '@gitroom/nestjs-libraries/dtos/bio/bio.dto';

// Bir hesabın açabileceği en fazla bio link sayfası (silinenler sayılmaz)
const MAX_PAGES = 50;

// Uygulamanın kendi yollarıyla çakışmasın
const RESERVED_SLUGS = new Set([
  'admin', 'api', 'app', 'auth', 'b', 'bio', 'billing', 'home', 'launches', 'login',
  'media', 'oauth', 'p', 'plugs', 'public', 'settings', 'todos', 'uploads', 'www',
]);

// Bağlantı gerçekten bir http(s) adresi olmalı (javascript:, data: vb. reddedilir)
const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (e) {
    return false;
  }
};

@Injectable()
export class BioService {
  constructor(private _bioRepository: BioRepository) {}

  list(organizationId: string) {
    return this._bioRepository.list(organizationId);
  }

  private check(body: BioPageDto) {
    const slug = body.slug.trim().toLowerCase();
    if (RESERVED_SLUGS.has(slug)) {
      throw new HttpException('this address is reserved', 400);
    }
    const title = body.title.trim();
    if (!title) {
      throw new HttpException('title is required', 400);
    }
    const links = body.links.map((link) => ({
      id: link.id,
      title: link.title.trim(),
      url: link.url.trim(),
    }));
    for (const link of links) {
      if (!link.title || !isHttpUrl(link.url)) {
        throw new HttpException('every link needs a title and an http(s) address', 400);
      }
    }
    return {
      slug,
      links,
      page: {
        slug,
        title,
        description: body.description?.trim() || null,
        avatar: body.avatar?.trim() || null,
        color: body.color?.trim() || null,
        published: !!body.published,
      },
    };
  }

  async create(organizationId: string, body: BioPageDto) {
    const { slug, links, page } = this.check(body);
    if ((await this._bioRepository.count(organizationId)) >= MAX_PAGES) {
      throw new HttpException('too many bio pages', 400);
    }
    if (await this._bioRepository.slugTaken(slug)) {
      throw new HttpException('this address is already taken', 409);
    }
    return this._bioRepository.create(organizationId, page, links);
  }

  async update(organizationId: string, id: string, body: BioPageDto) {
    if (!(await this._bioRepository.getOwned(organizationId, id))) {
      throw new HttpException('bio page not found', 404);
    }
    const { slug, links, page } = this.check(body);
    if (await this._bioRepository.slugTaken(slug, id)) {
      throw new HttpException('this address is already taken', 409);
    }
    return this._bioRepository.update(organizationId, id, page, links);
  }

  async remove(organizationId: string, id: string) {
    if (!(await this._bioRepository.remove(organizationId, id))) {
      throw new HttpException('bio page not found', 404);
    }
    return { ok: true };
  }

  async getPublic(slug: string) {
    const page = await this._bioRepository.getPublic(slug.toLowerCase());
    if (!page) {
      throw new HttpException('bio page not found', 404);
    }
    return page;
  }

  async addClick(linkId: string) {
    await this._bioRepository.addClick(linkId);
    return { ok: true };
  }
}
