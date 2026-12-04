/*
  Warnings:

  - You are about to drop the column `control_copy_file_id` on the `control_copies` table. All the data in the column will be lost.
  - Made the column `document_version_id` on table `control_copies` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "control_copies" DROP CONSTRAINT "control_copies_control_copy_file_id_fkey";

-- DropIndex
DROP INDEX "control_copies_control_copy_file_id_key";

-- AlterTable
ALTER TABLE "control_copies" DROP COLUMN "control_copy_file_id",
ALTER COLUMN "document_version_id" SET NOT NULL;
