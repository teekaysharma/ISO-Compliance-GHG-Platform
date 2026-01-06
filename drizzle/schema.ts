import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, json, index, unique } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["admin", "auditor", "consultant", "client_user"]).default("client_user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

/**
 * Organizations for multi-tenant isolation
 */
export const organizations = mysqlTable("organizations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  industry: varchar("industry", { length: 255 }),
  size: mysqlEnum("size", ["small", "medium", "large", "enterprise"]),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Organization membership with role assignments
 */
export const organizationMembers = mysqlTable("organization_members", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["admin", "auditor", "consultant", "client_user"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  orgUserIdx: index("org_user_idx").on(table.organizationId, table.userId),
  uniqueOrgUser: unique("unique_org_user").on(table.organizationId, table.userId),
}));

/**
 * ISO Audit Programs
 */
export const auditPrograms = mysqlTable("audit_programs", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  isoStandard: mysqlEnum("isoStandard", ["ISO_9001", "ISO_14001", "ISO_45001", "ISO_27001", "ISO_50001"]).notNull(),
  description: text("description"),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
  status: mysqlEnum("status", ["planning", "active", "completed", "archived"]).default("planning").notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
}));

/**
 * Individual Audits
 */
export const audits = mysqlTable("audits", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  auditProgramId: int("auditProgramId"),
  title: varchar("title", { length: 255 }).notNull(),
  auditType: mysqlEnum("auditType", ["internal", "external", "surveillance", "certification"]).notNull(),
  isoStandard: mysqlEnum("isoStandard", ["ISO_9001", "ISO_14001", "ISO_45001", "ISO_27001", "ISO_50001"]).notNull(),
  scope: text("scope"),
  scheduledDate: timestamp("scheduledDate"),
  completedDate: timestamp("completedDate"),
  status: mysqlEnum("status", ["scheduled", "in_progress", "completed", "cancelled"]).default("scheduled").notNull(),
  leadAuditorId: int("leadAuditorId"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
  programIdx: index("program_idx").on(table.auditProgramId),
}));

/**
 * Audit Team Members
 */
export const auditTeamMembers = mysqlTable("audit_team_members", {
  id: int("id").autoincrement().primaryKey(),
  auditId: int("auditId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["lead_auditor", "auditor", "technical_expert", "observer"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  auditIdx: index("audit_idx").on(table.auditId),
}));

/**
 * Audit Checklists
 */
export const auditChecklists = mysqlTable("audit_checklists", {
  id: int("id").autoincrement().primaryKey(),
  auditId: int("auditId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  isoClause: varchar("isoClause", { length: 50 }),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  auditIdx: index("audit_idx").on(table.auditId),
}));

/**
 * Checklist Items
 */
export const checklistItems = mysqlTable("checklist_items", {
  id: int("id").autoincrement().primaryKey(),
  checklistId: int("checklistId").notNull(),
  question: text("question").notNull(),
  isoReference: varchar("isoReference", { length: 100 }),
  orderIndex: int("orderIndex").notNull(),
  response: mysqlEnum("response", ["conforming", "non_conforming", "observation", "not_applicable", "pending"]),
  notes: text("notes"),
  assessedBy: int("assessedBy"),
  assessedAt: timestamp("assessedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  checklistIdx: index("checklist_idx").on(table.checklistId),
}));

/**
 * Audit Findings
 */
