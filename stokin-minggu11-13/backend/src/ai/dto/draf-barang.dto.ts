import { IsString, MaxLength, MinLength } from 'class-validator';

export class DrafBarangDto {
  @IsString({ message: 'Teks harus berupa teks' })
  @MinLength(5, { message: 'Teks minimal 5 karakter' })
  @MaxLength(300, { message: 'Teks maksimal 300 karakter' })
  teks: string;
}
