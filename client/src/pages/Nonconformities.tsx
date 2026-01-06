import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { AlertCircle, Plus } from "lucide-react";
import { Link, useParams } from "wouter";

export default function Nonconformities() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { data: nonconformities } = trpc.nonconformity.list.useQuery({ organizationId });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Nonconformities</h1>
            <div className="flex gap-2">
              <Button><Plus className="h-4 w-4 mr-2" />New NC</Button>
              <Link href={`/dashboard/${orgId}`}><Button variant="outline" size="sm">← Back</Button></Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {!nonconformities || nonconformities.length === 0 ? (
          <Card><CardContent className="py-12 text-center">
            <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Nonconformities</h3>
          </CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {nonconformities.map((nc) => (
              <Card key={nc.id}><CardHeader><CardTitle>{nc.title}</CardTitle></CardHeader></Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
