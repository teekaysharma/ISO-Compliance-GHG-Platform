import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Organizations from "./pages/Organizations";
import AuditPrograms from "./pages/AuditPrograms";
import Audits from "./pages/Audits";
import AuditDetail from "./pages/AuditDetail";
import Nonconformities from "./pages/Nonconformities";
import Documents from "./pages/Documents";
import DocumentDetail from "./pages/DocumentDetail";
import OrganizationalContext from "./pages/OrganizationalContext";
import Emissions from "./pages/Emissions";
import EmissionSources from "./pages/EmissionSources";
import EmissionData from "./pages/EmissionData";
import EmissionReports from "./pages/EmissionReports";
import Evidence from "./pages/Evidence";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard/:orgId" component={Dashboard} />
      <Route path="/organizations" component={Organizations} />
      
      {/* Audit Management */}
      <Route path="/org/:orgId/audit-programs" component={AuditPrograms} />
      <Route path="/org/:orgId/audits" component={Audits} />
      <Route path="/org/:orgId/audit/:auditId" component={AuditDetail} />
      <Route path="/org/:orgId/nonconformities" component={Nonconformities} />
      
      {/* Document Consultancy */}
      <Route path="/org/:orgId/documents" component={Documents} />
      <Route path="/org/:orgId/document/:docId" component={DocumentDetail} />
      <Route path="/org/:orgId/context" component={OrganizationalContext} />
      
      {/* GHG Emissions */}
      <Route path="/org/:orgId/emissions" component={Emissions} />
      <Route path="/org/:orgId/emission-sources" component={EmissionSources} />
      <Route path="/org/:orgId/emission-data" component={EmissionData} />
      <Route path="/org/:orgId/emission-reports" component={EmissionReports} />
      
      {/* Evidence Repository */}
      <Route path="/org/:orgId/evidence" component={Evidence} />
      
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
