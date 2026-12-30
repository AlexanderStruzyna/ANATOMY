-- Post tests. module.post: JSON {on, n, pass, tries, picks} (see src/posttest.js); empty = the usual post test.
ALTER TABLE "module" ADD COLUMN "post" TEXT;

-- One row for each try at a post test. id is also the number on the certificate.
-- paper: JSON, the questions as this person got them, with the right answers and the reasons, so a try can be graded and read later
-- even when the question bank has changed. answers: JSON, what was chosen. pass: the pass mark in percent at that time.
CREATE TABLE "posttest" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "userId" TEXT NOT NULL,
  "moduleId" TEXT NOT NULL,
  "orgId" TEXT,
  "moduleName" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "n" INTEGER NOT NULL,
  "startedAt" DATE NOT NULL,
  "finishedAt" DATE,
  "paper" TEXT NOT NULL,
  "answers" TEXT,
  "score" INTEGER,
  "total" INTEGER,
  "pass" INTEGER NOT NULL,
  "passed" INTEGER
);
CREATE INDEX "posttest_user_idx" ON "posttest" ("userId", "moduleId");
CREATE INDEX "posttest_module_idx" ON "posttest" ("moduleId");
