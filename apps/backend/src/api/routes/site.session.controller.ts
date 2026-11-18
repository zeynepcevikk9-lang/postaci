import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from '@gitroom/helpers/auth/auth.service';
import { ThrottlerRealIpGuard } from '@gitroom/nestjs-libraries/throttler/throttler.provider';

// Postacı: tanıtım sitesi, ziyaretçinin uygulamada zaten giriş yapıp yapmadığını sorar ve
// "Giriş yap / Kaydol" yerine "Panele git" gösterir. Yalnızca evet/hayır döner; kullanıcı bilgisi dönmez.
// Çağrıya yalnızca CORS'ta izinli adreslerden (FRONTEND_URL, MAIN_URL, SITE_URL) çerezle ulaşılabilir.
@ApiTags('Public')
@Controller('/public/site-session')
@UseGuards(ThrottlerRealIpGuard)
@Throttle({ default: { limit: 120, ttl: 60000 } })
export class SiteSessionController {
  @Get('/')
  check(@Req() req: Request) {
    const token = (req as any).cookies?.auth || req.headers.auth;
    if (!token) {
      return { loggedIn: false };
    }
    try {
      return { loggedIn: !!AuthService.verifyJWT(String(token)) };
    } catch (err) {
      return { loggedIn: false };
    }
  }
}
