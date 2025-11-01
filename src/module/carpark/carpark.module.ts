import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { GlobalModule } from '../global/global.module';
import { CarparkController } from './carpark.controller';
import { CarparkService } from './carpark.service';

@Module({
  providers: [CarparkService],
  controllers: [CarparkController],
  imports: [GlobalModule, HttpModule],
})
export class CarparkModule {}
