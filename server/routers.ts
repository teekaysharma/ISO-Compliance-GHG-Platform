import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { requireOrgAccess, requireOrgRole } from "./rbac";
import { invokeLLM } from "./_core/llm";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";

// ============ ORGANIZATION ROUTER ============

const organizationRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserOrganizations(ctx.user.id);
  }),

  create: protectedProcedure
    .input(z.object({
      name: z.string(),
      industry: z.string().optional(),
      size: z.enum(["small", "medium", "large", "enterprise"]).optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const orgId = await db.createOrganization(input);
      await db.addOrganizationMember({
        organizationId: orgId,
        userId: ctx.user.id,
        role: "admin",
      });
      return { organizationId: orgId };
    }),

  getById: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);
      return await db.getOrganizationById(input.organizationId);
    }),

  members: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);
      return await db.getOrganizationMembers(input.organizationId);
    }),

  addMember: protectedProcedure
    .input(z.object({
      organizationId: z.number(),
      userId: z.number(),
      role: z.enum(["admin", "auditor", "consultant", "client_user"]),
    }))
    .mutation(async ({ ctx, input }) => {
      await requireOrgRole(ctx.user.id, input.organizationId, "admin");
      await db.addOrganizationMember(input);
      return { success: true };
    }),
});

// ============ AUDIT ROUTER ============

