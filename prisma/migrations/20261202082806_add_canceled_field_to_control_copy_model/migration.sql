/*
  Warnings:

  - Made the column `control_copy_file_id` on table `control_copies` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "control_copies" DROP CONSTRAINT "control_copies_control_copy_file_id_fkey";

-- AlterTable
ALTER TABLE "control_copies" ADD COLUMN     "canceledAt" TIMESTAMP(3),
ADD COLUMN     "isCanceled" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "control_copy_file_id" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "control_copies" ADD CONSTRAINT "control_copies_control_copy_file_id_fkey" FOREIGN KEY ("control_copy_file_id") REFERENCES "media_file"("id") ON DELETE NO ACTION ON UPDATE CASCADE;
