-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "postgis";

-- CreateTable
CREATE TABLE "Carpark" (
    "id" VARCHAR NOT NULL,
    "address" VARCHAR NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "location" geography(Point, 4326) NOT NULL,
    "total_lots" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Carpark_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarparkAvailability" (
    "carpark_id" TEXT NOT NULL,
    "available_lots" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CarparkAvailability_pkey" PRIMARY KEY ("carpark_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Carpark_longitude_latitude_key" ON "Carpark"("longitude", "latitude");

-- CreateIndex
CREATE UNIQUE INDEX "Carpark_id_key" ON "Carpark"("id");

-- AddForeignKey
ALTER TABLE "CarparkAvailability" ADD CONSTRAINT "CarparkAvailability_carpark_id_fkey" FOREIGN KEY ("carpark_id") REFERENCES "Carpark"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX idx_carpark_location ON "Carpark" USING GIST (location);
