import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Building2, FileText, Leaf, Shield } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const { data: organizations, isLoading: orgsLoading } = trpc.organization.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading || orgsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-5xl font-bold text-foreground mb-4">
                ISO Compliance & GHG Platform
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Comprehensive management system for ISO auditing, documentation consultancy, and greenhouse gas emissions tracking
              </p>
              <Button size="lg" asChild>
                <a href={getLoginUrl()}>Get Started</a>
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-8 mb-16">
              <Card>
                <CardHeader>
                  <Shield className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>ISO Audit Management</CardTitle>
                  <CardDescription>
                    Plan, execute, and track ISO audits across multiple standards including ISO 9001, 14001, and 45001
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Audit program planning</li>
                    <li>• Dynamic checklists</li>
                    <li>• Findings & nonconformities</li>
                    <li>• Corrective action tracking</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <FileText className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>Documentation Consultancy</CardTitle>
                  <CardDescription>
                    AI-powered generation of tailored ISO management system documents based on your organizational context
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Intelligent intake questionnaires</li>
                    <li>• Automated document generation</li>
                    <li>• Version control & approval workflows</li>
                    <li>• Industry-specific templates</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Leaf className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>GHG Emissions Tracking</CardTitle>
                  <CardDescription>
                    Calculate and report greenhouse gas emissions across Scope 1, 2, and 3 with ISO 14064 compliance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Scope 1, 2, 3 data collection</li>
                    <li>• Emission factor database</li>
                    <li>• Automated calculations</li>
                    <li>• Verification-ready reports</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="bg-card rounded-lg p-8 border">
              <h2 className="text-2xl font-bold mb-4">Enterprise-Grade Compliance Platform</h2>
              <div className="grid md:grid-cols-2 gap-6 text-muted-foreground">
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Multi-Tenant Architecture</h3>
                  <p>Secure organization isolation with role-based access control for admins, auditors, consultants, and users.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Complete Audit Trails</h3>
                  <p>Every action logged for compliance verification and regulatory requirements.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Evidence Repository</h3>
                  <p>Centralized file management with linking to findings, nonconformities, and emissions data.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Automated Reporting</h3>
                  <p>Generate audit reports, ISO documentation packages, and GHG inventory reports with one click.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">ISO Compliance & GHG Platform</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.name}</span>
            <Button variant="outline" size="sm" asChild>
              <Link href="/organizations">Manage Organizations</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Select an Organization</h2>
            <p className="text-muted-foreground">Choose an organization to access its compliance modules</p>
          </div>

          {!organizations || organizations.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Organizations Yet</h3>
                <p className="text-muted-foreground mb-6">Create your first organization to get started</p>
                <Button asChild>
                  <Link href="/organizations">Create Organization</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {organizations.map(({ organization, role }) => (
                <Link key={organization.id} href={`/dashboard/${organization.id}`}>
                  <Card className="hover:border-primary transition-colors cursor-pointer">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle>{organization.name}</CardTitle>
                          <CardDescription>
                            {organization.industry && `${organization.industry} • `}
                            {organization.size && `${organization.size} organization`}
                          </CardDescription>
                        </div>
                        <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">
                          {role}
                        </span>
                      </div>
                    </CardHeader>
                    {organization.description && (
                      <CardContent>
                        <p className="text-sm text-muted-foreground">{organization.description}</p>
                      </CardContent>
                    )}
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
