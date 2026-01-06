import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Calendar, Plus } from "lucide-react";
import { Link, useParams } from "wouter";

export default function Audits() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { data: audits } = trpc.audit.list.useQuery({ organizationId });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Audits</h1>
            <div className="flex gap-2">
              <Button><Plus className="h-4 w-4 mr-2" />New Audit</Button>
              <Link href={`/dashboard/${orgId}`}><Button variant="outline" size="sm">← Back</Button></Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {!audits || audits.length === 0 ? (
          <Card><CardContent className="py-12 text-center">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Audits Yet</h3>
            <Button><Plus className="h-4 w-4 mr-2" />Create First Audit</Button>
          </CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {audits.map((audit) => (
              <Card key={audit.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{audit.title}</CardTitle>
                      <CardDescription>{audit.isoStandard} • {audit.auditType}</CardDescription>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      audit.status === "completed" ? "bg-green-100 text-green-800" :
                      audit.status === "in_progress" ? "bg-blue-100 text-blue-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>{audit.status}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" asChild><Link href={`/org/${orgId}/audit/${audit.id}`}>View Details</Link></Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
