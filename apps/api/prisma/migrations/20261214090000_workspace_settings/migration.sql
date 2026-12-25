-- AlterTable
ALTER TABLE "Workspace" DROP COLUMN "logoUrl",
ADD COLUMN     "defaultLocale" TEXT NOT NULL DEFAULT 'fr',
ADD COLUMN     "logoKey" TEXT,
ADD COLUMN     "supportEmail" TEXT,
ADD COLUMN     "timezone" TEXT NOT NULL DEFAULT 'Europe/Paris',
ADD COLUMN     "website" TEXT;
