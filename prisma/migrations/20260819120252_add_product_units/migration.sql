/*
  Warnings:

  - You are about to alter the column `stock` on the `product` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.
  - You are about to alter the column `soldQty` on the `product` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.
  - You are about to alter the column `quantity` on the `productloss` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.
  - You are about to alter the column `quantity` on the `purchase` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.
  - You are about to alter the column `quantity` on the `sale` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.

*/
-- AlterTable
ALTER TABLE `product` ADD COLUMN `unit` VARCHAR(191) NOT NULL DEFAULT 'UN',
    MODIFY `stock` DOUBLE NOT NULL DEFAULT 0,
    MODIFY `soldQty` DOUBLE NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `productloss` MODIFY `quantity` DOUBLE NOT NULL;

-- AlterTable
ALTER TABLE `purchase` MODIFY `quantity` DOUBLE NOT NULL;

-- AlterTable
ALTER TABLE `sale` MODIFY `quantity` DOUBLE NOT NULL;
