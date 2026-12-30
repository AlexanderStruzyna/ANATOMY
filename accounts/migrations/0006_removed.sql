-- A removed module is kept with its results until it is erased for good, so it can be brought back. removedAt empty = in use.
ALTER TABLE "module" ADD COLUMN "removedAt" DATE;
