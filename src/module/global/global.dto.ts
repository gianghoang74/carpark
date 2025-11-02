import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';

export class PaginateDto {
  @IsNumber()
  @Type(() => Number)
  @Max(100)
  per_page: number = 10;

  @IsNumber()
  @Type(() => Number)
  @Min(1)
  page: number = 1;
}
