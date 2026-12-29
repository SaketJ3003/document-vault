import { IsIn, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

const HOUR = 1;
const DAY = 24 * HOUR;

export class CreateShareLinkDto {
  @IsIn([HOUR, DAY, 7 * DAY, 30 * DAY])
  expiresInHours!: number;

  @IsInt()
  @Min(1)
  @Max(100)
  maxDownloads!: number;
}

export class ListShareLinksDto {
  @IsOptional()
  @IsUUID()
  documentId?: string;
}