export const findings = mysqlTable("findings", {
  id: int("id").autoincrement().primaryKey(),
  auditId: int("auditId").notNull(),
  checklistItemId: int("checklistItemId"),
  findingType: mysqlEnum("findingType", ["positive", "observation", "opportunity_for_improvement", "nonconformity"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  isoClause: varchar("isoClause", { length: 100 }),
  identifiedBy: int("identifiedBy").notNull(),
  identifiedAt: timestamp("identifiedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  auditIdx: index("audit_idx").on(table.auditId),
}));

/**
 * Nonconformities
 */
export const nonconformities = mysqlTable("nonconformities", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  findingId: int("findingId"),
  auditId: int("auditId"),
  severity: mysqlEnum("severity", ["minor", "major", "critical"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  isoClause: varchar("isoClause", { length: 100 }),
  rootCause: text("rootCause"),
  status: mysqlEnum("status", ["open", "in_progress", "resolved", "verified", "closed"]).default("open").notNull(),
  identifiedBy: int("identifiedBy").notNull(),
  assignedTo: int("assignedTo"),
  dueDate: timestamp("dueDate"),
  closedAt: timestamp("closedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
  statusIdx: index("status_idx").on(table.status),
}));

/**
 * Corrective Actions
 */
export const correctiveActions = mysqlTable("corrective_actions", {
  id: int("id").autoincrement().primaryKey(),
  nonconformityId: int("nonconformityId").notNull(),
  actionDescription: text("actionDescription").notNull(),
  responsiblePerson: int("responsiblePerson").notNull(),
  dueDate: timestamp("dueDate").notNull(),
  completedDate: timestamp("completedDate"),
  status: mysqlEnum("status", ["planned", "in_progress", "completed", "verified", "ineffective"]).default("planned").notNull(),
  verificationNotes: text("verificationNotes"),
  verifiedBy: int("verifiedBy"),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  ncIdx: index("nc_idx").on(table.nonconformityId),
}));

/**
 * ISO Document Templates
 */
export const documentTemplates = mysqlTable("document_templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  documentType: mysqlEnum("documentType", ["policy", "manual", "procedure", "work_instruction", "form", "record"]).notNull(),
  isoStandard: mysqlEnum("isoStandard", ["ISO_9001", "ISO_14001", "ISO_45001", "ISO_27001", "ISO_50001", "generic"]).notNull(),
  industry: varchar("industry", { length: 255 }),
  templateContent: text("templateContent").notNull(),
  promptGuidance: text("promptGuidance"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Generated ISO Documents
 */
export const isoDocuments = mysqlTable("iso_documents", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  documentType: mysqlEnum("documentType", ["policy", "manual", "procedure", "work_instruction", "form", "record"]).notNull(),
  isoStandard: mysqlEnum("isoStandard", ["ISO_9001", "ISO_14001", "ISO_45001", "ISO_27001", "ISO_50001"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  documentNumber: varchar("documentNumber", { length: 100 }),
  version: varchar("version", { length: 20 }).default("1.0").notNull(),
  content: text("content").notNull(),
  status: mysqlEnum("status", ["draft", "under_review", "approved", "published", "archived"]).default("draft").notNull(),
  fileUrl: text("fileUrl"),
  createdBy: int("createdBy").notNull(),
  approvedBy: int("approvedBy"),
  approvedAt: timestamp("approvedAt"),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
  statusIdx: index("status_idx").on(table.status),
}));

/**
 * Document Version History
 */
export const documentVersions = mysqlTable("document_versions", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId").notNull(),
  version: varchar("version", { length: 20 }).notNull(),
  content: text("content").notNull(),
  changeDescription: text("changeDescription"),
  fileUrl: text("fileUrl"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  docIdx: index("doc_idx").on(table.documentId),
}));

/**
 * Document Approval Workflows
 */
export const documentApprovals = mysqlTable("document_approvals", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId").notNull(),
  version: varchar("version", { length: 20 }).notNull(),
  reviewerId: int("reviewerId").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "changes_requested"]).default("pending").notNull(),
  comments: text("comments"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  docIdx: index("doc_idx").on(table.documentId),
}));

/**
 * Organizational Context (for documentation consultancy)
 */
export const organizationalContexts = mysqlTable("organizational_contexts", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull().unique(),
  industrySector: varchar("industrySector", { length: 255 }),
  businessActivities: text("businessActivities"),
  organizationSize: mysqlEnum("organizationSize", ["micro", "small", "medium", "large", "enterprise"]),
  numberOfEmployees: int("numberOfEmployees"),
  locations: json("locations").$type<string[]>(),
  scope: text("scope"),
  interestedParties: json("interestedParties").$type<Array<{name: string, requirements: string}>>(),
  risks: json("risks").$type<Array<{description: string, impact: string, mitigation: string}>>(),
  opportunities: json("opportunities").$type<Array<{description: string, benefit: string}>>(),
  complianceObligations: json("complianceObligations").$type<Array<{regulation: string, requirement: string}>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * GHG Emission Sources
 */
export const emissionSources = mysqlTable("emission_sources", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  scope: mysqlEnum("scope", ["scope_1", "scope_2", "scope_3"]).notNull(),
  category: varchar("category", { length: 255 }).notNull(),
  subcategory: varchar("subcategory", { length: 255 }),
  description: text("description"),
  unit: varchar("unit", { length: 50 }).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
  scopeIdx: index("scope_idx").on(table.scope),
}));

/**
 * Emission Factors Reference
 */
export const emissionFactors = mysqlTable("emission_factors", {
  id: int("id").autoincrement().primaryKey(),
  category: varchar("category", { length: 255 }).notNull(),
  subcategory: varchar("subcategory", { length: 255 }),
  description: text("description").notNull(),
  unit: varchar("unit", { length: 50 }).notNull(),
  co2Factor: decimal("co2Factor", { precision: 15, scale: 6 }).notNull(),
  ch4Factor: decimal("ch4Factor", { precision: 15, scale: 6 }).default("0"),
  n2oFactor: decimal("n2oFactor", { precision: 15, scale: 6 }).default("0"),
  co2eqFactor: decimal("co2eqFactor", { precision: 15, scale: 6 }).notNull(),
  source: varchar("source", { length: 255 }),
  region: varchar("region", { length: 100 }),
  year: int("year"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  categoryIdx: index("category_idx").on(table.category),
}));

