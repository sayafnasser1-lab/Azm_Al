-- AZM AI planning and task context schema extension.
-- Additive only: existing user/session data is preserved.
ALTER TABLE "SessionGroup" ADD COLUMN "taskType" TEXT NOT NULL DEFAULT 'general';
ALTER TABLE "SessionGroup" ADD COLUMN "lang" TEXT NOT NULL DEFAULT 'ar';
ALTER TABLE "StudySession" ADD COLUMN "taskType" TEXT NOT NULL DEFAULT 'general';
ALTER TABLE "StudySession" ADD COLUMN "lang" TEXT NOT NULL DEFAULT 'ar';

CREATE TABLE "Goal" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'active',
  "targetDate" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Goal_profileId_status_idx" ON "Goal"("profileId", "status");

CREATE TABLE "Milestone" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "goalId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Milestone_goalId_sortOrder_idx" ON "Milestone"("goalId", "sortOrder");

CREATE TABLE "Task" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "goalId" TEXT NOT NULL,
  "milestoneId" TEXT,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'pending',
  "priority" TEXT NOT NULL DEFAULT 'medium',
  "estimatedMinutes" INTEGER NOT NULL DEFAULT 30,
  "scheduledAt" DATETIME,
  "taskType" TEXT NOT NULL DEFAULT 'general',
  "expectedOutcome" TEXT NOT NULL DEFAULT '',
  "completionCriteria" TEXT NOT NULL DEFAULT '',
  "subtasksJson" TEXT NOT NULL DEFAULT '[]',
  "dependenciesJson" TEXT NOT NULL DEFAULT '[]',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  FOREIGN KEY ("goalId") REFERENCES "Goal"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY ("milestoneId") REFERENCES "Milestone"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "Task_goalId_status_idx" ON "Task"("goalId", "status");
CREATE INDEX "Task_milestoneId_idx" ON "Task"("milestoneId");

CREATE TABLE "AiConversation" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL,
  "title" TEXT NOT NULL DEFAULT 'محادثة تخطيط',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "AiConversation_profileId_updatedAt_idx" ON "AiConversation"("profileId", "updatedAt");

CREATE TABLE "AiMessage" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "conversationId" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("conversationId") REFERENCES "AiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "AiMessage_conversationId_createdAt_idx" ON "AiMessage"("conversationId", "createdAt");

CREATE TABLE "AiProposedAction" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL,
  "conversationId" TEXT NOT NULL,
  "type" TEXT NOT NULL DEFAULT 'create_goal_plan',
  "payloadJson" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "approvedAt" DATETIME,
  "appliedAt" DATETIME,
  "appliedGoalId" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY ("conversationId") REFERENCES "AiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "AiProposedAction_profileId_status_createdAt_idx" ON "AiProposedAction"("profileId", "status", "createdAt");
CREATE INDEX "AiProposedAction_conversationId_idx" ON "AiProposedAction"("conversationId");

CREATE TABLE "Subtask" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "taskId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Subtask_taskId_sortOrder_idx" ON "Subtask"("taskId", "sortOrder");

CREATE TABLE "TaskDependency" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "taskId" TEXT NOT NULL,
  "dependsOnTaskId" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY ("dependsOnTaskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "TaskDependency_taskId_dependsOnTaskId_key" ON "TaskDependency"("taskId", "dependsOnTaskId");
CREATE INDEX "TaskDependency_dependsOnTaskId_idx" ON "TaskDependency"("dependsOnTaskId");

-- Focus sessions can be associated with the task they were started for.
ALTER TABLE "StudySession" ADD COLUMN "taskId" TEXT REFERENCES "Task"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "StudySession_taskId_idx" ON "StudySession"("taskId");


CREATE TABLE "WebsiteDecision" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "profileId" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "domain" TEXT NOT NULL,
  "decision" TEXT NOT NULL,
  "classification" TEXT NOT NULL,
  "confidence" REAL,
  "reason" TEXT NOT NULL DEFAULT '',
  "evidenceJson" TEXT NOT NULL DEFAULT '{}',
  "source" TEXT NOT NULL DEFAULT 'heuristic',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  FOREIGN KEY ("sessionId") REFERENCES "StudySession"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "WebsiteDecision_profileId_createdAt_idx" ON "WebsiteDecision"("profileId", "createdAt");
CREATE INDEX "WebsiteDecision_sessionId_createdAt_idx" ON "WebsiteDecision"("sessionId", "createdAt");
