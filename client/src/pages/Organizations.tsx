import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Building2, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Organizations() {
  const { user, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [size, setSize] = useState<"small" | "medium" | "large" | "enterprise">("medium");
  const [description, setDescription] = useState("");

  const { data: organizations, refetch } = trpc.organization.list.useQuery(undefined, { enabled: isAuthenticated });
  const createOrg = trpc.organization.create.useMutation({
    onSuccess: () => {
      toast.success("Organization created");
      refetch();
      setOpen(false);
      setName("");
      setIndustry("");
      setDescription("");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createOrg.mutate({ name, industry, size, description });
  };

  if (!isAuthenticated) return <div className="min-h-screen flex items-center justify-center"><p>Please log in</p></div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Organizations</h1>
            <Link href="/"><Button variant="outline" size="sm">← Back</Button></Link>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Your Organizations</h2>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Create Organization</Button></DialogTrigger>
            <DialogContent>
              <form onSubmit={handleSubmit}>
                <DialogHeader><DialogTitle>Create New Organization</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Organization Name *</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Input id="industry" value={industry} onChange={(e) => setIndustry(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="size">Size</Label>
                    <Select value={size} onValueChange={(v: any) => setSize(v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Small</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="large">Large</SelectItem>
                        <SelectItem value="enterprise">Enterprise</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={createOrg.isPending}>Create</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        {!organizations || organizations.length === 0 ? (
          <Card><CardContent className="py-12 text-center">
            <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Organizations Yet</h3>
            <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-2" />Create Organization</Button>
          </CardContent></Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {organizations.map(({ organization, role }) => (
              <Card key={organization.id}>
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <Building2 className="h-8 w-8 text-primary" />
                    <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded">{role}</span>
                  </div>
                  <CardTitle>{organization.name}</CardTitle>
                  <CardDescription>{organization.industry} • {organization.size}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" asChild><Link href={`/dashboard/${organization.id}`}>Open Dashboard</Link></Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
