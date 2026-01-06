import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

export default function OrganizationalContext() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { data: context } = trpc.document.organizationalContext.get.useQuery({ organizationId });
  const [industrySector, setIndustrySector] = useState("");
  const [businessActivities, setBusinessActivities] = useState("");
  const [scope, setScope] = useState("");

  useEffect(() => {
    if (context) {
      setIndustrySector(context.industrySector || "");
      setBusinessActivities(context.businessActivities || "");
      setScope(context.scope || "");
    }
  }, [context]);

  const saveContext = trpc.document.organizationalContext.save.useMutation({
    onSuccess: () => toast.success("Context saved"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveContext.mutate({ organizationId, industrySector, businessActivities, scope });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Organizational Context</h1>
            <Link href={`/dashboard/${orgId}`}><Button variant="outline" size="sm">← Back</Button></Link>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader><CardTitle>Define Your Organization Context</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="industry">Industry Sector</Label>
                <Input id="industry" value={industrySector} onChange={(e) => setIndustrySector(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="activities">Business Activities</Label>
                <Textarea id="activities" value={businessActivities} onChange={(e) => setBusinessActivities(e.target.value)} rows={4} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="scope">Scope of Management System</Label>
                <Textarea id="scope" value={scope} onChange={(e) => setScope(e.target.value)} rows={4} />
              </div>
              <Button type="submit" disabled={saveContext.isPending}>{saveContext.isPending ? "Saving..." : "Save Context"}</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
