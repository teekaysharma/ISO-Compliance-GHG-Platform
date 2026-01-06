# ISO Compliance & GHG Platform

**The only integrated platform combining ISO auditing, documentation consultancy, and GHG emissions calculation.**

ISO Compliance & GHG Platform is an enterprise-grade SaaS solution that unifies three critical compliance functions into one cohesive system. Designed for organizations seeking to achieve and maintain ISO certifications while tracking their environmental impact with scientific rigor.

Eliminate the complexity of managing compliance across multiple disconnected tools. With AI-powered document generation, multi-standard support (ISO 9001, 14001, 45001, 27001, 50001), and ISO 14064-compliant GHG reporting, streamline your compliance journey from planning through verification.

## Overview

This platform combines three core modules to provide end-to-end compliance management:

- **ISO Audit Management**: Plan, execute, and report on ISO management system audits across multiple standards
- **ISO Documentation Consultancy**: Generate tailored ISO documentation with AI assistance based on organizational context
- **GHG Emissions Calculation**: Track and calculate Scope 1, 2, and 3 emissions aligned with ISO 14064 principles

## Features

### ISO Audit Management
- Multi-standard support (ISO 9001, 14001, 45001, 27001, 50001)
- Audit program planning and scheduling
- Dynamic audit execution with customizable checklists
- Findings and nonconformity tracking
- Corrective action management
- Audit report generation with evidence linkage
- Complete audit trails for compliance

### ISO Documentation Consultancy
- Intelligent organizational context capture
- AI-powered document generation using LLM
- Industry-specific templates and best practices
- Document types: policies, manuals, procedures, work instructions, forms, records
- Document versioning and approval workflows
- Change tracking and audit trails

### GHG Emissions Calculation
- Scope 1 (Direct) emissions tracking
- Scope 2 (Purchased Electricity) emissions tracking
- Scope 3 (Indirect) emissions tracking
- Automated CO2e calculations with configurable emission factors
- ISO 14064 compliance alignment
- Data quality tracking and verification status
- Emissions reporting and trend analysis

### Additional Features
- Multi-tenant architecture with organization isolation
- Role-based access control (admin, auditor, consultant, user)
- Evidence repository with file upload and linking
- Centralized dashboard with summary metrics
- Notification system for assignments and deadlines
- Professional enterprise UI with responsive design

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4
- **Backend**: Express.js, tRPC 11, Node.js
- **Database**: MySQL with Drizzle ORM
- **Authentication**: Manus OAuth
- **AI Integration**: LLM for document generation
- **File Storage**: S3 for evidence and documents
- **Testing**: Vitest for unit tests

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm 10+
- MySQL database
- Environment variables configured

### Installation

```bash
# Clone the repository
git clone https://github.com/teekaysharma/ISO-Compliance-GHG-Platform.git
cd ISO-Compliance-GHG-Platform

# Install dependencies
pnpm install

# Set up database
pnpm db:push

# Start development server
pnpm dev
```

The application will be available at `http://localhost:3000`

### Development Commands

