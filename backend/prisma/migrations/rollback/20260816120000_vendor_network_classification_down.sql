-- Rollback for 20260816120000_vendor_network_classification
-- Run manually (Prisma does not auto-generate down-migrations):
--   mysql -u <user> -p <database> < this_file.sql
-- Then remove the migration folder from prisma/migrations and revert
-- schema.prisma to the pre-feature version before running `prisma migrate resolve`.

ALTER TABLE `vendors` DROP FOREIGN KEY `vendors_reviewed_by_fkey`;

DROP INDEX `vendors_reviewed_by_idx` ON `vendors`;
DROP INDEX `vendors_registered_for_role_status_idx` ON `vendors`;
DROP INDEX `vendors_network_level_industry_idx` ON `vendors`;
DROP INDEX `vendors_industry_idx` ON `vendors`;
DROP INDEX `vendors_network_level_idx` ON `vendors`;

ALTER TABLE `vendors`
  DROP COLUMN `rejection_reason`,
  DROP COLUMN `reviewed_at`,
  DROP COLUMN `reviewed_by`,
  DROP COLUMN `registered_for_role`,
  DROP COLUMN `industry`,
  DROP COLUMN `network_level`;
