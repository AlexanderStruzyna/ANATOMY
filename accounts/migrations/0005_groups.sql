-- Classes inside an organization. A learner can be in several. Named "group" here because "class" already means the module pages.
CREATE TABLE "classgroup" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "orgId" TEXT,
  "name" TEXT NOT NULL,
  "createdAt" DATE NOT NULL
);
CREATE INDEX "classgroup_orgId_idx" ON "classgroup" ("orgId");
CREATE TABLE "groupmember" (
  "groupId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  PRIMARY KEY ("groupId", "userId")
);
CREATE INDEX "groupmember_userId_idx" ON "groupmember" ("userId");

-- Who sees a module. toAll 1: everyone in its organization (as before). Otherwise the rows in "assigned": a class (c:<id>) or one person (u:<id>).
ALTER TABLE "module" ADD COLUMN "toAll" INTEGER NOT NULL DEFAULT 1;
CREATE TABLE "assigned" (
  "moduleId" TEXT NOT NULL,
  "target" TEXT NOT NULL,
  PRIMARY KEY ("moduleId", "target")
);
CREATE INDEX "assigned_target_idx" ON "assigned" ("target");
