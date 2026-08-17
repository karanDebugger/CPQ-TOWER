CREATE TABLE `ai_interactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestId` varchar(128) NOT NULL,
	`userId` varchar(128) NOT NULL,
	`role` varchar(64) NOT NULL,
	`promptVersion` varchar(64) NOT NULL,
	`model` varchar(128) NOT NULL,
	`latencyMs` int,
	`tokenUsage` int,
	`estimatedCost` varchar(64),
	`toolCallsJson` text,
	`sourcesJson` text,
	`fallbackUsed` int NOT NULL DEFAULT 0,
	`outcome` varchar(32) NOT NULL,
	`errorCode` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `ai_interactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `ai_interactions_requestId_unique` UNIQUE(`requestId`)
);
--> statement-breakpoint
CREATE TABLE `control_executions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`quoteId` varchar(32) NOT NULL,
	`controlId` varchar(64) NOT NULL,
	`controlVersion` varchar(128) NOT NULL,
	`evaluatedCondition` text NOT NULL,
	`actualValue` varchar(255),
	`threshold` varchar(255),
	`evidence` text NOT NULL,
	`severity` varchar(32) NOT NULL,
	`executedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `control_executions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `control_versions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`controlId` varchar(64) NOT NULL,
	`versionId` varchar(128) NOT NULL,
	`version` int NOT NULL,
	`lifecycle` enum('DRAFT','TESTING','PENDING_APPROVAL','ACTIVE','SUSPENDED','RETIRED') NOT NULL,
	`definition` text NOT NULL,
	`threshold` int,
	`severity` varchar(32) NOT NULL,
	`owner` varchar(128) NOT NULL,
	`rationale` text NOT NULL,
	`effectiveAt` timestamp,
	`reviewAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`createdBy` varchar(128) NOT NULL,
	`approvedAt` timestamp,
	`approvedBy` varchar(128),
	CONSTRAINT `control_versions_id` PRIMARY KEY(`id`),
	CONSTRAINT `control_versions_versionId_unique` UNIQUE(`versionId`)
);
--> statement-breakpoint
CREATE TABLE `ingestion_jobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`runId` varchar(128) NOT NULL,
	`source` varchar(64) NOT NULL,
	`mode` enum('batch','incremental') NOT NULL,
	`idempotencyKey` varchar(160) NOT NULL,
	`sourceCheckpoint` varchar(255),
	`state` enum('RECEIVED','VALIDATING','VALIDATED','PROCESSING','RETRYING','COMPLETED','FAILED') NOT NULL,
	`attempt` int NOT NULL DEFAULT 0,
	`maxAttempts` int NOT NULL DEFAULT 3,
	`received` int NOT NULL DEFAULT 0,
	`accepted` int NOT NULL DEFAULT 0,
	`rejected` int NOT NULL DEFAULT 0,
	`qualityScore` int,
	`lineageId` varchar(128) NOT NULL,
	`error` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ingestion_jobs_id` PRIMARY KEY(`id`),
	CONSTRAINT `ingestion_jobs_runId_unique` UNIQUE(`runId`),
	CONSTRAINT `ingestion_jobs_idempotencyKey_unique` UNIQUE(`idempotencyKey`)
);
--> statement-breakpoint
CREATE TABLE `lineage_records` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lineageId` varchar(128) NOT NULL,
	`sourceSystem` varchar(128) NOT NULL,
	`extractReference` varchar(255) NOT NULL,
	`mappingVersion` varchar(64) NOT NULL,
	`sourceCheckpoint` varchar(255),
	`rowCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lineage_records_id` PRIMARY KEY(`id`),
	CONSTRAINT `lineage_records_lineageId_unique` UNIQUE(`lineageId`)
);
--> statement-breakpoint
CREATE TABLE `quality_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`runId` varchar(128) NOT NULL,
	`score` int NOT NULL,
	`completeness` int NOT NULL,
	`validity` int NOT NULL,
	`consistency` int NOT NULL,
	`issueCount` int NOT NULL DEFAULT 0,
	`correctedCount` int NOT NULL DEFAULT 0,
	`issuesJson` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `quality_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workflow_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`exceptionId` varchar(128) NOT NULL,
	`fromState` varchar(64) NOT NULL,
	`toState` varchar(64) NOT NULL,
	`actorId` varchar(128) NOT NULL,
	`reason` text NOT NULL,
	`correlationId` varchar(128) NOT NULL,
	`occurredAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `workflow_events_id` PRIMARY KEY(`id`)
);
