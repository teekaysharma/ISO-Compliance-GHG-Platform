import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { FileText, Plus } from "lucide-react";
import { Link, useParams } from "wouter";

export default function Documents() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { data: documents } = trpc.document.list.useQuery({ organizationId });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">ISO Documents</h1>
            <div className="flex gap-2">
              <Button><Plus className="h-4 w-4 mr-2" />Generate Document</Button>
              <Link href={`/dashboard/${orgId}`}><Button variant="outline" size="sm">← Back</Button></Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {!documents || documents.length === 0 ? (
          <Card><CardContent className="py-12 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Documents Yet</h3>
            <p className="text-muted-foreground mb-4">Generate your first ISO document using AI</p>
            <Button><Plus className="h-4 w-4 mr-2" />Generate Document</Button>
          </CardContent></Card>
        ) : (
          <div className="grid gap-4">
            {documents.map((doc) => (
              <Card key={doc.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{doc.title}</CardTitle>
                      <CardDescription>{doc.isoStandard} • {doc.documentType} • v{doc.version}</CardDescription>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      doc.status === "published" ? "bg-green-100 text-green-800" :
                      doc.status === "approved" ? "bg-blue-100 text-blue-800" :
                      "bg-gray-100 text-gray-800"
                    }`}>{doc.status}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" asChild><Link href={`/org/${orgId}/document/${doc.id}`}>View Document</Link></Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
