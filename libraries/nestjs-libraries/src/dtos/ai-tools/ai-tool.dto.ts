import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export const AI_TOOL_PLATFORMS = [
  'genel',
  'instagram',
  'facebook',
  'linkedin',
  'x',
  'tiktok',
  'youtube',
  'pinterest',
  'threads',
] as const;

export const AI_TOOL_TONES = [
  'samimi',
  'profesyonel',
  'esprili',
  'ikna-edici',
  'sade',
] as const;

export const AI_TOOL_NAMES = [
  'bio', 'hook', 'caption', 'hashtag', 'post', 'rewrite', 'idea', 'cta', 'reply',
  'calendar', 'username', 'carousel', 'reels', 'story', 'thread', 'title', 'description', 'script',
] as const;
export type AiToolName = (typeof AI_TOOL_NAMES)[number];

// Postacı: herkese açık ücretsiz yapay zekâ araçlarının girdisi. Serbest metin yalnızca konudur;
// platform ve ton sabit listeden seçilir, böylece istem (prompt) sunucuda kalır.
export class AiToolDto {
  @IsString()
  @MinLength(3)
  @MaxLength(800)
  topic: string;

  @IsOptional()
  @IsIn(AI_TOOL_PLATFORMS as unknown as string[])
  platform?: (typeof AI_TOOL_PLATFORMS)[number];

  @IsOptional()
  @IsIn(AI_TOOL_TONES as unknown as string[])
  tone?: (typeof AI_TOOL_TONES)[number];
}
