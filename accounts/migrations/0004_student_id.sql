-- What people add about themselves on the Organization page: their name (already a column) and their student or employee ID.
-- Their instructors and the admins see both.
ALTER TABLE "user" ADD COLUMN "studentId" TEXT NOT NULL DEFAULT '';
