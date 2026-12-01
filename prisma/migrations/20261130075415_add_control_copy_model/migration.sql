/*
  Warnings:

  - A unique constraint covering the columns `[control_copy_id]` on the table `media_file` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[control_copy_file_id]` on the table `media_file` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[standard_file_id]` on the table `media_file` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "media_file" ADD COLUMN     "control_copy_file_id" UUID,
ADD COLUMN     "control_copy_id" UUID,
ADD COLUMN     "standard_file_id" UUID;

-- CreateTable
CREATE TABLE "control_copies" (
    "id" UUID NOT NULL,
    "document_version_id" UUID,
    "designation" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "amendments" TEXT,
    "approval_date" TIMESTAMP(3) NOT NULL,
    "planned_review_date" TIMESTAMP(3),
    "annulment_date" TIMESTAMP(3),
    "annulment_order_file_id" UUID,
    "control_copy_file_id" UUID,
    "standard_file_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "control_copies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "control_copy_developer_groups" (
    "control_copy_id" UUID NOT NULL,
    "group_id" UUID NOT NULL,

    CONSTRAINT "control_copy_developer_groups_pkey" PRIMARY KEY ("control_copy_id","group_id")
);

-- CreateTable
CREATE TABLE "control_copy_applicable_groups" (
    "control_copy_id" UUID NOT NULL,
    "group_id" UUID NOT NULL,

    CONSTRAINT "control_copy_applicable_groups_pkey" PRIMARY KEY ("control_copy_id","group_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "control_copies_document_version_id_key" ON "control_copies"("document_version_id");

-- CreateIndex
CREATE UNIQUE INDEX "control_copies_annulment_order_file_id_key" ON "control_copies"("annulment_order_file_id");

-- CreateIndex
CREATE UNIQUE INDEX "control_copies_control_copy_file_id_key" ON "control_copies"("control_copy_file_id");

-- CreateIndex
CREATE UNIQUE INDEX "control_copies_standard_file_id_key" ON "control_copies"("standard_file_id");

-- CreateIndex
CREATE UNIQUE INDEX "media_file_control_copy_id_key" ON "media_file"("control_copy_id");

-- CreateIndex
CREATE UNIQUE INDEX "media_file_control_copy_file_id_key" ON "media_file"("control_copy_file_id");

-- CreateIndex
CREATE UNIQUE INDEX "media_file_standard_file_id_key" ON "media_file"("standard_file_id");

-- AddForeignKey
ALTER TABLE "control_copies" ADD CONSTRAINT "control_copies_document_version_id_fkey" FOREIGN KEY ("document_version_id") REFERENCES "document_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_copies" ADD CONSTRAINT "control_copies_annulment_order_file_id_fkey" FOREIGN KEY ("annulment_order_file_id") REFERENCES "media_file"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_copies" ADD CONSTRAINT "control_copies_control_copy_file_id_fkey" FOREIGN KEY ("control_copy_file_id") REFERENCES "media_file"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_copies" ADD CONSTRAINT "control_copies_standard_file_id_fkey" FOREIGN KEY ("standard_file_id") REFERENCES "media_file"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_copy_developer_groups" ADD CONSTRAINT "control_copy_developer_groups_control_copy_id_fkey" FOREIGN KEY ("control_copy_id") REFERENCES "control_copies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_copy_developer_groups" ADD CONSTRAINT "control_copy_developer_groups_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_copy_applicable_groups" ADD CONSTRAINT "control_copy_applicable_groups_control_copy_id_fkey" FOREIGN KEY ("control_copy_id") REFERENCES "control_copies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "control_copy_applicable_groups" ADD CONSTRAINT "control_copy_applicable_groups_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
