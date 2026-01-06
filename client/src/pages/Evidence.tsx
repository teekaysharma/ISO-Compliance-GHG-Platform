import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { FileText, Plus } from "lucide-react";
import { Link, useParams } from "wouter";

export default function Evidence() {
  const { orgId } = useParams<{ orgId: string }>();
  const organizationId = parseInt(orgId);
  const { data: evidence } = trpc.evidence.list.useQuery({ organizationId });

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Evidence Repository</h1>
            <div className="flex gap-2">
              <Button><Plus className="h-4 w-4 mr-2" />Upload Evidence</Button>
              <Link href={`/dashboard/${orgId}`}><Button variant="outline" size="sm">← Back</Button></Link>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {!evidence || evidence.length === 0 ? (
          <Card><CardContent className="py-12 text-center">
            <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Evidence Files</h3>
            <Button><Plus className="h-4 w-4 mr-2" />Upload First File</Button>
          </CardContent></Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {evidence.map((file) => (
              <Card key={file.id}>
                <CardHeader>
                  <CardTitle className="text-base">{file.fileName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{file.description}</p>
                  <Button variant="outline" size="sm" className="mt-4" asChild>
                    <a href={file.fileUrl} target="_blank" rel="noopener noreferrer">View File</a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
