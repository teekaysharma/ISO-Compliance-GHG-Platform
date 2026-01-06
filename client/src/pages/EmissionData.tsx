import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Database, Plus } from "lucide-react";
import { Link, useParams } from "wouter";

export default function EmissionData() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { data: emissionData } = trpc.emissions.data.list.useQuery({ organizationId });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Emission Data</h1>
            <div className="flex gap-2">
              <Button><Plus className="h-4 w-4 mr-2" />Add Data</Button>
              <Link href={`/dashboard/${orgId}`}><Button variant="outline" size="sm">← Back</Button></Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {!emissionData || emissionData.length === 0 ? (
          <Card><CardContent className="py-12 text-center">
            <Database className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Emission Data</h3>
            <Button><Plus className="h-4 w-4 mr-2" />Add First Entry</Button>
          </CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {emissionData.map((data) => (
              <Card key={data.id}>
                <CardHeader>
                  <CardTitle>{data.reportingPeriod}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">Activity: {data.activityData} {data.unit}</p>
                  <p className="text-sm font-semibold mt-2">{data.calculatedCO2e} tCO2e</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
