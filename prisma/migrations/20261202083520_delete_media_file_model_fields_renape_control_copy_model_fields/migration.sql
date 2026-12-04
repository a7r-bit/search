/*
  Warnings:

  - You are about to drop the column `canceledAt` on the `control_copies` table. All the data in the column will be lost.
  - You are about to drop the column `control_copy_file_id` on the `media_file` table. All the data in the column will be lost.
  - You are about to drop the column `control_copy_id` on the `media_file` table. All the data in the column will be lost.
  - You are about to drop the column `standard_file_id` on the `media_file` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "media_file_control_copy_file_id_key";

-- DropIndex
DROP INDEX "media_file_control_copy_id_key";

-- DropIndex
DROP INDEX "media_file_standard_file_id_key";

-- AlterTable
ALTER TABLE "control_copies" DROP COLUMN "canceledAt",
ADD COLUMN     "canceled_at" TIMESTAMP(3),
ALTER COLUMN "isCanceled" SET DEFAULT false;

-- AlterTable
ALTER TABLE "media_file" DROP COLUMN "control_copy_file_id",
DROP COLUMN "control_copy_id",
DROP COLUMN "standard_file_id";
