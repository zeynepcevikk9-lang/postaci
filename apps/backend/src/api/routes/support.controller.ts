import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags } from '@nestjs/swagger';
import { User } from '@prisma/client';
import { ThrottlerRealIpGuard } from '@gitroom/nestjs-libraries/throttler/throttler.provider';
import { GetUserFromRequest } from '@gitroom/nestjs-libraries/user/user.from.request';
import { SupportService } from '@gitroom/nestjs-libraries/database/prisma/support/support.service';
import {
  CreateSupportTicketDto,
  SupportPublicDto,
  SupportStaffReplyDto,
  SupportStatusDto,
  SupportUserReplyDto,
} from '@gitroom/nestjs-libraries/dtos/support/support.dto';

const DAY = 24 * 60 * 60 * 1000;
const clampPage = (page?: string) => Math.max(0, parseInt(page || '0', 10) || 0);

// Postacı: sitedeki destek formu ve herkese açık liste. Giriş gerekmez; IP başına sınırlıdır.
@ApiTags('Public')
@Controller('/public/support')
@UseGuards(ThrottlerRealIpGuard)
@Throttle({ default: { limit: 120, ttl: 60000 } })
export class SupportPublicController {
  constructor(private _supportService: SupportService) {}

  // IP başına 24 saatte 5 yeni talep
  @Post('/tickets')
  @Throttle({ default: { limit: 5, ttl: DAY } })
  create(@Body() body: CreateSupportTicketDto) {
    return this._supportService.create(body);
  }

  // Talep sahibi: özel anahtarla talebi ve yanıtları görür (anahtar adreste değil gövdede gider)
  @Post('/tickets/:id/view')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  view(@Param('id') id: string, @Body() body: { token?: string }) {
    return this._supportService.getForOwner(id, String(body?.token || ''));
  }

  @Post('/tickets/:id/replies')
  @Throttle({ default: { limit: 30, ttl: DAY } })
  reply(@Param('id') id: string, @Body() body: SupportUserReplyDto) {
    return this._supportService.userReply(id, body);
  }

  @Get('/board')
  board(@Query('page') page?: string) {
    return this._supportService.board(clampPage(page));
  }

  @Get('/board/:id')
  boardTicket(@Param('id') id: string) {
    return this._supportService.publicTicket(id);
  }
}

// Postacı: yönetici paneli, destek talepleri. Yalnızca süper yönetici.
@ApiTags('Admin')
@Controller('/admin/support')
export class AdminSupportController {
  constructor(private _supportService: SupportService) {}

  private assertSuperAdmin(user: User) {
    if (!user?.isSuperAdmin) {
      throw new HttpException('Unauthorized', 400);
    }
  }

  @Get('/')
  list(
    @GetUserFromRequest() user: User,
    @Query('page') page?: string,
    @Query('status') status?: string,
    @Query('search') search?: string
  ) {
    this.assertSuperAdmin(user);
    return this._supportService.adminList(
      clampPage(page),
      20,
      ['WAITING_SUPPORT', 'WAITING_USER', 'RESOLVED'].includes(status || '') ? status : undefined,
      search ? String(search).slice(0, 100) : undefined
    );
  }

  @Get('/summary')
  summary(@GetUserFromRequest() user: User) {
    this.assertSuperAdmin(user);
    return this._supportService.adminSummary();
  }

  @Get('/:id')
  get(@GetUserFromRequest() user: User, @Param('id') id: string) {
    this.assertSuperAdmin(user);
    return this._supportService.adminGet(id);
  }

  @Post('/:id/replies')
  reply(
    @GetUserFromRequest() user: User,
    @Param('id') id: string,
    @Body() body: SupportStaffReplyDto
  ) {
    this.assertSuperAdmin(user);
    return this._supportService.staffReply(id, body.message);
  }

  @Post('/:id/status')
  status(
    @GetUserFromRequest() user: User,
    @Param('id') id: string,
    @Body() body: SupportStatusDto
  ) {
    this.assertSuperAdmin(user);
    return this._supportService.setStatus(id, body.status);
  }

  @Post('/:id/public')
  publish(
    @GetUserFromRequest() user: User,
    @Param('id') id: string,
    @Body() body: SupportPublicDto
  ) {
    this.assertSuperAdmin(user);
    return this._supportService.setPublic(id, body.isPublic);
  }

  @Delete('/:id')
  remove(@GetUserFromRequest() user: User, @Param('id') id: string) {
    this.assertSuperAdmin(user);
    return this._supportService.remove(id);
  }
}
