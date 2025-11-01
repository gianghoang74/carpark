import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';
import { PaginateDto } from '../global/global.dto';

export class QueryNearestCarparkDto extends PaginateDto {
  @IsNumber()
  @Type(() => Number)
  @Max(1.48)
  @Min(1.16)
  latitude: number;

  @IsNumber()
  @Type(() => Number)
  @Max(104.1)
  @Min(103.6)
  longitude: number;
}
