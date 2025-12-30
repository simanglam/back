-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_RequestAttendee" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "requestId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "arrival" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "RequestAttendee_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "Request" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "RequestAttendee_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_RequestAttendee" ("id", "requestId", "userId") SELECT "id", "requestId", "userId" FROM "RequestAttendee";
DROP TABLE "RequestAttendee";
ALTER TABLE "new_RequestAttendee" RENAME TO "RequestAttendee";
CREATE UNIQUE INDEX "RequestAttendee_requestId_userId_key" ON "RequestAttendee"("requestId", "userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
