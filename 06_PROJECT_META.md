# TLD.Express Project Meta & Documentation

*Complete project documentation, implementation guides, and meta-information for the TLD.Express domain flipping platform*

---

## Project Overview

### Repository Structure

This repository follows a clear, domain-centric monorepo structure designed for scalable domain flipping operations:

```
/tld
  /express   – Domain verification, rating, and hunt mode (formerly `tld-express`)
  /builders  – Concept planning and automated site generation
  /capital   – Pitch decks, marketing automation, buyer outreach
  /shared    – Shared utilities, types, and assets
```

### Workspace Configuration

The root `package.json` enables Yarn/NPM workspaces so each domain can be developed and built independently:

```json
{
  "private": true,
  "workspaces": ["tld/*"]
}
```

## Quick Start Guide

### Installation & Setup

1. **Install dependencies** for all workspaces:
   ```bash
   npm install
   ```

2. **Run a specific domain locally**, e.g. the Express UI:
   ```bash
   npm run dev --workspace=tld/express
   ```
   *The app will be available at `http://localhost:3003` (or the next free port)*

3. **Additional packages**: The `builders` and `capital` packages are currently placeholders for custom scripts and code

### Shared Code Management

Place any reusable utilities, TypeScript types, or assets in `tld/shared`. They can be imported using relative paths, e.g. `../shared/utils`.

---

## Implementation Plan

**Version:** v1.0.3

### Objective

Create a repeatable, end-to-end workflow for domain-flipping projects covering strategy selection, risk mitigation, KPI tracking, legal compliance, and frontend integration.

### Core Components

1. **Strategy Decision Matrix** – Framework for selecting optimal domain flipping strategies
2. **Risk & Mitigation** – Comprehensive risk assessment and mitigation procedures
3. **KPI Metrics** – Performance tracking and measurement systems
4. **Glossary** – Industry terminology and standard definitions
5. **Agent Workflow Diagram** – Visual representation of AI agent coordination
6. **Communication Standards** – Professional communication protocols and templates
7. **Privacy & Compliance** – Data protection and regulatory compliance framework
8. **Lease Agreement Template** – Legal document templates for domain leasing
9. **ROI Calculator Logic** – Financial modeling and ROI calculation systems
10. **Front-End Prompt Alignment** – User interface and experience guidelines

### Execution Steps

1. **Repository Setup**
   - Clone the repository
   - Run the setup script to copy all assessment files into a new project directory
   - Initialize Git repository with proper branching strategy

2. **Configuration**
   - Populate placeholders (`[Your Brand]`, email addresses) in generated files
   - Configure workspace-specific settings
   - Set up development environment and tools

3. **Strategy Implementation**
   - Use the Decision Matrix to select optimal flip strategy
   - Model financial outcomes with the ROI Calculator
   - Generate outreach materials using updated Closer prompts
   - Execute legal agreements using verified corporate email domains

---

## Technical Documentation

### Architecture Overview

The TLD.Express platform is built on a modern, scalable architecture:

#### Frontend Architecture
- **Framework**: Next.js (App Router) with TypeScript
- **Styling**: Tailwind CSS with custom design system tokens
- **State Management**: Zustand for lightweight state handling
- **UI Components**: Reusable component library with consistent design patterns

#### Backend Services
- **API Layer**: Next.js API routes with proper error handling
- **Database**: Supabase for real-time data and authentication
- **File Storage**: Vercel Blob for asset management
- **Email Integration**: Resend for transactional communications

#### AI Integration
- **Agent System**: Six specialized AI agents with coordinated workflows
- **MCP Integration**: Model Context Protocol for real-time data access
- **Skill System**: Specialized capabilities for domain valuation and analysis

### Development Workflow

#### Code Standards
- **TypeScript**: Strict type checking across all projects
- **ESLint**: Custom configuration for consistent code quality
- **Prettier**: Automated code formatting
- **Husky**: Pre-commit hooks for quality gates

#### Testing Strategy
- **Unit Testing**: Jest for component and utility function testing
- **Integration Testing**: End-to-end workflow validation
- **Performance Testing**: Core Web Vitals monitoring
- **Security Testing**: Regular vulnerability scanning

#### Deployment Pipeline
- **Continuous Integration**: GitHub Actions for automated testing
- **Staging Environment**: Preview deployments for pull requests
- **Production Deployment**: Vercel with automatic rollbacks
- **Monitoring**: Real-time error tracking and performance metrics