```bash
# Development server with hot reload
pnpm dev

# Type checking
pnpm check

# Run tests
pnpm test

# Format code
pnpm format

# Build for production
pnpm build

# Start production server
pnpm start
```

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components for each module
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # tRPC client and utilities
│   │   ├── contexts/      # React contexts
│   │   └── hooks/         # Custom React hooks
│   └── public/            # Static assets
├── server/                # Express backend
│   ├── routers.ts         # tRPC procedure definitions
│   ├── db.ts              # Database query helpers
│   ├── rbac.ts            # Role-based access control
│   └── _core/             # Core framework files
├── drizzle/               # Database schema and migrations
│   └── schema.ts          # Table definitions
├── shared/                # Shared types and constants
└── storage/               # S3 storage helpers
```

## Database Schema

The platform uses 24 tables organized into logical domains:

**Organizations & Users**
- `organizations`: Tenant organizations
- `users`: Platform users with roles
- `organization_members`: User-organization relationships

**Audit Module**
- `audit_programs`: Audit program definitions
- `audits`: Individual audit instances
- `audit_checklists`: Audit checklist items
- `audit_findings`: Audit findings and observations
- `nonconformities`: Nonconformity records
- `corrective_actions`: Corrective action tracking

**Documentation Module**
- `organizational_contexts`: Organizational context capture
- `iso_documents`: Generated ISO documents
- `document_versions`: Document version history
- `document_approvals`: Approval workflow tracking

**Emissions Module**
- `emission_sources`: Emission source definitions
- `emission_data`: Activity data and calculations
- `emission_factors`: Custom emission factors
- `ghg_reports`: GHG inventory reports

**Supporting Tables**
- `audit_evidence`: Evidence file repository
- `notifications`: System notifications
- `audit_logs`: Complete audit trails

## API Documentation

The platform uses tRPC for type-safe API communication. Key procedure groups:

### Organization Router
- `organization.create`: Create new organization
- `organization.list`: List user's organizations
- `organization.getById`: Get organization details
- `organization.update`: Update organization

### Audit Router
- `audit.create`: Create audit
- `audit.list`: List audits
- `audit.getById`: Get audit details
- `audit.addFinding`: Record finding
- `audit.createNonconformity`: Create nonconformity
- `audit.createCorrectiveAction`: Create corrective action

### Document Router
- `document.organizationalContext.save`: Save organizational context
- `document.organizationalContext.get`: Retrieve context
- `document.generate`: Generate ISO document with AI
- `document.list`: List documents
- `document.createVersion`: Create document version

### Emissions Router
- `emissions.createEmissionSource`: Create emission source
- `emissions.listSources`: List emission sources
- `emissions.createEmissionData`: Create emission data entry
- `emissions.listData`: List emission data
- `emissions.generateReport`: Generate GHG report

### Dashboard Router
- `dashboard.summary`: Get organization summary metrics

## Authentication & Authorization

The platform uses Manus OAuth for authentication with role-based access control:

**User Roles**
- **admin**: Full platform access, organization management
- **auditor**: Audit execution and reporting
- **consultant**: Document generation and consultancy
- **user**: Basic access to assigned modules

Each organization maintains separate data with role-based permissions enforced at the API level.

## Multi-Tenancy

The platform is designed as a true multi-tenant SaaS:

- Complete data isolation between organizations
- Organization-scoped queries with automatic filtering
- Role-based access within organizations
- Separate audit trails per organization
- Independent configuration per tenant

## Testing

The platform includes comprehensive test coverage:

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test --watch

# Run specific test file
pnpm test server/platform.test.ts
```

Test files include:
- Organization management tests
- Audit workflow tests
- Document generation tests
- Emissions calculation tests
- Dashboard summary tests

## Environment Variables

Required environment variables (automatically injected in Manus):

```
DATABASE_URL=mysql://user:password@host/database
JWT_SECRET=your-secret-key
VITE_APP_ID=manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
```

## Deployment

The platform is built to deploy on Manus with automatic:
- OAuth integration
- Database provisioning
- S3 storage setup
- Environment variable injection
- SSL/TLS certificates
- Custom domain support

To deploy: Click the "Publish" button in the Manus Management UI after creating a checkpoint.

## Contributing

When contributing to this project:

1. Create a feature branch from `main`
2. Make changes and add tests
3. Run `pnpm check` and `pnpm test` to verify
4. Run `pnpm format` to format code
5. Create a pull request with clear description

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues, feature requests, or questions:
1. Check the documentation in this README
2. Review existing issues on GitHub
3. Create a new issue with detailed information

## Roadmap

Future enhancements planned:

- Advanced analytics and reporting dashboards
- Bulk data import from Excel/CSV
- Automated compliance alerts and reminders
- Integration with external audit management systems
- Mobile app for on-site audits
- API for third-party integrations
- Advanced document templates library
- Emissions forecasting and scenario analysis

## Architecture Decisions

**Why tRPC?**
- Type-safe API with zero runtime overhead
- Automatic client code generation
- Superior developer experience
- Perfect for SaaS applications

**Why Drizzle ORM?**
- Type-safe SQL queries
- Excellent TypeScript support
- Lightweight and performant
- Great migration tooling

**Why Multi-Tenant?**
- Scalable SaaS model
- Data isolation and security
- Per-organization customization
- Cost efficiency

## Performance Considerations

- Database queries optimized with proper indexing
- Lazy loading for large datasets
- Caching strategies for frequently accessed data
- Pagination for list views
- Optimistic updates in UI for responsiveness

## Security

- All data encrypted in transit (HTTPS)
- Authentication via OAuth
- Role-based access control at API level
- SQL injection prevention via ORM
- XSS protection via React
- CSRF tokens for state-changing operations
- Audit trails for compliance

## Compliance

The platform is designed to support compliance with:
- ISO 9001:2015 (Quality Management)
- ISO 14001:2015 (Environmental Management)
- ISO 45001:2018 (Occupational Health & Safety)
- ISO 27001:2022 (Information Security)
- ISO 50001:2018 (Energy Management)
- ISO 14064 (Greenhouse Gas Quantification)

---

**Built with ❤️ for compliance professionals**
