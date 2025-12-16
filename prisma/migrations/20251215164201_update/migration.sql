/*
  Warnings:

  - Added the required column `userId` to the `RequestAttendee` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_RequestAttendee" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "requestId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    CONSTRAINT "RequestAttendee_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequestAttendee_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_RequestAttendee" ("id", "requestId") SELECT "id", "requestId" FROM "RequestAttendee";
DROP TABLE "RequestAttendee";
ALTER TABLE "new_RequestAttendee" RENAME TO "RequestAttendee";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
