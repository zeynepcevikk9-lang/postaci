import { IsBoolean, IsISO8601, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

// Postacı: yapılacaklar. Yeni görev: başlık zorunlu, bitiş tarihi isteğe bağlı.
export class CreateTodoDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  // ISO 8601 tarih; boş gönderilirse tarihsiz görev olur
  @IsOptional()
  @IsISO8601()
  dueDate?: string | null;
}

// Güncelleme: gönderilen alanlar değişir, gönderilmeyenler aynen kalır.
export class UpdateTodoDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsISO8601()
  dueDate?: string | null;

  @IsOptional()
  @IsBoolean()
  done?: boolean;
}
