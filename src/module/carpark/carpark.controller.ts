import {
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { parse } from 'csv-parse/sync';
import { sum } from 'lodash';
import { SimpleGuard } from '../../guard/simple.guard';
import { QueryNearestCarparkDto } from './carpark.dto';
import { CarparkService } from './carpark.service';

export type CarparkRecord = {
  car_park_no: string;
  address: string;
  x_coord: string;
  y_coord: string;
  total_lots?: string;
  available_lots?: string;
};

@Controller('carpark')
export class CarparkController {
  constructor(private carparkService: CarparkService) {}

  @Post('upload')
  @UseGuards(SimpleGuard)
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File) {
    const records: CarparkRecord[] = parse(file.buffer, {
      delimiter: ',',
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
    const insertedRecords =
      await this.carparkService.storeUploadedData(records);
    return sum(insertedRecords);
  }

  @Get('nearest')
  async getNearestCarpark(@Query() query: QueryNearestCarparkDto) {
    const [carparks, total] = await Promise.all([
      this.carparkService.findNearestCarpark(query),
      this.carparkService.countCarparks(),
    ]);
    return {
      data: carparks,
      pagination: {
        page: query.page,
        per_page: query.per_page,
        total_pages: Math.ceil(total / query.per_page),
        total_count: total,
      },
    };
  }
}
