import { Body, Controller, HttpException, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags } from '@nestjs/swagger';
import { ThrottlerRealIpGuard } from '@gitroom/nestjs-libraries/throttler/throttler.provider';
import { AiToolsService } from '@gitroom/nestjs-libraries/ai-tools/ai-tools.service';
import {
  AI_TOOL_NAMES,
  AiToolDto,
  AiToolName,
} from '@gitroom/nestjs-libraries/dtos/ai-tools/ai-tool.dto';

// IP başına 24 saatte bu kadar istek (bütün araçlar birlikte). .env ile değiştirilebilir.
const DAILY_PER_IP = Number(process.env.AI_TOOLS_DAILY_PER_IP || 8);

// Postacı: siteden çağrılan ücretsiz yapay zekâ araçları. Giriş gerekmez, bu yüzden hem IP başına
// hem de toplamda günlük sınırla korunur.
@ApiTags('Public')
@Controller('/public/ai-tools')
@UseGuards(ThrottlerRealIpGuard)
@Throttle({ default: { limit: DAILY_PER_IP, ttl: 24 * 60 * 60 * 1000 } })
export class AiToolsController {
  constructor(private _aiToolsService: AiToolsService) {}

  @Post('/:tool')
  run(@Param('tool') tool: string, @Body() body: AiToolDto) {
    if (!(AI_TOOL_NAMES as readonly string[]).includes(tool)) {
      throw new HttpException('unknown tool', 404);
    }
    return this._aiToolsService.run(tool as AiToolName, body);
  }
}
