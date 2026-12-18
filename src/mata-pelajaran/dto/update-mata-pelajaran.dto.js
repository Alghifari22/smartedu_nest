import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateMataPelajaranDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Nama mata pelajaran harus berupa teks' })
  @IsNotEmpty({ message: 'Nama mata pelajaran wajib diisi' })
  @MaxLength(255, { message: 'Nama mata pelajaran maksimal 255 karakter' })
  nama_mapel;

  @IsOptional()
  @IsIn(['PATCH', 'PUT'])
  _method;
}
