import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';
import { chunk, get, sumBy } from 'lodash';
import { lastValueFrom } from 'rxjs';
import { AppConfig } from '../../config/app.config';
import { svy21ToWgs84 } from '../../util/location-convert';
import { PrismaService } from '../global/prisma.service';
import { CarparkRecord } from './carpark.controller';
import { QueryNearestCarparkDto } from './carpark.dto';

export type CarparkAvailabilityItem = {
  carpark_info: CarparkAvailabilityInfo[];
  carpark_number: string;
};

export type CarparkAvailabilityInfo = {
  total_lots: string;
  lot_type: string;
  lots_available: string;
};

@Injectable()
export class CarparkService {
  private readonly logger = new Logger(CarparkService.name);
  constructor(
    private prisma: PrismaService,
    private httpService: HttpService,
  ) {}

  findNearestCarpark(input: QueryNearestCarparkDto) {
    const sql = Prisma.sql`
        SELECT id, address, latitude, longitude, total_lots, available_lots, ROUND(
            (ST_Distance(c.location, ST_MakePoint(${input.longitude}, ${input.latitude})::geography) / 1000)::numeric,
            3
        ) AS distance_km
        FROM "Carpark" c
        JOIN "CarparkAvailability" ca ON c.id = ca.carpark_id
        WHERE ca.available_lots > 0
        ORDER BY c.location <-> ST_GeomFromText(${`POINT(${input.longitude} ${input.latitude})`}, 4326)
        LIMIT ${input.per_page}
        OFFSET ${(input.page - 1) * input.per_page} 
    `;
    return this.prisma.$queryRaw(sql);
  }

  countCarparks() {
    return this.prisma.carparkAvailability.count({
      where: {
        available_lots: {
          gt: 0,
        },
      },
    });
  }

  storeUploadedData(data: CarparkRecord[]) {
    const chunks = chunk(
      data.map((item) => {
        const { lat, long } = svy21ToWgs84(
          parseFloat(item.x_coord),
          parseFloat(item.y_coord),
        );
        return {
          id: item.car_park_no,
          address: item.address,
          latitude: lat,
          longitude: long,
          location: `POINT(${long} ${lat})`,
          total_lots: item.total_lots ? parseInt(item.total_lots) : 0,
          available_lots: item.available_lots
            ? parseInt(item.available_lots)
            : 0,
        };
      }),
      AppConfig.chunksize,
    );

    return Promise.all(
      chunks.map((chunk) => {
        const sql = Prisma.sql`
        WITH input_data(id, address, latitude, longitude, location, total_lots, updated_at, available_lots) AS (
            VALUES ${Prisma.join(
              chunk.map(
                (carpark) =>
                  Prisma.sql`(
                    ${carpark.id}, 
                    ${carpark.address}, 
                    ${carpark.latitude}, 
                    ${carpark.longitude}, 
                    ${Prisma.sql`ST_GeomFromText(${carpark.location}, 4326)`}, 
                    ${carpark.total_lots}, 
                    ${new Date()},
                    ${carpark.available_lots}
                  )`,
              ),
            )}
        ),

        new_carpark AS (
            INSERT INTO "Carpark" (id, address, latitude, longitude, location, total_lots, updated_at)
            SELECT id, address, latitude, longitude, location, total_lots, updated_at 
            FROM input_data
            ON CONFLICT (latitude, longitude) DO UPDATE SET 
              address = EXCLUDED.address,
              total_lots = EXCLUDED.total_lots,
              updated_at = EXCLUDED.updated_at
            RETURNING id, latitude, longitude
        )

        INSERT INTO "CarparkAvailability" (carpark_id, available_lots, updated_at)
        SELECT nc.id, available_lots, updated_at
        FROM new_carpark nc
        JOIN input_data i ON nc.latitude = i.latitude AND nc.longitude = i.longitude
        ON CONFLICT (carpark_id) DO UPDATE SET 
          available_lots = EXCLUDED.available_lots,
          updated_at = EXCLUDED.updated_at
        RETURNING *;
        `;
        return this.prisma.$executeRaw(sql);
      }),
    );
  }

  @Cron(CronExpression.EVERY_5_MINUTES)
  async updateCarparkAvailability() {
    const res = await lastValueFrom(
      this.httpService.get(AppConfig.carparkDataUrl),
    );
    const items = get(
      res,
      'data.items[0].carpark_data',
      [],
    ) as CarparkAvailabilityItem[];

    const chunks = chunk(items, AppConfig.chunksize);
    let totalUpdated = 0;
    for (const chunk of chunks) {
      const updated = await this.updateCarparkAvailabilityChunk(chunk);
      totalUpdated += updated;
    }

    this.logger.log(
      `Carpark availability updated for ${totalUpdated} carparks`,
    );
  }

  private async updateCarparkAvailabilityChunk(
    chunkItems: CarparkAvailabilityItem[],
  ) {
    return await this.prisma.$executeRaw(Prisma.sql`
        WITH input_data(id, total_lots, available_lots) AS (
            VALUES ${Prisma.join(
              chunkItems.map((item) => {
                const totalLots = sumBy(
                  item.carpark_info,
                  (info) => parseInt(info.total_lots) || 0,
                );
                const totalAvailableLots = sumBy(
                  item.carpark_info,
                  (info) => parseInt(info.lots_available) || 0,
                );
                return Prisma.sql`(
                    ${item.carpark_number}, 
                    ${totalLots},
                    ${totalAvailableLots}
                    )`;
              }),
            )}
        ),
        updated_carpark AS (
            UPDATE "Carpark" AS c
            SET total_lots = i.total_lots,
                updated_at = NOW()
            FROM input_data AS i
            WHERE c.id = i.id
            RETURNING c.id, i.available_lots
        ),
        updated_availability AS (
            UPDATE "CarparkAvailability" AS ca
            SET available_lots = u.available_lots,
                updated_at = NOW()
            FROM updated_carpark AS u
            WHERE ca.carpark_id = u.id
            RETURNING ca.carpark_id, ca.available_lots
        )
        SELECT *
        FROM updated_availability;
    `);
  }
}
