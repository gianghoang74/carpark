import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CarparkModule } from './module/carpark/carpark.module';

@Module({
  imports: [CarparkModule, ScheduleModule.forRoot()],
})
export class AppModule {}