const auditRouter = router({
  programs: router({
    list: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.organizationId);
        return await db.getAuditProgramsByOrg(input.organizationId);
      }),

    create: protectedProcedure
      .input(z.object({
        organizationId: z.number(),
        name: z.string(),
        isoStandard: z.enum(["ISO_9001", "ISO_14001", "ISO_45001", "ISO_27001", "ISO_50001"]),
        description: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgRole(ctx.user.id, input.organizationId, "auditor");
        const programId = await db.createAuditProgram({
          ...input,
          createdBy: ctx.user.id,
        });
        return { programId };
      }),
  }),

  list: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);
      return await db.getAuditsByOrg(input.organizationId);
    }),

  create: protectedProcedure
    .input(z.object({
      organizationId: z.number(),
      auditProgramId: z.number().optional(),
      title: z.string(),
      auditType: z.enum(["internal", "external", "surveillance", "certification"]),
      isoStandard: z.enum(["ISO_9001", "ISO_14001", "ISO_45001", "ISO_27001", "ISO_50001"]),
      scope: z.string().optional(),
      scheduledDate: z.date().optional(),
      leadAuditorId: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await requireOrgRole(ctx.user.id, input.organizationId, "auditor");
      const auditId = await db.createAudit({
        ...input,
        createdBy: ctx.user.id,
      });
      return { auditId };
    }),

  getById: protectedProcedure
    .input(z.object({ auditId: z.number() }))
    .query(async ({ ctx, input }) => {
      const audit = await db.getAuditById(input.auditId);
      if (!audit) throw new TRPCError({ code: "NOT_FOUND" });
      await requireOrgAccess(ctx.user.id, audit.organizationId);
      return audit;
    }),

  updateStatus: protectedProcedure
    .input(z.object({
      auditId: z.number(),
      status: z.enum(["scheduled", "in_progress", "completed", "cancelled"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const audit = await db.getAuditById(input.auditId);
      if (!audit) throw new TRPCError({ code: "NOT_FOUND" });
      await requireOrgRole(ctx.user.id, audit.organizationId, "auditor");
      await db.updateAudit(input.auditId, { status: input.status });
      return { success: true };
    }),

  checklists: router({
    list: protectedProcedure
      .input(z.object({ auditId: z.number() }))
      .query(async ({ ctx, input }) => {
        const audit = await db.getAuditById(input.auditId);
        if (!audit) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgAccess(ctx.user.id, audit.organizationId);
        return await db.getChecklistsByAudit(input.auditId);
      }),

    create: protectedProcedure
      .input(z.object({
        auditId: z.number(),
        name: z.string(),
        isoClause: z.string().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const audit = await db.getAuditById(input.auditId);
        if (!audit) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgRole(ctx.user.id, audit.organizationId, "auditor");
        const checklistId = await db.createChecklist(input);
        return { checklistId };
      }),

    items: router({
      list: protectedProcedure
        .input(z.object({ checklistId: z.number() }))
        .query(async ({ ctx, input }) => {
          return await db.getChecklistItems(input.checklistId);
        }),

      create: protectedProcedure
        .input(z.object({
          checklistId: z.number(),
          question: z.string(),
          isoReference: z.string().optional(),
          orderIndex: z.number(),
        }))
        .mutation(async ({ ctx, input }) => {
          const itemId = await db.createChecklistItem(input);
          return { itemId };
        }),

      updateResponse: protectedProcedure
        .input(z.object({
          itemId: z.number(),
          response: z.enum(["conforming", "non_conforming", "observation", "not_applicable", "pending"]),
          notes: z.string().optional(),
        }))
        .mutation(async ({ ctx, input }) => {
          await db.updateChecklistItem(input.itemId, {
            response: input.response,
            notes: input.notes,
            assessedBy: ctx.user.id,
            assessedAt: new Date(),
          });
          return { success: true };
        }),
    }),
  }),

  findings: router({
    list: protectedProcedure
      .input(z.object({ auditId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getFindingsByAudit(input.auditId);
      }),

    create: protectedProcedure
      .input(z.object({
        auditId: z.number(),
        checklistItemId: z.number().optional(),
        findingType: z.enum(["positive", "observation", "opportunity_for_improvement", "nonconformity"]),
        title: z.string(),
        description: z.string(),
        isoClause: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const audit = await db.getAuditById(input.auditId);
        if (!audit) throw new TRPCError({ code: "NOT_FOUND" });
        await requireOrgRole(ctx.user.id, audit.organizationId, "auditor");
        const findingId = await db.createFinding({
          ...input,
          identifiedBy: ctx.user.id,
        });
        return { findingId };
      }),
  }),
});

// ============ NONCONFORMITY ROUTER ============

const nonconformityRouter = router({
  list: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);
      return await db.getNonconformitiesByOrg(input.organizationId);
    }),

  create: protectedProcedure
    .input(z.object({
      organizationId: z.number(),
      findingId: z.number().optional(),
      auditId: z.number().optional(),
      severity: z.enum(["minor", "major", "critical"]),
      title: z.string(),
      description: z.string(),
      isoClause: z.string().optional(),
      rootCause: z.string().optional(),
      assignedTo: z.number().optional(),
      dueDate: z.date().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await requireOrgRole(ctx.user.id, input.organizationId, "auditor");
      const ncId = await db.createNonconformity({
        ...input,
        identifiedBy: ctx.user.id,
      });
      return { nonconformityId: ncId };
    }),

  updateStatus: protectedProcedure
    .input(z.object({
      nonconformityId: z.number(),
      status: z.enum(["open", "in_progress", "resolved", "verified", "closed"]),
    }))
    .mutation(async ({ ctx, input }) => {
      await db.updateNonconformity(input.nonconformityId, {
        status: input.status,
        ...(input.status === "closed" && { closedAt: new Date() }),
      });
      return { success: true };
    }),

  correctiveActions: router({
    list: protectedProcedure
      .input(z.object({ nonconformityId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getCorrectiveActionsByNC(input.nonconformityId);
      }),

    create: protectedProcedure
      .input(z.object({
        nonconformityId: z.number(),
        actionDescription: z.string(),
        responsiblePerson: z.number(),
        dueDate: z.date(),
      }))
      .mutation(async ({ ctx, input }) => {
        const caId = await db.createCorrectiveAction(input);
        return { correctiveActionId: caId };
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        correctiveActionId: z.number(),
        status: z.enum(["planned", "in_progress", "completed", "verified", "ineffective"]),
        verificationNotes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateCorrectiveAction(input.correctiveActionId, {
          status: input.status,
          verificationNotes: input.verificationNotes,
          ...(input.status === "completed" && { completedDate: new Date() }),
          ...(input.status === "verified" && { verifiedBy: ctx.user.id, verifiedAt: new Date() }),
        });
        return { success: true };
      }),
  }),
});

// ============ DOCUMENT ROUTER ============

const documentRouter = router({
  list: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);
      return await db.getISODocumentsByOrg(input.organizationId);
    }),

  getById: protectedProcedure
    .input(z.object({ documentId: z.number() }))
    .query(async ({ ctx, input }) => {
      const doc = await db.getISODocumentById(input.documentId);
      if (!doc) throw new TRPCError({ code: "NOT_FOUND" });
      await requireOrgAccess(ctx.user.id, doc.organizationId);
      return doc;
    }),

  organizationalContext: router({
    get: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.organizationId);
        return await db.getOrganizationalContext(input.organizationId);
      }),

    save: protectedProcedure
      .input(z.object({
        organizationId: z.number(),
        industrySector: z.string().optional(),
        businessActivities: z.string().optional(),
        organizationSize: z.enum(["micro", "small", "medium", "large", "enterprise"]).optional(),
        numberOfEmployees: z.number().optional(),
        locations: z.array(z.string()).optional(),
        scope: z.string().optional(),
        interestedParties: z.array(z.object({
          name: z.string(),
          requirements: z.string(),
        })).optional(),
        risks: z.array(z.object({
          description: z.string(),
          impact: z.string(),
          mitigation: z.string(),
        })).optional(),
        opportunities: z.array(z.object({
          description: z.string(),
          benefit: z.string(),
        })).optional(),
        complianceObligations: z.array(z.object({
          regulation: z.string(),
          requirement: z.string(),
        })).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgRole(ctx.user.id, input.organizationId, "consultant");
        await db.upsertOrganizationalContext(input);
        return { success: true };
      }),
  }),

  generate: protectedProcedure
    .input(z.object({
      organizationId: z.number(),
      documentType: z.enum(["policy", "manual", "procedure", "work_instruction", "form", "record"]),
      isoStandard: z.enum(["ISO_9001", "ISO_14001", "ISO_45001", "ISO_27001", "ISO_50001"]),
      title: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      await requireOrgRole(ctx.user.id, input.organizationId, "consultant");
      
      const orgContext = await db.getOrganizationalContext(input.organizationId);
      const org = await db.getOrganizationById(input.organizationId);
      
      const contextPrompt = orgContext ? `
Organization Context:
- Industry: ${orgContext.industrySector || "Not specified"}
- Size: ${orgContext.organizationSize || "Not specified"}
- Employees: ${orgContext.numberOfEmployees || "Not specified"}
- Business Activities: ${orgContext.businessActivities || "Not specified"}
- Scope: ${orgContext.scope || "Not specified"}
- Compliance Obligations: ${JSON.stringify(orgContext.complianceObligations || [])}
- Risks: ${JSON.stringify(orgContext.risks || [])}
` : "No organizational context available.";

      const systemPrompt = `You are an expert ISO management systems consultant with deep knowledge of ${input.isoStandard} requirements. 
Generate a professional ${input.documentType} document titled "${input.title}" for ${org?.name || "the organization"}.

${contextPrompt}

The document must:
1. Align with ${input.isoStandard} requirements and best practices
2. Be tailored to the organization's industry and context
3. Include all mandatory elements for this document type
4. Use professional language and proper structure
5. Be ready for implementation

Format the output in markdown with clear sections and subsections.`;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Generate the ${input.documentType} document.` },
        ],
      });

      const messageContent = response.choices[0]?.message?.content;
      const content = typeof messageContent === 'string' ? messageContent : '';

      const docId = await db.createISODocument({
        organizationId: input.organizationId,
        documentType: input.documentType,
        isoStandard: input.isoStandard,
        title: input.title,
        content,
        createdBy: ctx.user.id,
      });

      return { documentId: docId, content };
    }),

  update: protectedProcedure
    .input(z.object({
      documentId: z.number(),
      content: z.string(),
      changeDescription: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const doc = await db.getISODocumentById(input.documentId);
      if (!doc) throw new TRPCError({ code: "NOT_FOUND" });
      await requireOrgRole(ctx.user.id, doc.organizationId, "consultant");

      await db.createDocumentVersion({
        documentId: input.documentId,
        version: doc.version,
        content: doc.content,
        changeDescription: input.changeDescription,
        createdBy: ctx.user.id,
      });

      const newVersion = incrementVersion(doc.version);
      await db.updateISODocument(input.documentId, {
        content: input.content,
        version: newVersion,
      });

      return { success: true, version: newVersion };
    }),

  versions: protectedProcedure
    .input(z.object({ documentId: z.number() }))
    .query(async ({ ctx, input }) => {
      return await db.getDocumentVersions(input.documentId);
    }),
});

// ============ GHG EMISSIONS ROUTER ============

const emissionsRouter = router({
  sources: router({
    list: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.organizationId);
        return await db.getEmissionSourcesByOrg(input.organizationId);
      }),

    create: protectedProcedure
      .input(z.object({
        organizationId: z.number(),
        scope: z.enum(["scope_1", "scope_2", "scope_3"]),
        category: z.string(),
        subcategory: z.string().optional(),
        description: z.string().optional(),
        unit: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgRole(ctx.user.id, input.organizationId, "client_user");
        const sourceId = await db.createEmissionSource(input);
        return { sourceId };
      }),
  }),

  factors: router({
    list: protectedProcedure.query(async () => {
      return await db.getEmissionFactors();
    }),
  }),

  data: router({
    list: protectedProcedure
      .input(z.object({
        organizationId: z.number(),
        reportingPeriod: z.string().optional(),
      }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.organizationId);
        return await db.getEmissionDataByOrg(input.organizationId, input.reportingPeriod);
      }),

    create: protectedProcedure
      .input(z.object({
        organizationId: z.number(),
        emissionSourceId: z.number(),
        reportingPeriod: z.string(),
        startDate: z.date(),
        endDate: z.date(),
        activityData: z.number(),
        unit: z.string(),
        emissionFactorId: z.number().optional(),
        customEmissionFactor: z.number().optional(),
        dataQuality: z.enum(["measured", "calculated", "estimated", "proxy"]),
        dataSource: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgRole(ctx.user.id, input.organizationId, "client_user");
        
        let calculatedCO2e: number | undefined;
        if (input.emissionFactorId) {
          const factors = await db.getEmissionFactors();
          const factor = factors.find(f => f.id === input.emissionFactorId);
          if (factor) {
            calculatedCO2e = input.activityData * parseFloat(factor.co2eqFactor);
          }
        } else if (input.customEmissionFactor) {
          calculatedCO2e = input.activityData * input.customEmissionFactor;
        }

        const dataId = await db.createEmissionData({
          organizationId: input.organizationId,
          emissionSourceId: input.emissionSourceId,
          reportingPeriod: input.reportingPeriod,
          startDate: input.startDate,
          endDate: input.endDate,
          activityData: input.activityData.toString(),
          unit: input.unit,
          emissionFactorId: input.emissionFactorId,
          customEmissionFactor: input.customEmissionFactor?.toString(),
          calculatedCO2e: calculatedCO2e?.toString(),
          dataQuality: input.dataQuality,
          dataSource: input.dataSource,
          notes: input.notes,
          enteredBy: ctx.user.id,
        });

        return { dataId, calculatedCO2e };
      }),
  }),

  reports: router({
    list: protectedProcedure
      .input(z.object({ organizationId: z.number() }))
      .query(async ({ ctx, input }) => {
        await requireOrgAccess(ctx.user.id, input.organizationId);
        return await db.getGHGInventoryReportsByOrg(input.organizationId);
      }),

    generate: protectedProcedure
      .input(z.object({
        organizationId: z.number(),
        reportingPeriod: z.string(),
        startDate: z.date(),
        endDate: z.date(),
        organizationalBoundary: z.string(),
        operationalBoundary: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        await requireOrgRole(ctx.user.id, input.organizationId, "consultant");
        
        const emissionData = await db.getEmissionDataByOrg(input.organizationId, input.reportingPeriod);
        const sources = await db.getEmissionSourcesByOrg(input.organizationId);
        
        let totalScope1 = 0, totalScope2 = 0, totalScope3 = 0;
        
        for (const data of emissionData) {
          const source = sources.find(s => s.id === data.emissionSourceId);
          const co2e = parseFloat(data.calculatedCO2e || "0");
          
          if (source?.scope === "scope_1") totalScope1 += co2e;
          else if (source?.scope === "scope_2") totalScope2 += co2e;
          else if (source?.scope === "scope_3") totalScope3 += co2e;
        }
        
        const totalEmissions = totalScope1 + totalScope2 + totalScope3;

        const reportId = await db.createGHGInventoryReport({
          ...input,
          totalScope1: totalScope1.toString(),
          totalScope2: totalScope2.toString(),
          totalScope3: totalScope3.toString(),
          totalEmissions: totalEmissions.toString(),
          createdBy: ctx.user.id,
        });

        return {
          reportId,
          totals: {
            scope1: totalScope1,
            scope2: totalScope2,
            scope3: totalScope3,
            total: totalEmissions,
          },
        };
      }),
  }),
});

// ============ EVIDENCE ROUTER ============

const evidenceRouter = router({
  list: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);
      return await db.getEvidenceFilesByOrg(input.organizationId);
    }),

  upload: protectedProcedure
    .input(z.object({
      organizationId: z.number(),
      fileName: z.string(),
      fileData: z.string(),
      mimeType: z.string(),
      tags: z.array(z.string()).optional(),
      description: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);
      
      const fileBuffer = Buffer.from(input.fileData, "base64");
      const fileKey = `evidence/${input.organizationId}/${nanoid()}-${input.fileName}`;
      const { url } = await storagePut(fileKey, fileBuffer, input.mimeType);

      const evidenceId = await db.createEvidenceFile({
        organizationId: input.organizationId,
        fileName: input.fileName,
        fileKey,
        fileUrl: url,
        fileSize: fileBuffer.length,
        mimeType: input.mimeType,
        tags: input.tags,
        description: input.description,
        uploadedBy: ctx.user.id,
      });

      return { evidenceId, fileUrl: url };
    }),

  link: protectedProcedure
    .input(z.object({
      evidenceFileId: z.number(),
      linkedEntityType: z.enum(["finding", "nonconformity", "corrective_action", "audit", "emission_data"]),
      linkedEntityId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      await db.linkEvidence(input);
      return { success: true };
    }),

  getLinked: protectedProcedure
    .input(z.object({
      entityType: z.string(),
      entityId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      return await db.getEvidenceLinkages(input.entityType, input.entityId);
    }),
});

// ============ NOTIFICATION ROUTER ============

const notificationRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserNotifications(ctx.user.id);
  }),

  unreadCount: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUnreadNotificationCount(ctx.user.id);
  }),

  markRead: protectedProcedure
    .input(z.object({ notificationId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.markNotificationRead(input.notificationId);
      return { success: true };
    }),
});

// ============ DASHBOARD ROUTER ============

const dashboardRouter = router({
  summary: protectedProcedure
    .input(z.object({ organizationId: z.number() }))
    .query(async ({ ctx, input }) => {
      await requireOrgAccess(ctx.user.id, input.organizationId);

      const [audits, nonconformities, documents, emissionData] = await Promise.all([
        db.getAuditsByOrg(input.organizationId),
        db.getNonconformitiesByOrg(input.organizationId),
        db.getISODocumentsByOrg(input.organizationId),
        db.getEmissionDataByOrg(input.organizationId),
      ]);

      return {
        audits: {
          total: audits.length,
          scheduled: audits.filter(a => a.status === "scheduled").length,
          inProgress: audits.filter(a => a.status === "in_progress").length,
          completed: audits.filter(a => a.status === "completed").length,
        },
        nonconformities: {
          total: nonconformities.length,
          open: nonconformities.filter(nc => nc.status === "open").length,
          inProgress: nonconformities.filter(nc => nc.status === "in_progress").length,
          critical: nonconformities.filter(nc => nc.severity === "critical").length,
        },
        documents: {
          total: documents.length,
          draft: documents.filter(d => d.status === "draft").length,
          underReview: documents.filter(d => d.status === "under_review").length,
          published: documents.filter(d => d.status === "published").length,
        },
        emissions: {
          totalEntries: emissionData.length,
          unverified: emissionData.filter(e => e.verificationStatus === "unverified").length,
        },
      };
    }),
});

// ============ MAIN ROUTER ============

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  organization: organizationRouter,
  audit: auditRouter,
  nonconformity: nonconformityRouter,
  document: documentRouter,
  emissions: emissionsRouter,
  evidence: evidenceRouter,
  notification: notificationRouter,
  dashboard: dashboardRouter,
});

export type AppRouter = typeof appRouter;

// ============ HELPER FUNCTIONS ============

function incrementVersion(version: string): string {
  const parts = version.split(".");
  const minor = parseInt(parts[1] || "0");
  return `${parts[0]}.${minor + 1}`;
}
