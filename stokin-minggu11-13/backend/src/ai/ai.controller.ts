import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthGuard } from '../auth/auth.guard.js';
import { AiService } from './ai.service.js';
import { DrafBarangDto } from './dto/draf-barang.dto.js';

// Endpoint AI privat (pakai token JWT) dan dibatasi 10 request per menit
@Controller('ai')
@UseGuards(AuthGuard, ThrottlerGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // Mengubah teks bebas menjadi draf data barang. Hasilnya tidak disimpan ke database,
  // pengguna yang menyimpan sendiri lewat form Tambah Barang.
  @Post('draf-barang')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  drafBarang(@Body() dto: DrafBarangDto) {
    return this.aiService.buatDrafBarang(dto.teks);
  }
}
