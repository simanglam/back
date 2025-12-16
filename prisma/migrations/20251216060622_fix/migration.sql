/*
  Warnings:

  - A unique constraint covering the columns `[requestId,userId]` on the table `RequestAttendee` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "RequestAttendee_requestId_userId_key" ON "RequestAttendee"("requestId", "userId");
