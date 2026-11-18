import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export const SUPPORT_CATEGORIES = [
  'Başlarken',
  'Müşteri onayı',
  'Planlar ve ödeme',
  'Ücretsiz araçlar',
  'Diğer',
];

export const SUPPORT_STATUSES = ['WAITING_SUPPORT', 'WAITING_USER', 'RESOLVED'];

// Postacı: sitedeki destek formu. Hesap gerekmez; talep sahibi özel bağlantıyla takip eder.
export class CreateSupportTicketDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @IsEmail()
  @MaxLength(200)
  email: string;

  @IsIn(SUPPORT_CATEGORIES)
  category: string;

  @IsString()
  @MinLength(5)
  @MaxLength(120)
  subject: string;

  @IsString()
  @MinLength(10)
  @MaxLength(4000)
  message: string;

  // Talebin (adı kısaltılmış olarak) herkese açık listede yayımlanmasına izin
  @IsOptional()
  @IsBoolean()
  publicConsent?: boolean;

  // Bot tuzağı: gerçek kullanıcı bu alanı görmez, dolu gelirse talep reddedilir
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

export class SupportUserReplyDto {
  @IsString()
  @MaxLength(100)
  token: string;

  @IsString()
  @MinLength(2)
  @MaxLength(4000)
  message: string;
}

export class SupportStaffReplyDto {
  @IsString()
  @MinLength(2)
  @MaxLength(4000)
  message: string;
}

export class SupportStatusDto {
  @IsIn(SUPPORT_STATUSES)
  status: string;
}

export class SupportPublicDto {
  @IsBoolean()
  isPublic: boolean;
}
