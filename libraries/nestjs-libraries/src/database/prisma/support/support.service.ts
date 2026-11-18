import { HttpException, Injectable, Logger } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { SupportStatus } from '@prisma/client';
import { SupportRepository } from '@gitroom/nestjs-libraries/database/prisma/support/support.repository';
import { EmailService } from '@gitroom/nestjs-libraries/services/email.service';
import {
  CreateSupportTicketDto,
  SupportUserReplyDto,
} from '@gitroom/nestjs-libraries/dtos/support/support.dto';

const STAFF_NAME = 'Postacı Destek';
// Bir talepte en fazla bu kadar mesaj olabilir (kötüye kullanıma karşı)
const MAX_REPLIES = 200;
const BOARD_PAGE_SIZE = 20;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// "Ayşe Yılmaz" -> "Ayşe Y."
const maskName = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return (parts[0] || '').slice(0, 20);
  return `${parts[0].slice(0, 20)} ${parts[parts.length - 1].charAt(0).toLocaleUpperCase('tr-TR')}.`;
};

// Herkese açık sayfalarda e-posta adresi ve telefon numarası gizlenir
const redact = (text: string) =>
  text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-posta gizlendi]')
    .replace(/(?:\+?\d[\s().-]?){10,}/g, '[numara gizlendi]');

@Injectable()
export class SupportService {
  private readonly _logger = new Logger(SupportService.name);

  constructor(
    private _supportRepository: SupportRepository,
    private _emailService: EmailService
  ) {}

