import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(role: "admin" | "user" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Organization Management", () => {
  it("should create a new organization", async () => {
    const ctx = createTestContext("admin");
    const caller = appRouter.createCaller(ctx);

    const result = await caller.organization.create({
      name: "Test Organization",
      industry: "Manufacturing",
      size: "medium",
      description: "Test description",
    });

    expect(result.organizationId).toBeGreaterThan(0);
    expect(result.membershipId).toBeGreaterThan(0);
  });

  it("should list organizations for user", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    await caller.organization.create({
      name: "Test Org for List",
      industry: "Tech",
      size: "small",
    });

    const organizations = await caller.organization.list();
    expect(organizations.length).toBeGreaterThan(0);
  });
});

describe("Audit Management", () => {
  it("should create audit", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Audit Test Org",
      industry: "Manufacturing",
      size: "medium",
    });

    const auditId = await caller.audit.create({
      organizationId,
      title: "Internal Audit Q1",
      isoStandard: "ISO_9001",
      auditType: "internal",
      scope: "Quality management processes",
      scheduledStartDate: new Date("2024-03-01"),
      scheduledEndDate: new Date("2024-03-05"),
    });

    expect(auditId).toBeGreaterThan(0);
  });

  it("should list audits", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Audit List Test Org",
      industry: "Healthcare",
      size: "enterprise",
    });

    await caller.audit.create({
      organizationId,
      title: "Safety Audit",
      isoStandard: "ISO_45001",
      auditType: "internal",
      scope: "Workplace safety",
      scheduledStartDate: new Date("2024-04-01"),
      scheduledEndDate: new Date("2024-04-03"),
    });

    const audits = await caller.audit.list({ organizationId });
    expect(audits.length).toBeGreaterThan(0);
  });
});

describe("Document Management", () => {
  it("should save organizational context", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Context Test Org",
      industry: "Manufacturing",
      size: "medium",
    });

    const contextId = await caller.document.organizationalContext.save({
      organizationId,
      industrySector: "Automotive Manufacturing",
      businessActivities: "Design and production of automotive components",
      scope: "Quality management system for manufacturing operations",
    });

    expect(contextId).toBeGreaterThan(0);
  });

  it("should generate ISO document with AI", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Doc Generation Test Org",
      industry: "Healthcare",
      size: "large",
    });

    await caller.document.organizationalContext.save({
      organizationId,
      industrySector: "Healthcare Services",
      businessActivities: "Patient care and medical services",
      scope: "Quality management system for healthcare delivery",
    });

    const docId = await caller.document.generate({
      organizationId,
      isoStandard: "ISO_9001",
      documentType: "policy",
      title: "Quality Policy",
    });

    expect(docId).toBeGreaterThan(0);
  });

  it("should list documents", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Doc List Test Org",
      industry: "Manufacturing",
      size: "medium",
    });

    await caller.document.organizationalContext.save({
      organizationId,
      industrySector: "Electronics Manufacturing",
      businessActivities: "Production of electronic devices",
      scope: "QMS for electronics production",
    });

    await caller.document.generate({
      organizationId,
      isoStandard: "ISO_9001",
      documentType: "manual",
      title: "Quality Manual",
    });

    const documents = await caller.document.list({ organizationId });
    expect(documents.length).toBeGreaterThan(0);
  });
});

describe("GHG Emissions Management", () => {
  it("should create emission source", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Emissions Test Org",
      industry: "Manufacturing",
      size: "large",
    });

    const sourceId = await caller.emissions.createEmissionSource({
      organizationId,
      scope: "scope_1",
      category: "Stationary Combustion",
      description: "Natural gas boilers",
      unit: "m3",
    });

    expect(sourceId).toBeGreaterThan(0);
  });

  it("should create emission data with calculation", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Emission Data Test Org",
      industry: "Manufacturing",
      size: "medium",
    });

    const sourceId = await caller.emissions.createEmissionSource({
      organizationId,
      scope: "scope_1",
      category: "Mobile Combustion",
      description: "Company vehicles",
      unit: "liters",
    });

    const result = await caller.emissions.createEmissionData({
      organizationId,
      emissionSourceId: sourceId,
      reportingPeriod: "2024-Q1",
      startDate: new Date("2024-01-01"),
      endDate: new Date("2024-03-31"),
      activityData: 1000,
      unit: "liters",
      dataQuality: "measured",
      dataSource: "Fuel receipts",
      customEmissionFactor: 2.31,
    });

    expect(result.dataId).toBeGreaterThan(0);
    expect(result.calculatedCO2e).toBeGreaterThan(0);
  });
});

describe("Dashboard Summary", () => {
  it("should return dashboard summary", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { organizationId } = await caller.organization.create({
      name: "Dashboard Test Org",
      industry: "Manufacturing",
      size: "large",
    });

    const summary = await caller.dashboard.summary({ organizationId });
    
    expect(summary).toBeDefined();
    expect(summary.audits).toBeDefined();
    expect(summary.nonconformities).toBeDefined();
    expect(summary.documents).toBeDefined();
    expect(summary.emissions).toBeDefined();
  });
});
