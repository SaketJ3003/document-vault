import { IsOptional, IsString, MaxLength } from 'class-validator';

export class DownloadDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  password?: string;
}
