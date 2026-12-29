-- AlterEnum
ALTER TYPE "AccessType" ADD VALUE 'WRONG_PASSWORD';

-- AlterTable
ALTER TABLE "share_links" ADD COLUMN     "cancelled_at" TIMESTAMPTZ(3),
ADD COLUMN     "failed_attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "locked_until" TIMESTAMPTZ(3),
ADD COLUMN     "password_hash" TEXT;
