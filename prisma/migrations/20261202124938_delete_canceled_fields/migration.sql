/*
  Warnings:

  - You are about to drop the column `canceled_at` on the `control_copies` table. All the data in the column will be lost.
  - You are about to drop the column `isCanceled` on the `control_copies` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "control_copies" DROP COLUMN "canceled_at",
DROP COLUMN "isCanceled";