---

## Project Documentation

### Core Documentation Files

#### Platform Documentation
- **README.md**: Project overview and setup instructions
- **CLAUDE.md**: Comprehensive project guidelines and architecture
- **elite_business_builder_plan.md**: Complete business strategy blueprint
- **TLD_EXPRESS_REBRAND.md**: Brand evolution and identity documentation

#### Agent System Documentation
- **unltd_pro_team_architecture.md**: Technical architecture and system design
- **unltd_pro_team_agents.md**: Detailed agent specifications and capabilities
- **unltd_pro_team_commands.md**: Command interface and usage documentation
- **unltd_pro_team_skills.md**: Skill system documentation and integration guides

#### Assessment Framework Documentation
- **assessment_1_decision_framework.md**: Strategy selection and decision matrices
- **assessment_2_risk_mitigation.md**: Risk assessment and mitigation procedures
- **assessment_3_kpi_metrics.md**: Performance measurement and tracking systems
- **assessment_4_glossary.md**: Industry terminology and definitions

#### Implementation Documentation
- **implementation_plan.md**: Step-by-step implementation guide
- **walkthrough.md**: Comprehensive platform walkthrough
- **project_walkthrough.md**: Project structure and organization guide

### Code Structure & Organization

#### Directory Hierarchy
```
/home/tabs/domain-flip/
├── .claude/                     # Claude Code plugin configuration
│   ├── agents/                  # AI agent definitions
│   ├── commands/                # Custom slash commands
│   ├── skills/                  # Specialized skills
│   └── README.md               # Plugin documentation
├── tld/                         # Monorepo workspace
│   ├── express/                 # Main platform application
│   ├── builders/                # Site generation tools
│   ├── capital/                 # Marketing and outreach
│   └── shared/                  # Shared utilities
├── unltd_pro/                   # Unltd-Pro-Team workflow documentation
├── generic_frameworks/          # Reusable business frameworks
└── [assessment_files]           # Evaluation and assessment frameworks
```

#### File Naming Conventions
- **Documentation**: `snake_case.md` with descriptive names
- **Components**: `PascalCase.tsx` for React components
- **Utilities**: `camelCase.ts` for helper functions
- **Configuration**: `kebab-case.json` for config files

---

## API Documentation

### Core API Endpoints

#### Domain Analysis Endpoints
- `GET /api/domains/analyze/[domain]` - Comprehensive domain analysis
- `POST /api/domains/valuation` - Advanced domain valuation
- `GET /api/domains/market-trends` - Market intelligence data

#### Agent System Endpoints
- `POST /api/agents/execute` - Execute agent workflows
- `GET /api/agents/status` - Agent system status and performance
- `POST /api/agents/custom-prompt` - Custom agent execution

#### User Management Endpoints
- `POST /api/auth/login` - User authentication
- `GET /api/users/profile` - User profile management
- `POST /api/users/preferences` - User preference configuration

### MCP Integration

#### Domain Intelligence Tools
- `get_whois(domain)` - WHOIS registration data retrieval
- `get_valuation(domain)` - Automated domain valuation
- `check_availability(domain)` - Domain availability checking

#### Market Intelligence APIs
- GoDaddy API integration for domain data
- Namecheap API for market information
- Third-party valuation services for enhanced analysis

---

## Brand Guidelines & Standards

### Visual Identity

#### Logo Usage
- **Primary Logo**: TLD.Express wordmark in "Void Luxury" aesthetic
- **Color Variations**: Gold, Cyan, and Silver versions for different contexts
- **Minimum Size**: 40px width for digital applications
- **Clear Space**: Minimum 2x logo height on all sides

#### Typography Standards
- **Headings**: Space Grotesk, uppercase, wide tracking
- **Body Text**: Inter, optimized for readability
- **Technical Content**: JetBrains Mono for code and data
- **Consistent Hierarchy**: H1-H6 with defined size and weight variations

