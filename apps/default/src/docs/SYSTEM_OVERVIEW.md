# Phoenix Behavioral Healthcare - Medical Records Intake System

## System Overview

This comprehensive medical records intake system provides role-based access, complete training workflows, and integrated routing to insurance portals via Availity API.

---

## User Roles & Access

### CEO Role
- **Full System Access**
- Bypass training and acknowledgment (direct access)
- Access to Internal Routing (Flowchart View)
- Access to Availity Insurance Portal Routing
- All standard features (Intake, Team, Analytics, Docs)

### Employee Role
- **Requires Onboarding**
- Must complete 6-section training program
- Must acknowledge rules and regulations with e-signature
- **Restricted Access**: Cannot access routing features
- Access to: Intake, Team, Analytics, Docs

---

## Login Credentials (Demo)

```
CEO Account:
Username: ceo
Password: any

Employee Account:
Username: employee
Password: any
```

---

## Employee Onboarding Flow

### 1. Training Program (6 Required Sections)
1. **System Overview** - Introduction to platform and workflows
2. **HIPAA Compliance & Privacy** - Critical compliance requirements
3. **Medical Records Intake Process** - Step-by-step procedures
4. **Document Management & Security** - File handling protocols
5. **Communication & Escalation** - Team communication standards
6. **System Tools & AI Assistant** - Available features and usage

**Completion Required**: All sections must be marked complete before proceeding

### 2. Rules & Regulations Acknowledgment
- **HIPAA Compliance** - Privacy protection requirements
- **Confidentiality Agreement** - Ongoing obligations
- **Security Protocols** - Access control standards
- **Professional Conduct** - Ethics and integrity
- **Compliance Monitoring** - Audit cooperation
- **Consequences of Violations** - Legal penalties and termination

**Electronic Signature Required**: Legal name + date stamp

---

## Availity Integration

### What is Availity?
Availity is the nation's largest health information network, providing direct electronic submission of medical records to insurance payers.

### Supported Features
- **Direct API Integration** - Real-time document submission
- **2,000+ Payer Networks** - Including all major insurers
- **HIPAA Compliant** - 256-bit encryption
- **Claim Attachments API** - Solicited and unsolicited submissions
- **Real-time Status Tracking** - Immediate confirmation

### Major Supported Payers
- Anthem Blue Cross Blue Shield
- UnitedHealthcare
- Aetna
- Cigna
- Humana
- Kaiser Permanente
- Medicare/Medicaid
- 1,993+ additional networks

### Technical Details
- **Endpoint**: `POST /medical-attachments/ma/external/rest/response`
- **Max File Size**: 100 MB per upload
- **Supported Formats**: PDF (preferred), JPEG, PNG, TIFF
- **Encryption**: Base64-encoded attachments with SSL/TLS

---

## System Features

### Intake Tab
- Submit new medical records
- Upload supporting documents
- Patient demographics entry
- Insurance payer selection
- Urgency classification

### Internal Routing (CEO Only)
- AI-powered record classification
- Visual workflow tracking
- Specialist assignment
- Status monitoring

### Availity Portal Routing (CEO Only)
- Select records for insurance submission
- Batch processing capabilities
- Real-time API status updates
- Error handling and retry logic

### Team Tab
- Workload monitoring
- Staff assignments
- Performance tracking

### Analytics Tab
- Processing metrics
- Team performance
- Turnaround times
- Volume trends

### Documents Tab
- Template library
- Policy documents
- Training resources

---

## AI Assistant

**Location**: Floating chat button (bottom-right)

**Capabilities**:
- Answer questions about workflows
- Provide guidance on procedures
- Help locate specific records
- Suggest next actions
- System navigation assistance

**Important**: Never paste full PHI into AI chat - use patient IDs only

---

## Design System

### Theme
- **Primary**: Amber/Yellow gradient (#F59E0B → #EAB308)
- **Background**: Dark slate gradient
- **Accent**: Phoenix brand colors
- **Mode**: Dark-first design with light mode support

### Logo
- **Size**: 128x128px (header)
- **Position**: Top-left of header
- **Glow Effect**: Amber/yellow atmospheric blur

### Typography
- **Primary**: Geist Sans
- **Headers**: Bold, white
- **Body**: Slate-300
- **Subtitle**: Small, uppercase, tracking-wide

---

## Security & Compliance

### HIPAA Requirements
- Minimum necessary standard
- Access logging and audit trails
- Encrypted transmission (SSL/TLS)
- User authentication required
- Role-based access control
- Session timeout enforcement

### Data Protection
- No PHI in AI chat (patient IDs only)
- Automatic logout on workstation lock
- Password complexity requirements
- 90-day password rotation
- Secure document deletion

### Incident Response
- Report breaches within 1 hour
- Escalation path: Supervisor → Manager → Compliance → CEO
- Audit trail maintained for all access

---

## File Naming Convention

```
PatientLastName_FirstName_DOB_RecordType_Date.pdf

Example:
Smith_John_19850615_LabResults_20250115.pdf
```

---

## Penalties for Violations

### Civil Penalties
- $100 - $50,000 per violation
- Up to $1.5M annually

### Criminal Penalties
- Potential imprisonment
- Loss of professional licenses
- Personal liability for damages
- Immediate termination

---

## Support & Escalation

### When to Escalate Immediately
1. Suspected HIPAA violation or data breach
2. Technical system failure
3. Patient safety concerns
4. Legal or subpoena requests
5. Media inquiries

### Contact Hierarchy
1. Immediate Supervisor
2. Department Manager
3. Compliance Officer
4. CEO (critical issues only)

---

## System Architecture

```
Login
  ↓
Role Check
  ↓
├─ CEO → Main App (Full Access)
  ↓
└─ Employee → Training (6 sections)
                ↓
              Acknowledgment (E-signature)
                ↓
              Main App (Limited Access)
```

### Technology Stack
- React 18 + TypeScript
- Vite build system
- Tailwind CSS styling
- Framer Motion animations
- Radix UI components
- Zustand state management

---

## Future Enhancements

1. **Real Availity API Integration** - Replace demo with production credentials
2. **Database Backend** - Persistent storage with Taskade projects
3. **Advanced Analytics** - ML-powered insights
4. **Mobile App** - iOS/Android native applications
5. **Biometric Authentication** - Fingerprint/Face ID support
6. **Automated Workflows** - Taskade automation triggers
7. **Multi-language Support** - Spanish, Mandarin, etc.

---

## Version History

**v1.0.0** - January 15, 2025
- Initial release
- Role-based access control
- Complete training workflow
- Availity integration (demo mode)
- AI assistant integration

---

© 2025 Phoenix Behavioral Healthcare. All rights reserved.
