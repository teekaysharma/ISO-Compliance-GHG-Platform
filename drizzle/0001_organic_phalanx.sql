CREATE TABLE `audit_checklists` (
	`id` int AUTO_INCREMENT NOT NULL,
	`auditId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`isoClause` varchar(50),
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audit_checklists_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_programs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`isoStandard` enum('ISO_9001','ISO_14001','ISO_45001','ISO_27001','ISO_50001') NOT NULL,
	`description` text,
	`startDate` timestamp,
	`endDate` timestamp,
	`status` enum('planning','active','completed','archived') NOT NULL DEFAULT 'planning',
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audit_programs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_team_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`auditId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('lead_auditor','auditor','technical_expert','observer') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_team_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_trail` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(100) NOT NULL,
	`entityType` varchar(100) NOT NULL,
	`entityId` int NOT NULL,
	`changes` json,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_trail_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`auditProgramId` int,
	`title` varchar(255) NOT NULL,
	`auditType` enum('internal','external','surveillance','certification') NOT NULL,
	`isoStandard` enum('ISO_9001','ISO_14001','ISO_45001','ISO_27001','ISO_50001') NOT NULL,
	`scope` text,
	`scheduledDate` timestamp,
	`completedDate` timestamp,
	`status` enum('scheduled','in_progress','completed','cancelled') NOT NULL DEFAULT 'scheduled',
	`leadAuditorId` int,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `audits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `checklist_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`checklistId` int NOT NULL,
	`question` text NOT NULL,
	`isoReference` varchar(100),
	`orderIndex` int NOT NULL,
	`response` enum('conforming','non_conforming','observation','not_applicable','pending'),
	`notes` text,
	`assessedBy` int,
	`assessedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `checklist_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `corrective_actions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nonconformityId` int NOT NULL,
	`actionDescription` text NOT NULL,
	`responsiblePerson` int NOT NULL,
	`dueDate` timestamp NOT NULL,
	`completedDate` timestamp,
	`status` enum('planned','in_progress','completed','verified','ineffective') NOT NULL DEFAULT 'planned',
	`verificationNotes` text,
	`verifiedBy` int,
	`verifiedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `corrective_actions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `document_approvals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`documentId` int NOT NULL,
	`version` varchar(20) NOT NULL,
	`reviewerId` int NOT NULL,
	`status` enum('pending','approved','rejected','changes_requested') NOT NULL DEFAULT 'pending',
	`comments` text,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `document_approvals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `document_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`documentType` enum('policy','manual','procedure','work_instruction','form','record') NOT NULL,
	`isoStandard` enum('ISO_9001','ISO_14001','ISO_45001','ISO_27001','ISO_50001','generic') NOT NULL,
	`industry` varchar(255),
	`templateContent` text NOT NULL,
	`promptGuidance` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `document_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `document_versions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`documentId` int NOT NULL,
	`version` varchar(20) NOT NULL,
	`content` text NOT NULL,
	`changeDescription` text,
	`fileUrl` text,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `document_versions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emission_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`emissionSourceId` int NOT NULL,
	`reportingPeriod` varchar(100) NOT NULL,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`activityData` decimal(15,4) NOT NULL,
	`unit` varchar(50) NOT NULL,
	`emissionFactorId` int,
	`customEmissionFactor` decimal(15,6),
	`calculatedCO2e` decimal(15,4),
	`dataQuality` enum('measured','calculated','estimated','proxy') NOT NULL,
	`dataSource` text,
	`notes` text,
	`verificationStatus` enum('unverified','under_review','verified','rejected') NOT NULL DEFAULT 'unverified',
	`enteredBy` int NOT NULL,
	`verifiedBy` int,
	`verifiedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emission_data_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emission_factors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`category` varchar(255) NOT NULL,
	`subcategory` varchar(255),
	`description` text NOT NULL,
	`unit` varchar(50) NOT NULL,
	`co2Factor` decimal(15,6) NOT NULL,
	`ch4Factor` decimal(15,6) DEFAULT '0',
	`n2oFactor` decimal(15,6) DEFAULT '0',
	`co2eqFactor` decimal(15,6) NOT NULL,
	`source` varchar(255),
	`region` varchar(100),
	`year` int,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emission_factors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emission_sources` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`scope` enum('scope_1','scope_2','scope_3') NOT NULL,
	`category` varchar(255) NOT NULL,
	`subcategory` varchar(255),
	`description` text,
	`unit` varchar(50) NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emission_sources_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evidence_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileKey` varchar(500) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileSize` int,
	`mimeType` varchar(100),
	`tags` json,
	`description` text,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `evidence_files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evidence_linkages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`evidenceFileId` int NOT NULL,
	`linkedEntityType` enum('finding','nonconformity','corrective_action','audit','emission_data') NOT NULL,
	`linkedEntityId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `evidence_linkages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `findings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`auditId` int NOT NULL,
	`checklistItemId` int,
	`findingType` enum('positive','observation','opportunity_for_improvement','nonconformity') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`isoClause` varchar(100),
	`identifiedBy` int NOT NULL,
	`identifiedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `findings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ghg_inventory_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`reportingPeriod` varchar(100) NOT NULL,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`organizationalBoundary` text,
	`operationalBoundary` text,
	`totalScope1` decimal(15,4),
	`totalScope2` decimal(15,4),
	`totalScope3` decimal(15,4),
	`totalEmissions` decimal(15,4),
	`status` enum('draft','under_review','verified','published') NOT NULL DEFAULT 'draft',
	`reportFileUrl` text,
	`createdBy` int NOT NULL,
	`verifiedBy` int,
	`verifiedAt` timestamp,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ghg_inventory_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `iso_documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`documentType` enum('policy','manual','procedure','work_instruction','form','record') NOT NULL,
	`isoStandard` enum('ISO_9001','ISO_14001','ISO_45001','ISO_27001','ISO_50001') NOT NULL,
	`title` varchar(255) NOT NULL,
	`documentNumber` varchar(100),
	`version` varchar(20) NOT NULL DEFAULT '1.0',
	`content` text NOT NULL,
	`status` enum('draft','under_review','approved','published','archived') NOT NULL DEFAULT 'draft',
	`fileUrl` text,
	`createdBy` int NOT NULL,
	`approvedBy` int,
	`approvedAt` timestamp,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `iso_documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `nonconformities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`findingId` int,
	`auditId` int,
	`severity` enum('minor','major','critical') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text NOT NULL,
	`isoClause` varchar(100),
	`rootCause` text,
	`status` enum('open','in_progress','resolved','verified','closed') NOT NULL DEFAULT 'open',
	`identifiedBy` int NOT NULL,
	`assignedTo` int,
	`dueDate` timestamp,
	`closedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `nonconformities_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`organizationId` int NOT NULL,
	`type` enum('audit_assignment','document_review','corrective_action_due','emission_data_reminder','approval_request','system') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`relatedEntityType` varchar(100),
	`relatedEntityId` int,
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organization_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('admin','auditor','consultant','client_user') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `organization_members_id` PRIMARY KEY(`id`),
	CONSTRAINT `unique_org_user` UNIQUE(`organizationId`,`userId`)
);
--> statement-breakpoint
CREATE TABLE `organizational_contexts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`organizationId` int NOT NULL,
	`industrySector` varchar(255),
	`businessActivities` text,
	`organizationSize` enum('micro','small','medium','large','enterprise'),
	`numberOfEmployees` int,
	`locations` json,
	`scope` text,
	`interestedParties` json,
	`risks` json,
	`opportunities` json,
	`complianceObligations` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizational_contexts_id` PRIMARY KEY(`id`),
	CONSTRAINT `organizational_contexts_organizationId_unique` UNIQUE(`organizationId`)
);
--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`industry` varchar(255),
	`size` enum('small','medium','large','enterprise'),
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('admin','auditor','consultant','client_user') NOT NULL DEFAULT 'client_user';--> statement-breakpoint
CREATE INDEX `audit_idx` ON `audit_checklists` (`auditId`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `audit_programs` (`organizationId`);--> statement-breakpoint
CREATE INDEX `audit_idx` ON `audit_team_members` (`auditId`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `audit_trail` (`organizationId`);--> statement-breakpoint
CREATE INDEX `entity_idx` ON `audit_trail` (`entityType`,`entityId`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `audits` (`organizationId`);--> statement-breakpoint
CREATE INDEX `program_idx` ON `audits` (`auditProgramId`);--> statement-breakpoint
CREATE INDEX `checklist_idx` ON `checklist_items` (`checklistId`);--> statement-breakpoint
CREATE INDEX `nc_idx` ON `corrective_actions` (`nonconformityId`);--> statement-breakpoint
CREATE INDEX `doc_idx` ON `document_approvals` (`documentId`);--> statement-breakpoint
CREATE INDEX `doc_idx` ON `document_versions` (`documentId`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `emission_data` (`organizationId`);--> statement-breakpoint
CREATE INDEX `period_idx` ON `emission_data` (`reportingPeriod`);--> statement-breakpoint
CREATE INDEX `category_idx` ON `emission_factors` (`category`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `emission_sources` (`organizationId`);--> statement-breakpoint
CREATE INDEX `scope_idx` ON `emission_sources` (`scope`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `evidence_files` (`organizationId`);--> statement-breakpoint
CREATE INDEX `evidence_idx` ON `evidence_linkages` (`evidenceFileId`);--> statement-breakpoint
CREATE INDEX `entity_idx` ON `evidence_linkages` (`linkedEntityType`,`linkedEntityId`);--> statement-breakpoint
CREATE INDEX `audit_idx` ON `findings` (`auditId`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `ghg_inventory_reports` (`organizationId`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `iso_documents` (`organizationId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `iso_documents` (`status`);--> statement-breakpoint
CREATE INDEX `org_idx` ON `nonconformities` (`organizationId`);--> statement-breakpoint
CREATE INDEX `status_idx` ON `nonconformities` (`status`);--> statement-breakpoint
CREATE INDEX `user_idx` ON `notifications` (`userId`);--> statement-breakpoint
CREATE INDEX `read_idx` ON `notifications` (`isRead`);--> statement-breakpoint
CREATE INDEX `org_user_idx` ON `organization_members` (`organizationId`,`userId`);