#### Color System
- **Primary**: Gold (#FFD700) for value and success indicators
- **Secondary**: Cyan (#00F0FF) for activity and connectivity
- **Accent**: Magenta (#FF00FF) for critical actions
- **Neutral**: Silver (#C0C0C0) for inactive states

### Voice & Tone Guidelines

#### Communication Standards
- **Professional**: Formal language with clear, concise messaging
- **Authoritative**: Confident and knowledgeable without arrogance
- **Helpful**: Actionable advice with clear next steps
- **Consistent**: Unified voice across all communications

#### Email Standards
- **From Address**: Must use verified @tld.express domain
- **Subject Lines**: Clear, descriptive, under 50 characters
- **Content**: No intentional typos, professional formatting
- **Compliance**: Include unsubscribe links and legal disclaimers

---

## Legal & Compliance Information

### Company Information
- **Platform Name**: TLD.Express
- **Website**: tld.express
- **Contact Emails**:
  - Sales and Inquiries: sales@tld.express
  - Privacy and Legal: privacy@tld.express

### Legal Notices
- **Jurisdiction**: All transactions governed by applicable local laws
- **Dispute Resolution**: Arbitration and mediation procedures
- **Intellectual Property**: All rights reserved, trademark protection
- **Liability Limitations**: Standard limitations of liability apply

### Compliance Framework
- **GDPR Compliance**: Full adherence to EU data protection regulations
- **Data Security**: AES-256 encryption for all sensitive information
- **Payment Security**: PCI DSS compliance for financial transactions
- **Privacy Policy**: Comprehensive data handling and privacy protection

---

## Support & Resources

### Documentation Navigation

#### For New Users
1. Start with the README.md for setup instructions
2. Review the elite_business_builder_plan.md for strategic understanding
3. Follow the walkthrough.md for platform orientation

#### For Developers
1. Examine the technical architecture in 02_TECHNICAL_ARCHITECTURE.md
2. Review API documentation for integration guidance
3. Study the agent system in 04_AGENT_SYSTEM.md

#### For Business Users
1. Understand the business model in 01_CORE_BUSINESS_STRATEGY.md
2. Apply the assessment frameworks in 05_ASSESSMENT_FRAMEWORKS.md
3. Follow legal guidelines in 03_LEGAL_COMPLIANCE.md

### Community & Support

#### Getting Help
- **Documentation**: Comprehensive guides and references
- **Code Repository**: Issues and discussions on GitHub
- **Email Support**: sales@tld.express for business inquiries
- **Privacy Contact**: privacy@tld.express for data protection questions

#### Contributing Guidelines
- **Code Standards**: Follow established coding conventions
- **Documentation**: Maintain comprehensive and current documentation
- **Testing**: Ensure all contributions include appropriate tests
- **Review Process**: Pull requests require review and approval

### Version Control

#### Release Management
- **Semantic Versioning**: Follow SemVer guidelines for version numbering
- **Release Notes**: Comprehensive documentation of all changes
- **Backward Compatibility**: Maintain compatibility within major versions
- **Deprecation Policy**: Clear communication about deprecated features

#### Change Management
- **Feature Requests**: Submit through GitHub issues with detailed descriptions
- **Bug Reports**: Include reproduction steps and environment details
- **Security Issues**: Report privately to maintain security
- **Documentation Updates**: Keep documentation synchronized with code changes

---

## Future Roadmap

### Development Phases

#### Phase 1: Foundation (Current)
- [x] Core platform architecture
- [x] Agent system implementation
- [x] Basic domain analysis tools
- [x] Legal compliance framework

#### Phase 2: Enhancement (Next 6 months)
- [ ] Advanced AI integration
- [ ] Enhanced market intelligence
- [ ] Mobile application development
- [ ] Expanded payment processing

#### Phase 3: Scaling (6-12 months)
- [ ] International market expansion
- [ ] Enterprise features and tools
- [ ] Advanced analytics and reporting
- [ ] API marketplace for third-party integrations

#### Phase 4: Innovation (12+ months)
- [ ] Blockchain integration
- [ ] Advanced AI capabilities
- [ ] Global marketplace features
- [ ] Community platform development

### Success Metrics

#### Technical Performance
- **System Uptime**: 99.9% availability target
- **Response Times**: Sub-second response for all critical operations
- **User Satisfaction**: 4.5+ star rating target
- **Market Adoption**: 1000+ active users milestone

#### Business Objectives
- **Revenue Growth**: 50% year-over-year growth target
- **Market Share**: Top 3 position in domain flipping tools
- **Customer Retention**: 90%+ annual retention rate
- **Innovation Rate**: Quarterly feature releases

---

*This comprehensive project documentation serves as the definitive guide for understanding, implementing, and extending the TLD.Express platform. It combines technical specifications with business strategy to support all stakeholders in achieving their objectives.*