import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Leaf, Plus } from "lucide-react";
import { Link, useParams } from "wouter";

export default function EmissionSources() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { data: sources } = trpc.emissions.sources.list.useQuery({ organizationId });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Emission Sources</h1>
            <div className="flex gap-2">
              <Button><Plus className="h-4 w-4 mr-2" />Add Source</Button>
              <Link href={`/dashboard/${orgId}`}><Button variant="outline" size="sm">← Back</Button></Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {!sources || sources.length === 0 ? (
          <Card><CardContent className="py-12 text-center">
            <Leaf className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Emission Sources</h3>
            <Button><Plus className="h-4 w-4 mr-2" />Add First Source</Button>
          </CardContent></Card>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {sources.map((source) => (
              <Card key={source.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{source.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{source.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
