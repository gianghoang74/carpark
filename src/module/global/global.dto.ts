/* eslint-disable @typescript-eslint/no-unsafe-call */
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';

export class PaginateDto {
  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Max(100)
  per_page: number = 10;

  @ApiProperty()
  @IsNumber()
  @Type(() => Number)
  @Min(1)
  page: number = 1;
}
