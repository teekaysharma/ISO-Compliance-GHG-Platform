import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { AlertCircle, FileText, Leaf, Shield } from "lucide-react";
import { Link, useParams } from "wouter";

export default function Dashboard() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { user, isAuthenticated } = useAuth();

  const { data: organization } = trpc.organization.getById.useQuery({ organizationId });
  const { data: summary } = trpc.dashboard.summary.useQuery({ organizationId });

  if (!isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center"><p>Please log in</p></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <Link href="/"><Button variant="ghost" size="sm">← Back</Button></Link>
              <div>
                <h1 className="text-2xl font-bold">{organization?.name || "Dashboard"}</h1>
                <p className="text-sm text-muted-foreground">{organization?.industry}</p>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">{user?.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Audits</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.audits.total || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">{summary?.audits.inProgress || 0} in progress</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Nonconformities</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.nonconformities.total || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">{summary?.nonconformities.critical || 0} critical</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">ISO Documents</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.documents.total || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">{summary?.documents.published || 0} published</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Emission Data</CardTitle>
              <Leaf className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.emissions.totalEntries || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">{summary?.emissions.unverified || 0} unverified</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <Shield className="h-10 w-10 text-primary mb-2" />
              <CardTitle>ISO Audit Management</CardTitle>
              <CardDescription>Manage audits and nonconformities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild><Link href={`/org/${orgId}/audits`}>Audits</Link></Button>
              <Button variant="outline" className="w-full justify-start" asChild><Link href={`/org/${orgId}/nonconformities`}>Nonconformities</Link></Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <FileText className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Documentation</CardTitle>
              <CardDescription>Generate ISO documents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild><Link href={`/org/${orgId}/context`}>Organizational Context</Link></Button>
              <Button variant="outline" className="w-full justify-start" asChild><Link href={`/org/${orgId}/documents`}>ISO Documents</Link></Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Leaf className="h-10 w-10 text-primary mb-2" />
              <CardTitle>GHG Emissions</CardTitle>
              <CardDescription>Track emissions data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild><Link href={`/org/${orgId}/emission-sources`}>Emission Sources</Link></Button>
              <Button variant="outline" className="w-full justify-start" asChild><Link href={`/org/${orgId}/emission-data`}>Emission Data</Link></Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
