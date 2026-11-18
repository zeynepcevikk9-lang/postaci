import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

// Postacı: bio link sayfası. Adres: /b/<slug>
export class BioLinkDto {
  // Var olan bağlantı güncellenir (tıklama sayısı korunur); yoksa yeni eklenir
  @IsOptional()
  @IsString()
  @MaxLength(60)
  id?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  title: string;

  // Yalnızca http(s) adresleri
  @IsString()
  @MaxLength(2000)
  @Matches(/^https?:\/\/[^\s"'<>]+$/i, {
    message: 'url must be an http(s) address',
  })
  url: string;
}

export class BioPageDto {
  // küçük harf, rakam ve tire; 3-40 karakter
  @IsString()
  @Matches(/^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/, {
    message: 'slug must be 3-40 characters: lowercase letters, numbers and dashes',
  })
  slug: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  description?: string;

  // Yüklenen görselin yolu (/uploads/...) ya da tam adresi
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(/^$|^(https?:\/\/|\/)[^\s"'<>]+$/, {
    message: 'avatar must be an uploaded file path or an http(s) URL',
  })
  avatar?: string;

  @IsOptional()
  @IsString()
  @Matches(/^$|^#[0-9a-fA-F]{6}$/, { message: 'color must be like #0B7A75' })
  color?: string;

  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => BioLinkDto)
  links: BioLinkDto[];
}
