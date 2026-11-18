import { PrismaRepository } from '@gitroom/nestjs-libraries/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { SupportStatus } from '@prisma/client';

// Herkese açık ya da talep sahibine dönen yanıt alanları: e-posta ve iç bilgi yok
const replySelect = {
  id: true,
  author: true,
  authorName: true,
  message: true,
  createdAt: true,
} as const;

@Injectable()
export class SupportRepository {
  constructor(
    private _ticket: PrismaRepository<'supportTicket'>,
    private _reply: PrismaRepository<'supportReply'>
  ) {}

  // İlk mesaj da bir yanıt satırı olarak birlikte oluşturulur
  create(values: {
    name: string;
    email: string;
    category: string;
    subject: string;
    message: string;
    publicConsent: boolean;
  }) {
    return this._ticket.model.supportTicket.create({
      data: {
        name: values.name,
        email: values.email,
        category: values.category,
        subject: values.subject,
        publicConsent: values.publicConsent,
        replies: {
          create: { author: 'USER', authorName: values.name, message: values.message },
        },
      },
      select: { id: true },
    });
  }

  // Kimliği bilinen (silinmemiş) talep; e-posta dahil, yalnızca sunucu içinde kullanılır
  getRaw(id: string) {
    return this._ticket.model.supportTicket.findFirst({
      where: { id, deletedAt: null },
    });
  }

  repliesOf(ticketId: string) {
    return this._reply.model.supportReply.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'asc' },
      select: replySelect,
    });
  }

  countReplies(ticketId: string) {
    return this._reply.model.supportReply.count({ where: { ticketId } });
  }

  async addReply(
    ticketId: string,
    values: { author: 'USER' | 'STAFF'; authorName: string; message: string },
    status: SupportStatus
  ) {
    // Tek yazma: yanıt ve talebin durumu birlikte güncellenir
    const updated = await this._ticket.model.supportTicket.update({
      where: { id: ticketId },
      data: {
        status,
        lastReplyAt: new Date(),
        replies: { create: values },
      },
      select: {
        replies: { orderBy: { createdAt: 'desc' }, take: 1, select: replySelect },
      },
    });
    return updated.replies[0];
  }

  // Herkese açık liste: yalnızca izin verilmiş ve yönetici tarafından açılmış talepler
  async board(page: number, limit: number) {
    const where = { isPublic: true, publicConsent: true, deletedAt: null as null };
    const [total, rows] = await Promise.all([
      this._ticket.model.supportTicket.count({ where }),
      this._ticket.model.supportTicket.findMany({
        where,
        orderBy: { lastReplyAt: 'desc' },
        skip: page * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          subject: true,
          category: true,
          status: true,
          createdAt: true,
          lastReplyAt: true,
          _count: { select: { replies: true } },
        },
      }),
    ]);
    return { total, rows };
  }

  getPublic(id: string) {
    return this._ticket.model.supportTicket.findFirst({
      where: { id, isPublic: true, publicConsent: true, deletedAt: null },
      select: {
        id: true,
        name: true,
        subject: true,
        category: true,
        status: true,
        createdAt: true,
        lastReplyAt: true,
      },
    });
  }

  async adminList(values: {
    page: number;
    limit: number;
    status?: SupportStatus;
    search?: string;
  }) {
    const where = {
      deletedAt: null as null,
      ...(values.status ? { status: values.status } : {}),
      ...(values.search
        ? {
            OR: [
              { subject: { contains: values.search, mode: 'insensitive' as const } },
              { name: { contains: values.search, mode: 'insensitive' as const } },
              { email: { contains: values.search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [total, rows] = await Promise.all([
      this._ticket.model.supportTicket.count({ where }),
      this._ticket.model.supportTicket.findMany({
        where,
        orderBy: { lastReplyAt: 'desc' },
        skip: values.page * values.limit,
        take: values.limit,
        select: {
          id: true,
          name: true,
          email: true,
          subject: true,
          category: true,
          status: true,
          publicConsent: true,
          isPublic: true,
          createdAt: true,
          lastReplyAt: true,
          _count: { select: { replies: true } },
        },
      }),
    ]);
    return { total, rows };
  }

  async summary() {
    const groups = await this._ticket.model.supportTicket.groupBy({
      by: ['status'],
      where: { deletedAt: null },
      _count: { _all: true },
    });
    return groups.map((g) => ({ status: g.status, count: g._count._all }));
  }

  setStatus(id: string, status: SupportStatus) {
    return this._ticket.model.supportTicket.update({
      where: { id },
      data: { status },
      select: { id: true },
    });
  }

  setPublic(id: string, isPublic: boolean) {
    return this._ticket.model.supportTicket.update({
      where: { id },
      data: { isPublic },
      select: { id: true },
    });
  }

  remove(id: string) {
    return this._ticket.model.supportTicket.update({
      where: { id },
      data: { deletedAt: new Date(), isPublic: false },
      select: { id: true },
    });
  }
}
