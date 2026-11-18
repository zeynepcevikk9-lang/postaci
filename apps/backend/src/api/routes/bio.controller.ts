import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ThrottlerRealIpGuard } from '@gitroom/nestjs-libraries/throttler/throttler.provider';
import { CheckPolicies } from '@gitroom/backend/services/auth/permissions/permissions.ability';
import {
  AuthorizationActions,
  Sections,
} from '@gitroom/backend/services/auth/permissions/permission.exception.class';
import { ApiTags } from '@nestjs/swagger';
import { Organization } from '@prisma/client';
import { GetOrgFromRequest } from '@gitroom/nestjs-libraries/user/org.from.request';
import { BioService } from '@gitroom/nestjs-libraries/database/prisma/bio/bio.service';
import { BioPageDto } from '@gitroom/nestjs-libraries/dtos/bio/bio.dto';

// Postacı: bio link sayfaları (giriş yapmış kullanıcı). Sayfa herkese açık olduğundan
// oluşturma, değiştirme ve silme yalnızca hesap yöneticisine açıktır.
@ApiTags('Bio')
@Controller('/bio')
export class BioController {
  constructor(private _bioService: BioService) {}

  @Get('/')
  list(@GetOrgFromRequest() org: Organization) {
    return this._bioService.list(org.id);
  }

  @Post('/')
  @CheckPolicies([AuthorizationActions.Create, Sections.ADMIN])
  create(@GetOrgFromRequest() org: Organization, @Body() body: BioPageDto) {
    return this._bioService.create(org.id, body);
  }

  @Put('/:id')
  @CheckPolicies([AuthorizationActions.Create, Sections.ADMIN])
  update(
    @GetOrgFromRequest() org: Organization,
    @Param('id') id: string,
    @Body() body: BioPageDto
  ) {
    return this._bioService.update(org.id, id, body);
  }

  @Delete('/:id')
  @CheckPolicies([AuthorizationActions.Create, Sections.ADMIN])
  remove(@GetOrgFromRequest() org: Organization, @Param('id') id: string) {
    return this._bioService.remove(org.id, id);
  }
}

// Ziyaretçinin gördüğü sayfa: giriş gerekmez, yalnızca yayındaki sayfa ve alanları döner.
@ApiTags('Public')
@Controller('/public/bio')
@UseGuards(ThrottlerRealIpGuard)
@Throttle({ default: { limit: 120, ttl: 60000 } })
export class BioPublicController {
  constructor(private _bioService: BioService) {}

  @Get('/:slug')
  getPage(@Param('slug') slug: string) {
    return this._bioService.getPublic(slug);
  }

  // Bağlantıya tıklama sayacı; kötüye kullanıma karşı IP başına dakikada 30 ile sınırlı.
  @Post('/click/:linkId')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  click(@Param('linkId') linkId: string) {
    return this._bioService.addClick(linkId);
  }
}