/**
 * Emission Data Entries
 */
export const emissionData = mysqlTable("emission_data", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  emissionSourceId: int("emissionSourceId").notNull(),
  reportingPeriod: varchar("reportingPeriod", { length: 100 }).notNull(),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  activityData: decimal("activityData", { precision: 15, scale: 4 }).notNull(),
  unit: varchar("unit", { length: 50 }).notNull(),
  emissionFactorId: int("emissionFactorId"),
  customEmissionFactor: decimal("customEmissionFactor", { precision: 15, scale: 6 }),
  calculatedCO2e: decimal("calculatedCO2e", { precision: 15, scale: 4 }),
  dataQuality: mysqlEnum("dataQuality", ["measured", "calculated", "estimated", "proxy"]).notNull(),
  dataSource: text("dataSource"),
  notes: text("notes"),
  verificationStatus: mysqlEnum("verificationStatus", ["unverified", "under_review", "verified", "rejected"]).default("unverified").notNull(),
  enteredBy: int("enteredBy").notNull(),
  verifiedBy: int("verifiedBy"),
  verifiedAt: timestamp("verifiedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
  periodIdx: index("period_idx").on(table.reportingPeriod),
}));

/**
 * GHG Inventory Reports
 */
export const ghgInventoryReports = mysqlTable("ghg_inventory_reports", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  reportingPeriod: varchar("reportingPeriod", { length: 100 }).notNull(),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  organizationalBoundary: text("organizationalBoundary"),
  operationalBoundary: text("operationalBoundary"),
  totalScope1: decimal("totalScope1", { precision: 15, scale: 4 }),
  totalScope2: decimal("totalScope2", { precision: 15, scale: 4 }),
  totalScope3: decimal("totalScope3", { precision: 15, scale: 4 }),
  totalEmissions: decimal("totalEmissions", { precision: 15, scale: 4 }),
  status: mysqlEnum("status", ["draft", "under_review", "verified", "published"]).default("draft").notNull(),
  reportFileUrl: text("reportFileUrl"),
  createdBy: int("createdBy").notNull(),
  verifiedBy: int("verifiedBy"),
  verifiedAt: timestamp("verifiedAt"),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
}));

/**
 * Evidence Repository
 */
export const evidenceFiles = mysqlTable("evidence_files", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 500 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 100 }),
  tags: json("tags").$type<string[]>(),
  description: text("description"),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
}));

/**
 * Evidence Linkages
 */
export const evidenceLinkages = mysqlTable("evidence_linkages", {
  id: int("id").autoincrement().primaryKey(),
  evidenceFileId: int("evidenceFileId").notNull(),
  linkedEntityType: mysqlEnum("linkedEntityType", ["finding", "nonconformity", "corrective_action", "audit", "emission_data"]).notNull(),
  linkedEntityId: int("linkedEntityId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  evidenceIdx: index("evidence_idx").on(table.evidenceFileId),
  entityIdx: index("entity_idx").on(table.linkedEntityType, table.linkedEntityId),
}));

/**
 * Notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  organizationId: int("organizationId").notNull(),
  type: mysqlEnum("type", ["audit_assignment", "document_review", "corrective_action_due", "emission_data_reminder", "approval_request", "system"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  relatedEntityType: varchar("relatedEntityType", { length: 100 }),
  relatedEntityId: int("relatedEntityId"),
  isRead: boolean("isRead").default(false).notNull(),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdx: index("user_idx").on(table.userId),
  readIdx: index("read_idx").on(table.isRead),
}));

/**
 * Audit Trail
 */
export const auditTrail = mysqlTable("audit_trail", {
  id: int("id").autoincrement().primaryKey(),
  organizationId: int("organizationId").notNull(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(),
  entityId: int("entityId").notNull(),
  changes: json("changes").$type<Record<string, any>>(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  orgIdx: index("org_idx").on(table.organizationId),
  entityIdx: index("entity_idx").on(table.entityType, table.entityId),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Organization = typeof organizations.$inferSelect;
export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type AuditProgram = typeof auditPrograms.$inferSelect;
export type Audit = typeof audits.$inferSelect;
export type Finding = typeof findings.$inferSelect;
export type Nonconformity = typeof nonconformities.$inferSelect;
export type CorrectiveAction = typeof correctiveActions.$inferSelect;
export type ISODocument = typeof isoDocuments.$inferSelect;
export type EmissionSource = typeof emissionSources.$inferSelect;
export type EmissionData = typeof emissionData.$inferSelect;
export type GHGInventoryReport = typeof ghgInventoryReports.$inferSelect;
export type EvidenceFile = typeof evidenceFiles.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
