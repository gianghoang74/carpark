import { config } from 'dotenv';

config();

export const AppConfig = {
  port: process.env.PORT ?? 3000,
  carparkDataUrl:
    process.env.CARPARK_DATA_URL ??
    'https://api.data.gov.sg/v1/transport/carpark-availability',
  chunksize: process.env.CARPARK_UPDATE_CHUNK_SIZE
    ? parseInt(process.env.CARPARK_UPDATE_CHUNK_SIZE)
    : 500,
  secret: process.env.SECRET,
};
