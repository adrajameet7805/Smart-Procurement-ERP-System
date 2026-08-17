-- Vendor Network Classification & Tiered Approval Routing
-- Adds: networkLevel, industry, registeredForRole, reviewedById, reviewedAt,
--       rejectionReason to `vendors`.
--
-- Rollback: see ../rollback/20260816120000_vendor_network_classification_down.sql

-- AlterTable: add new columns
ALTER TABLE `vendors`
  ADD COLUMN `network_level` ENUM('OFFICER', 'MANAGER') NOT NULL DEFAULT 'OFFICER',
  ADD COLUMN `industry` ENUM('IT', 'MANUFACTURING', 'CONSTRUCTION', 'HEALTHCARE', 'LOGISTICS', 'FMCG', 'EDUCATION', 'OTHER') NOT NULL DEFAULT 'OTHER',
  ADD COLUMN `registered_for_role` ENUM('ADMIN', 'PROCUREMENT_OFFICER', 'MANAGER', 'VENDOR') NULL,
  ADD COLUMN `reviewed_by` VARCHAR(36) NULL,
  ADD COLUMN `reviewed_at` DATETIME(3) NULL,
  ADD COLUMN `rejection_reason` TEXT NULL;

-- Backfill (confirmed decision): every vendor that existed BEFORE this
-- migration ran is treated as if it had been registered through the
-- Procurement Officer queue. This keeps every legacy vendor visible to both
-- Officers and Managers (Manager visibility = Officer ∪ Manager) — nothing
-- becomes invisible or orphaned. `network_level`/`industry` already default
-- to OFFICER/OTHER via the column defaults above, so only
-- `registered_for_role` needs an explicit backfill pass here.
UPDATE `vendors` SET `registered_for_role` = 'PROCUREMENT_OFFICER';

-- Indexes
CREATE INDEX `vendors_network_level_idx` ON `vendors`(`network_level`);
CREATE INDEX `vendors_industry_idx` ON `vendors`(`industry`);
CREATE INDEX `vendors_network_level_industry_idx` ON `vendors`(`network_level`, `industry`);
CREATE INDEX `vendors_registered_for_role_status_idx` ON `vendors`(`registered_for_role`, `status`);
CREATE INDEX `vendors_reviewed_by_idx` ON `vendors`(`reviewed_by`);

-- Foreign key: reviewedBy -> users.id
ALTER TABLE `vendors`
  ADD CONSTRAINT `vendors_reviewed_by_fkey`
  FOREIGN KEY (`reviewed_by`) REFERENCES `users`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;
