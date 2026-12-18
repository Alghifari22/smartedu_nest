import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const emptyToUndefined = ({ value }) =>
  value === '' || value === null ? undefined : value;

export class CreateModulDto {
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(255, { message: 'Judul maksimal 255 karakter' })
  judul;

  @Transform(trim)
  @IsString({ message: 'Deskripsi harus berupa teks' })
  @IsNotEmpty({ message: 'Deskripsi wajib diisi' })
  deskripsi;

  @Transform(trim)
  @IsString({ message: 'Kelas harus berupa teks' })
  @IsNotEmpty({ message: 'Kelas wajib diisi' })
  @MaxLength(255, { message: 'Kelas maksimal 255 karakter' })
  kelas;

  @IsOptional()
  @Transform(emptyToUndefined)
  @Type(() => Number)
  @IsInt({ message: 'mapel_id harus berupa angka bulat' })
  @Min(1, { message: 'mapel_id tidak valid' })
  mapel_id;
}
