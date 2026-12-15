-- AlterTable
ALTER TABLE "vehicles" ADD COLUMN     "downPaymentAmount" DECIMAL(12,2),
ADD COLUMN     "downPaymentCurrency" TEXT,
ADD COLUMN     "financingNote" TEXT,
ADD COLUMN     "installmentAmount" DECIMAL(12,2),
ADD COLUMN     "installmentCount" INTEGER,
ADD COLUMN     "installmentCurrency" TEXT;
