CREATE TABLE `audit_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entityType` varchar(64) NOT NULL,
	`entityId` varchar(128) NOT NULL,
	`action` varchar(128) NOT NULL,
	`actorId` varchar(128) NOT NULL,
	`previousState` varchar(64),
	`newState` varchar(64),
	`reason` text,
	`correlationId` varchar(128) NOT NULL,
	`occurredAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `exceptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`externalId` varchar(64) NOT NULL,
	`quoteId` varchar(32) NOT NULL,
	`state` enum('OPEN','TRIAGED','ASSIGNED','IN_REVIEW','ACTION_REQUIRED','RESOLVED','CLOSED') NOT NULL DEFAULT 'OPEN',
	`priority` varchar(8) NOT NULL DEFAULT 'P2',
	`owner` varchar(128),
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`resolvedAt` timestamp,
	CONSTRAINT `exceptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `exceptions_externalId_unique` UNIQUE(`externalId`)
);
--> statement-breakpoint
CREATE TABLE `scenario_runs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scenarioId` varchar(128) NOT NULL,
	`createdBy` varchar(128) NOT NULL,
	`calculationVersion` varchar(32) NOT NULL,
	`assumptions` text NOT NULL,
	`outputs` text NOT NULL,
	`executedAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scenario_runs_id` PRIMARY KEY(`id`),
	CONSTRAINT `scenario_runs_scenarioId_unique` UNIQUE(`scenarioId`)
);
