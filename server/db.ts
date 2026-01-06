import { eq, and, desc, inArray, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  organizations, 
  organizationMembers,
  auditPrograms,
  audits,
  auditChecklists,
  checklistItems,
  findings,
  nonconformities,
  correctiveActions,
  isoDocuments,
  documentVersions,
  documentApprovals,
  organizationalContexts,
  emissionSources,
  emissionFactors,
  emissionData,
  ghgInventoryReports,
  evidenceFiles,
  evidenceLinkages,
  notifications,
  auditTrail,
  auditTeamMembers,
  documentTemplates
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USER MANAGEMENT ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============ ORGANIZATION MANAGEMENT ============

export async function createOrganization(data: typeof organizations.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(organizations).values(data);
  return Number((result as any).insertId);
}

export async function getOrganizationById(orgId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(organizations).where(eq(organizations.id, orgId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserOrganizations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({
      organization: organizations,
      role: organizationMembers.role,
    })
    .from(organizationMembers)
    .innerJoin(organizations, eq(organizationMembers.organizationId, organizations.id))
    .where(eq(organizationMembers.userId, userId));
  
  return result;
}

export async function addOrganizationMember(data: typeof organizationMembers.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(organizationMembers).values(data);
}

export async function getOrganizationMembers(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({
      member: organizationMembers,
      user: users,
    })
    .from(organizationMembers)
    .innerJoin(users, eq(organizationMembers.userId, users.id))
    .where(eq(organizationMembers.organizationId, orgId));
  
  return result;
}

export async function getUserOrgRole(userId: number, orgId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db
    .select()
    .from(organizationMembers)
    .where(and(
      eq(organizationMembers.userId, userId),
      eq(organizationMembers.organizationId, orgId)
    ))
    .limit(1);
  
  return result.length > 0 ? result[0].role : null;
}

// ============ AUDIT MANAGEMENT ============

export async function createAuditProgram(data: typeof auditPrograms.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(auditPrograms).values(data);
  return Number((result as any).insertId);
}

export async function getAuditProgramsByOrg(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditPrograms).where(eq(auditPrograms.organizationId, orgId)).orderBy(desc(auditPrograms.createdAt));
}

export async function createAudit(data: typeof audits.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(audits).values(data);
  return Number((result as any).insertId);
}

export async function getAuditsByOrg(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(audits).where(eq(audits.organizationId, orgId)).orderBy(desc(audits.createdAt));
}

export async function getAuditById(auditId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(audits).where(eq(audits.id, auditId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateAudit(auditId: number, data: Partial<typeof audits.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(audits).set(data).where(eq(audits.id, auditId));
}

export async function createChecklist(data: typeof auditChecklists.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(auditChecklists).values(data);
  return Number((result as any).insertId);
}

export async function getChecklistsByAudit(auditId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(auditChecklists).where(eq(auditChecklists.auditId, auditId));
}

export async function createChecklistItem(data: typeof checklistItems.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(checklistItems).values(data);
  return Number((result as any).insertId);
}

export async function getChecklistItems(checklistId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(checklistItems).where(eq(checklistItems.checklistId, checklistId)).orderBy(checklistItems.orderIndex);
}

export async function updateChecklistItem(itemId: number, data: Partial<typeof checklistItems.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(checklistItems).set(data).where(eq(checklistItems.id, itemId));
}

export async function createFinding(data: typeof findings.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(findings).values(data);
  return Number((result as any).insertId);
}

export async function getFindingsByAudit(auditId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(findings).where(eq(findings.auditId, auditId)).orderBy(desc(findings.identifiedAt));
}

export async function createNonconformity(data: typeof nonconformities.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(nonconformities).values(data);
  return Number((result as any).insertId);
}

export async function getNonconformitiesByOrg(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(nonconformities).where(eq(nonconformities.organizationId, orgId)).orderBy(desc(nonconformities.createdAt));
}

export async function updateNonconformity(ncId: number, data: Partial<typeof nonconformities.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(nonconformities).set(data).where(eq(nonconformities.id, ncId));
}

export async function createCorrectiveAction(data: typeof correctiveActions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(correctiveActions).values(data);
  return Number((result as any).insertId);
}

export async function getCorrectiveActionsByNC(ncId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(correctiveActions).where(eq(correctiveActions.nonconformityId, ncId));
}

export async function updateCorrectiveAction(caId: number, data: Partial<typeof correctiveActions.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(correctiveActions).set(data).where(eq(correctiveActions.id, caId));
}

// ============ DOCUMENT MANAGEMENT ============

export async function createISODocument(data: typeof isoDocuments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(isoDocuments).values(data);
  return Number((result as any).insertId);
}

export async function getISODocumentsByOrg(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(isoDocuments).where(eq(isoDocuments.organizationId, orgId)).orderBy(desc(isoDocuments.createdAt));
}

export async function getISODocumentById(docId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(isoDocuments).where(eq(isoDocuments.id, docId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateISODocument(docId: number, data: Partial<typeof isoDocuments.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(isoDocuments).set(data).where(eq(isoDocuments.id, docId));
}

export async function createDocumentVersion(data: typeof documentVersions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(documentVersions).values(data);
  return Number((result as any).insertId);
}

export async function getDocumentVersions(docId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(documentVersions).where(eq(documentVersions.documentId, docId)).orderBy(desc(documentVersions.createdAt));
}

export async function getOrganizationalContext(orgId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(organizationalContexts).where(eq(organizationalContexts.organizationId, orgId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function upsertOrganizationalContext(data: typeof organizationalContexts.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(organizationalContexts).values(data).onDuplicateKeyUpdate({
    set: {
      industrySector: data.industrySector,
      businessActivities: data.businessActivities,
      organizationSize: data.organizationSize,
      numberOfEmployees: data.numberOfEmployees,
      locations: data.locations,
      scope: data.scope,
      interestedParties: data.interestedParties,
      risks: data.risks,
      opportunities: data.opportunities,
      complianceObligations: data.complianceObligations,
      updatedAt: new Date(),
    }
  });
}

export async function getDocumentTemplates() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(documentTemplates).where(eq(documentTemplates.isActive, true));
}

// ============ GHG EMISSIONS ============

export async function createEmissionSource(data: typeof emissionSources.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(emissionSources).values(data);
  return Number((result as any).insertId);
}

export async function getEmissionSourcesByOrg(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(emissionSources).where(and(eq(emissionSources.organizationId, orgId), eq(emissionSources.isActive, true)));
}

export async function getEmissionFactors() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(emissionFactors).where(eq(emissionFactors.isActive, true));
}

export async function createEmissionData(data: typeof emissionData.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(emissionData).values(data);
  return Number((result as any).insertId);
}

export async function getEmissionDataByOrg(orgId: number, reportingPeriod?: string) {
  const db = await getDb();
  if (!db) return [];
  
  if (reportingPeriod) {
    return await db.select().from(emissionData).where(and(
      eq(emissionData.organizationId, orgId),
      eq(emissionData.reportingPeriod, reportingPeriod)
    ));
  }
  
  return await db.select().from(emissionData).where(eq(emissionData.organizationId, orgId)).orderBy(desc(emissionData.createdAt));
}

export async function updateEmissionData(dataId: number, data: Partial<typeof emissionData.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(emissionData).set(data).where(eq(emissionData.id, dataId));
}

export async function createGHGInventoryReport(data: typeof ghgInventoryReports.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(ghgInventoryReports).values(data);
  return Number((result as any).insertId);
}

export async function getGHGInventoryReportsByOrg(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ghgInventoryReports).where(eq(ghgInventoryReports.organizationId, orgId)).orderBy(desc(ghgInventoryReports.createdAt));
}

export async function updateGHGInventoryReport(reportId: number, data: Partial<typeof ghgInventoryReports.$inferInsert>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(ghgInventoryReports).set(data).where(eq(ghgInventoryReports.id, reportId));
}

// ============ EVIDENCE REPOSITORY ============

export async function createEvidenceFile(data: typeof evidenceFiles.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(evidenceFiles).values(data);
  return Number((result as any).insertId);
}

export async function getEvidenceFilesByOrg(orgId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(evidenceFiles).where(eq(evidenceFiles.organizationId, orgId)).orderBy(desc(evidenceFiles.createdAt));
}

export async function linkEvidence(data: typeof evidenceLinkages.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(evidenceLinkages).values(data);
}

export async function getEvidenceLinkages(entityType: string, entityId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({
      linkage: evidenceLinkages,
      evidence: evidenceFiles,
    })
    .from(evidenceLinkages)
    .innerJoin(evidenceFiles, eq(evidenceLinkages.evidenceFileId, evidenceFiles.id))
    .where(and(
      eq(evidenceLinkages.linkedEntityType, entityType as any),
      eq(evidenceLinkages.linkedEntityId, entityId)
    ));
  
  return result;
}

// ============ NOTIFICATIONS ============

export async function createNotification(data: typeof notifications.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [result] = await db.insert(notifications).values(data);
  return Number((result as any).insertId);
}

export async function getUserNotifications(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(limit);
}

export async function markNotificationRead(notificationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notifications).set({ isRead: true, readAt: new Date() }).where(eq(notifications.id, notificationId));
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`count(*)` }).from(notifications).where(and(
    eq(notifications.userId, userId),
    eq(notifications.isRead, false)
  ));
  return result[0]?.count || 0;
}

// ============ AUDIT TRAIL ============

export async function logAuditTrail(data: typeof auditTrail.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.insert(auditTrail).values(data);
  } catch (error) {
    console.error("[AuditTrail] Failed to log:", error);
  }
}

export async function getAuditTrail(orgId: number, entityType?: string, entityId?: number) {
  const db = await getDb();
  if (!db) return [];
  
  let conditions = [eq(auditTrail.organizationId, orgId)];
  if (entityType) conditions.push(eq(auditTrail.entityType, entityType));
  if (entityId) conditions.push(eq(auditTrail.entityId, entityId));
  
  return await db.select().from(auditTrail).where(and(...conditions)).orderBy(desc(auditTrail.createdAt)).limit(100);
}
