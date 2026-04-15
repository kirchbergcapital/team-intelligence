-- CreateEnum
CREATE TYPE "SurveyType" AS ENUM ('ARISTOTLE', 'PS_SCALE', 'OXYGEN', 'CUSTOM');

-- CreateEnum
CREATE TYPE "CycleStatus" AS ENUM ('DRAFT', 'ACTIVE', 'CLOSED');

-- CreateEnum
CREATE TYPE "PlanType" AS ENUM ('OXYGEN_COACHING', 'TEAM_DIAGNOSTICS', 'INTERVENTION_PLAN');

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "orgId" TEXT NOT NULL,
    "managerId" TEXT,
    "teamSize" INTEGER,
    "isRemote" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Manager" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Manager_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamMember" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "role" TEXT,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SurveyCycle" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "type" "SurveyType" NOT NULL,
    "title" TEXT,
    "status" "CycleStatus" NOT NULL DEFAULT 'DRAFT',
    "anonymousLinkToken" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SurveyCycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SurveyResponse" (
    "id" TEXT NOT NULL,
    "cycleId" TEXT NOT NULL,
    "respondentHash" TEXT NOT NULL,
    "responses" JSONB NOT NULL,
    "qualitativeText" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SurveyResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeamHealthScore" (
    "id" TEXT NOT NULL,
    "teamId" TEXT NOT NULL,
    "cycleId" TEXT NOT NULL,
    "psychologicalSafety" DOUBLE PRECISION NOT NULL,
    "dependability" DOUBLE PRECISION NOT NULL,
    "structureClarity" DOUBLE PRECISION NOT NULL,
    "meaning" DOUBLE PRECISION NOT NULL,
    "impact" DOUBLE PRECISION NOT NULL,
    "overallScore" DOUBLE PRECISION NOT NULL,
    "responseCount" INTEGER NOT NULL,
    "distributionData" JSONB,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamHealthScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManagerSurvey" (
    "id" TEXT NOT NULL,
    "managerId" TEXT NOT NULL,
    "title" TEXT,
    "status" "CycleStatus" NOT NULL DEFAULT 'DRAFT',
    "anonymousLinkToken" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ManagerSurvey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManagerSurveyResponse" (
    "id" TEXT NOT NULL,
    "surveyId" TEXT NOT NULL,
    "respondentHash" TEXT NOT NULL,
    "responses" JSONB NOT NULL,
    "qualitativeText" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ManagerSurveyResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManagerEffectivenessScore" (
    "id" TEXT NOT NULL,
    "managerId" TEXT NOT NULL,
    "surveyId" TEXT NOT NULL,
    "behaviorScores" JSONB NOT NULL,
    "overallScore" DOUBLE PRECISION NOT NULL,
    "responseCount" INTEGER NOT NULL,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ManagerEffectivenessScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AICoachingPlan" (
    "id" TEXT NOT NULL,
    "planType" "PlanType" NOT NULL,
    "managerId" TEXT,
    "teamId" TEXT,
    "analysis" TEXT NOT NULL,
    "recommendations" JSONB NOT NULL,
    "rawResponse" JSONB,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "followUpAt" TIMESTAMP(3),

    CONSTRAINT "AICoachingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organization_slug_key" ON "Organization"("slug");

-- CreateIndex
CREATE INDEX "Team_orgId_idx" ON "Team"("orgId");

-- CreateIndex
CREATE INDEX "Manager_orgId_idx" ON "Manager"("orgId");

-- CreateIndex
CREATE UNIQUE INDEX "Manager_email_orgId_key" ON "Manager"("email", "orgId");

-- CreateIndex
CREATE INDEX "TeamMember_teamId_idx" ON "TeamMember"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "SurveyCycle_anonymousLinkToken_key" ON "SurveyCycle"("anonymousLinkToken");

-- CreateIndex
CREATE INDEX "SurveyCycle_teamId_status_idx" ON "SurveyCycle"("teamId", "status");

-- CreateIndex
CREATE INDEX "SurveyResponse_cycleId_idx" ON "SurveyResponse"("cycleId");

-- CreateIndex
CREATE UNIQUE INDEX "SurveyResponse_cycleId_respondentHash_key" ON "SurveyResponse"("cycleId", "respondentHash");

-- CreateIndex
CREATE UNIQUE INDEX "TeamHealthScore_cycleId_key" ON "TeamHealthScore"("cycleId");

-- CreateIndex
CREATE INDEX "TeamHealthScore_teamId_idx" ON "TeamHealthScore"("teamId");

-- CreateIndex
CREATE UNIQUE INDEX "ManagerSurvey_anonymousLinkToken_key" ON "ManagerSurvey"("anonymousLinkToken");

-- CreateIndex
CREATE INDEX "ManagerSurvey_managerId_status_idx" ON "ManagerSurvey"("managerId", "status");

-- CreateIndex
CREATE INDEX "ManagerSurveyResponse_surveyId_idx" ON "ManagerSurveyResponse"("surveyId");

-- CreateIndex
CREATE UNIQUE INDEX "ManagerSurveyResponse_surveyId_respondentHash_key" ON "ManagerSurveyResponse"("surveyId", "respondentHash");

-- CreateIndex
CREATE UNIQUE INDEX "ManagerEffectivenessScore_surveyId_key" ON "ManagerEffectivenessScore"("surveyId");

-- CreateIndex
CREATE INDEX "ManagerEffectivenessScore_managerId_idx" ON "ManagerEffectivenessScore"("managerId");

-- CreateIndex
CREATE INDEX "AICoachingPlan_managerId_idx" ON "AICoachingPlan"("managerId");

-- CreateIndex
CREATE INDEX "AICoachingPlan_teamId_idx" ON "AICoachingPlan"("teamId");

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manager" ADD CONSTRAINT "Manager_orgId_fkey" FOREIGN KEY ("orgId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamMember" ADD CONSTRAINT "TeamMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurveyCycle" ADD CONSTRAINT "SurveyCycle_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SurveyResponse" ADD CONSTRAINT "SurveyResponse_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "SurveyCycle"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamHealthScore" ADD CONSTRAINT "TeamHealthScore_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeamHealthScore" ADD CONSTRAINT "TeamHealthScore_cycleId_fkey" FOREIGN KEY ("cycleId") REFERENCES "SurveyCycle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManagerSurvey" ADD CONSTRAINT "ManagerSurvey_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManagerSurveyResponse" ADD CONSTRAINT "ManagerSurveyResponse_surveyId_fkey" FOREIGN KEY ("surveyId") REFERENCES "ManagerSurvey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManagerEffectivenessScore" ADD CONSTRAINT "ManagerEffectivenessScore_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManagerEffectivenessScore" ADD CONSTRAINT "ManagerEffectivenessScore_surveyId_fkey" FOREIGN KEY ("surveyId") REFERENCES "ManagerSurvey"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AICoachingPlan" ADD CONSTRAINT "AICoachingPlan_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "Manager"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AICoachingPlan" ADD CONSTRAINT "AICoachingPlan_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;
