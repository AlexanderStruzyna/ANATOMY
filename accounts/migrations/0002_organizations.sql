-- Schools and workplaces. seats: how many people it may have (empty = no limit). endsOn: last day of access, YYYY-MM-DD (empty = no end).
CREATE TABLE "organization" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL COLLATE NOCASE UNIQUE,
  "seats" INTEGER,
  "endsOn" TEXT,
  "createdAt" DATE NOT NULL
);
ALTER TABLE "user" ADD COLUMN "orgId" TEXT REFERENCES "organization" ("id");
CREATE INDEX "user_orgId_idx" ON "user" ("orgId");
