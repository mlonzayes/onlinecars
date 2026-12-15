-- CreateTable
CREATE TABLE "catalog_versions" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'mercadolibre',
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "fuel" TEXT,
    "engine" TEXT,
    "popularity" INTEGER NOT NULL DEFAULT 0,
    "searchText" TEXT NOT NULL,
    "mlBrandId" TEXT,
    "mlModelId" TEXT,
    "mlTrimId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "catalog_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "catalog_versions_year_idx" ON "catalog_versions"("year");

-- CreateIndex
CREATE INDEX "catalog_versions_source_brand_idx" ON "catalog_versions"("source", "brand");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_versions_source_brand_model_version_year_key" ON "catalog_versions"("source", "brand", "model", "version", "year");
