-- AlterTable
ALTER TABLE "vehicles" ADD COLUMN     "displacementCc" INTEGER,
ADD COLUMN     "vehicleType" TEXT NOT NULL DEFAULT 'car';
