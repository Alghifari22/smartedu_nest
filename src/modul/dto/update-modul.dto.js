import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const emptyToNull = ({ value }) => (value === '' ? null : value);

export class UpdateModulDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(255, { message: 'Judul maksimal 255 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Deskripsi harus berupa teks' })
  @IsNotEmpty({ message: 'Deskripsi wajib diisi' })
  deskripsi;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Kelas harus berupa teks' })
  @IsNotEmpty({ message: 'Kelas wajib diisi' })
  @MaxLength(255, { message: 'Kelas maksimal 255 karakter' })
  kelas;

  @IsOptional()
  @Transform(emptyToNull)
  @Type(() => Number)
  @IsInt({ message: 'mapel_id harus berupa angka bulat' })
  @Min(1, { message: 'mapel_id tidak valid' })
  mapel_id;

  @IsOptional()
  @IsIn(['PATCH', 'PUT'])
  _method;

  @IsOptional()
  @IsIn(['0', '1', 'true', 'false'])
  remove_file;
}
