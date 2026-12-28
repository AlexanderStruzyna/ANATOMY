-- Classes. An organization is one class: its instructors build modules, everyone in it sees them.
-- instructor: may build modules and see results for their own organization (admins may for every organization).
ALTER TABLE "user" ADD COLUMN "instructor" INTEGER NOT NULL DEFAULT 0;

-- steps: JSON list in order, each {id, kind: case | sim | simcase | quiz, ref, name, mins?, n?, set?} (see src/classes.js).
-- orgId empty = for people who are in no organization. opensOn, dueOn: calendar days, YYYY-MM-DD.
CREATE TABLE "module" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "orgId" TEXT,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "goal" TEXT NOT NULL DEFAULT '',
  "opensOn" TEXT,
  "dueOn" TEXT,
  "steps" TEXT NOT NULL DEFAULT '[]',
  "createdAt" DATE NOT NULL,
  "updatedAt" DATE NOT NULL
);
CREATE INDEX "module_orgId_idx" ON "module" ("orgId");

-- One row per person per step. seconds: time with the step open and in use. tries: times it was opened.
-- score, total, detail (JSON: the first answer to each question) are kept from the first time the step is finished.
CREATE TABLE "stepwork" (
  "userId" TEXT NOT NULL,
  "moduleId" TEXT NOT NULL,
  "stepId" TEXT NOT NULL,
  "startedAt" DATE NOT NULL,
  "finishedAt" DATE,
  "seconds" INTEGER NOT NULL DEFAULT 0,
  "tries" INTEGER NOT NULL DEFAULT 0,
  "score" INTEGER,
  "total" INTEGER,
  "detail" TEXT,
  "updatedAt" DATE NOT NULL,
  PRIMARY KEY ("userId", "moduleId", "stepId")
);
CREATE INDEX "stepwork_moduleId_idx" ON "stepwork" ("moduleId");