  // Talep sahibinin özel bağlantısındaki anahtar: sunucu sırrından türetilir, veritabanında saklanmaz.
  private tokenFor(id: string) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new HttpException('support is not available right now', 503);
    }
    return createHmac('sha256', secret).update(`support-ticket:${id}`).digest('hex');
  }

  private checkToken(id: string, token: string) {
    const expected = Buffer.from(this.tokenFor(id));
    const given = Buffer.from(String(token || ''));
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) {
      // Talep var mı yok mu belli olmasın
      throw new HttpException('ticket not found', 404);
    }
  }

  private link(id: string) {
    const site = (process.env.SITE_URL || '').trim().replace(/\/+$/, '');
    return site ? `${site}/destek/talep?id=${id}&t=${this.tokenFor(id)}` : '';
  }

  // E-posta en iyi çabayla gönderilir; başarısız olması talebi bozmaz
  private async notify(to: string | undefined, subject: string, html: string, replyTo?: string) {
    try {
      if (!to || !this._emailService.hasProvider()) return;
      await this._emailService.sendEmail(to, subject, html, 'top', replyTo);
    } catch (err) {
      this._logger.warn(`support email failed (${(err as Error).message})`);
    }
  }

  async create(body: CreateSupportTicketDto) {
    if (body.website && body.website.trim()) {
      // Bot tuzağı dolu: sessizce kabul etmiş gibi davran, kaydetme
      return { id: '00000000-0000-0000-0000-000000000000', token: 'x' };
    }
    const ticket = await this._supportRepository.create({
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      category: body.category,
      subject: body.subject.trim(),
      message: body.message.trim(),
      publicConsent: !!body.publicConsent,
    });
    const token = this.tokenFor(ticket.id);
    const link = this.link(ticket.id);

    await this.notify(
      body.email.trim(),
      'Destek talebinizi aldık',
      `<p>Merhaba ${escapeHtml(body.name.trim())},</p><p>“${escapeHtml(body.subject.trim())}” konulu destek talebinizi aldık. En kısa sürede yanıtlayacağız.</p>${
        link ? `<p>Talebinizi takip etmek ve yanıt yazmak için bu bağlantıyı saklayın: <a href="${link}">${link}</a></p>` : ''
      }`
    );
    await this.notify(
      process.env.SUPPORT_NOTIFY_EMAIL,
      `Yeni destek talebi: ${body.subject.trim().slice(0, 80)}`,
      `<p><b>${escapeHtml(body.name.trim())}</b> (${escapeHtml(body.email.trim())}) yeni bir talep açtı.</p><p>Kategori: ${escapeHtml(body.category)}</p><p>${escapeHtml(body.message.trim()).replace(/\n/g, '<br>')}</p>`,
      body.email.trim()
    );
    return { id: ticket.id, token };
  }

  // Talep sahibinin görünümü (özel bağlantı)
  async getForOwner(id: string, token: string) {
    this.checkToken(id, token);
    const ticket = await this._supportRepository.getRaw(id);
    if (!ticket) throw new HttpException('ticket not found', 404);
    return {
      id: ticket.id,
      subject: ticket.subject,
      category: ticket.category,
      status: ticket.status,
      createdAt: ticket.createdAt,
      replies: await this._supportRepository.repliesOf(id),
    };
  }

  async userReply(id: string, body: SupportUserReplyDto) {
    this.checkToken(id, body.token);
    const ticket = await this._supportRepository.getRaw(id);
    if (!ticket) throw new HttpException('ticket not found', 404);
    if ((await this._supportRepository.countReplies(id)) >= MAX_REPLIES) {
      throw new HttpException('this ticket has too many messages', 400);
    }
    const reply = await this._supportRepository.addReply(
      id,
      { author: 'USER', authorName: ticket.name, message: body.message.trim() },
      'WAITING_SUPPORT'
    );
    await this.notify(
      process.env.SUPPORT_NOTIFY_EMAIL,
      `Talebe yeni yanıt: ${ticket.subject.slice(0, 80)}`,
      `<p><b>${escapeHtml(ticket.name)}</b> yanıt yazdı:</p><p>${escapeHtml(body.message.trim()).replace(/\n/g, '<br>')}</p>`,
      ticket.email
    );
    return reply;
  }

  async board(page: number) {
    const { total, rows } = await this._supportRepository.board(page, BOARD_PAGE_SIZE);
    return {
      total,
      page,
      pageSize: BOARD_PAGE_SIZE,
      tickets: rows.map((t) => ({
        id: t.id,
        subject: redact(t.subject),
        author: maskName(t.name),
        category: t.category,
        status: t.status,
        createdAt: t.createdAt,
        // İlk mesaj talebin kendisidir; sayılan yanıtlar sonrakilerdir
        replies: Math.max(0, t._count.replies - 1),
      })),
    };
  }

  async publicTicket(id: string) {
    const ticket = await this._supportRepository.getPublic(id);
    if (!ticket) throw new HttpException('ticket not found', 404);
    const replies = await this._supportRepository.repliesOf(id);
    return {
      id: ticket.id,
      subject: redact(ticket.subject),
      author: maskName(ticket.name),
      category: ticket.category,
      status: ticket.status,
      createdAt: ticket.createdAt,
      replies: replies.map((r) => ({
        id: r.id,
        author: r.author,
        authorName: r.author === 'STAFF' ? STAFF_NAME : maskName(ticket.name),
        message: redact(r.message),
        createdAt: r.createdAt,
      })),
    };
  }

  // ---- Yönetici ----

  adminList(page: number, limit: number, status?: string, search?: string) {
    return this._supportRepository.adminList({
      page,
      limit,
      status: status as SupportStatus | undefined,
      search,
    });
  }

  adminSummary() {
    return this._supportRepository.summary();
  }

  async adminGet(id: string) {
    const ticket = await this._supportRepository.getRaw(id);
    if (!ticket) throw new HttpException('ticket not found', 404);
    return {
      id: ticket.id,
      name: ticket.name,
      email: ticket.email,
      subject: ticket.subject,
      category: ticket.category,
      status: ticket.status,
      publicConsent: ticket.publicConsent,
      isPublic: ticket.isPublic,
      createdAt: ticket.createdAt,
      replies: await this._supportRepository.repliesOf(id),
    };
  }

  async staffReply(id: string, message: string) {
    const ticket = await this._supportRepository.getRaw(id);
    if (!ticket) throw new HttpException('ticket not found', 404);
    const reply = await this._supportRepository.addReply(
      id,
      { author: 'STAFF', authorName: STAFF_NAME, message: message.trim() },
      'WAITING_USER'
    );
    const link = this.link(id);
    await this.notify(
      ticket.email,
      `Destek talebinize yanıt: ${ticket.subject.slice(0, 80)}`,
      `<p>Merhaba ${escapeHtml(ticket.name)},</p><p>Talebinize yanıt verdik:</p><blockquote>${escapeHtml(message.trim()).replace(/\n/g, '<br>')}</blockquote>${
        link ? `<p>Yanıt yazmak için: <a href="${link}">${link}</a></p>` : ''
      }`
    );
    return reply;
  }

  async setStatus(id: string, status: string) {
    if (!(await this._supportRepository.getRaw(id))) throw new HttpException('ticket not found', 404);
    return this._supportRepository.setStatus(id, status as SupportStatus);
  }

  async setPublic(id: string, isPublic: boolean) {
    const ticket = await this._supportRepository.getRaw(id);
    if (!ticket) throw new HttpException('ticket not found', 404);
    if (isPublic && !ticket.publicConsent) {
      throw new HttpException('the owner did not allow publishing this ticket', 400);
    }
    return this._supportRepository.setPublic(id, isPublic);
  }

  async remove(id: string) {
    if (!(await this._supportRepository.getRaw(id))) throw new HttpException('ticket not found', 404);
    await this._supportRepository.remove(id);
    return { ok: true };
  }
}
