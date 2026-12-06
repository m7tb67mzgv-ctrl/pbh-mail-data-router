# 🔥 Phoenix Behavioral Healthcare - Medical Records Intake System

> **Intelligent medical records routing and assignment platform**

A production-ready, standalone application for managing medical records intake, intelligent routing, and team assignments for Phoenix Behavioral Healthcare.

---

## ✨ Features

### 🏥 **Core Capabilities**
- **Smart Intake Management** - Create, track, and manage medical records with real-time status updates
- **Intelligent Routing** - Automated routing based on priority, record type, and company
- **Team Directory** - Manage consultants, legal team, executives, and escalation managers
- **Live Analytics** - Real-time metrics for efficiency, workload, and response times
- **Document Repository** - Centralized storage for all medical documents and files
- **AI Assistant** - 24/7 intelligent agent for routing guidance and record management

### 🎨 **User Experience**
- **Dark Mode Design** - Professional Phoenix-branded gold & amber color scheme
- **Responsive Interface** - Seamless experience across desktop, tablet, and mobile
- **Real-time Updates** - Live data synchronization every 5-30 seconds
- **Bulk Import** - Import multiple records via CSV or Excel files
- **Instant Search** - Fast filtering by patient name, record ID, or status

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- Access to Taskade workspace with API credentials

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Environment Setup
No environment variables needed - the app connects directly to Taskade's API endpoints through the pre-configured workspace.

---

## 📊 Application Structure

### **Navigation Tabs**

1. **📋 Intake** - Main records management interface
   - View all medical records in table format
   - Create new records with detailed forms
   - Bulk import from CSV/Excel
   - Filter by status and search
   - Real-time status updates

2. **🔄 Routing** - Live routing flowchart visualization
   - See intelligent routing logic in action
   - Track records through the system
   - View routing paths by priority and type
   - Monitor active record stream

3. **👥 Team** - Team directory and assignments
   - View all team members and their roles
   - Check availability status
   - See specialist areas
   - Track workload distribution

4. **📊 Analytics** - Performance metrics dashboard
   - Efficiency metrics
   - Workload tracking
   - Response time analysis
   - Real-time data updates

5. **📁 Docs** - Document repository
   - Store and organize medical documents
   - Track document versions
   - Manage file URLs
   - Last modified tracking

### **AI Assistant**
- **Medical Records Assistant** - Floating chat button (bottom-right)
  - Get help with routing decisions
  - Query team assignments
  - Ask about record status
  - Navigate the system with natural language

---

## 🎯 Workspace DNA Integration

### **Projects (Memory Storage)**
1. **📋 Medical Records Intake** - Core records database
   - Patient information
   - Record IDs and types
   - Priority levels
   - Status tracking
   - Assignment data

2. **👥 Team Directory** - Team member database
   - Consultant profiles
   - Legal team members
   - Executive contacts
   - Escalation managers

3. **📊 Analytics & Metrics** - Performance data
   - Efficiency scores
   - Workload metrics
   - Response time tracking
   - Category analysis

4. **📁 Document Repository** - File storage
   - Document metadata
   - Version control
   - File URLs
   - Last modified dates

5. **🔄 Routing Rules & Logic** - Routing configurations
   - Priority-based rules
   - Type-based routing
   - Team assignment logic

### **Agents (Intelligence Layer)**
1. **Medical Records Assistant** - User-facing AI agent
   - Natural language interface
   - Routing guidance
   - Record lookups
   - Team information

2. **Intake Flow Software Developer** - System development agent
   - Workflow optimization
   - Feature development
   - System maintenance

### **Automation Flows (Execution Layer)**
1. **🔄 Smart Medical Records Routing** - Automated routing workflow
   - Priority analysis
   - Type classification
   - Team assignment
   - Status updates

2. **AI-Powered Task Completion Flow** - Task automation
   - Completion tracking
   - Notification triggers
   - Status synchronization

---

## 🎨 Phoenix Branding

### **Color Palette**
- **Primary Gold**: `#D4AF37` - Phoenix signature gold
- **Amber Accent**: `#F4D03F` - Warm highlights
- **Dark Background**: `#0a0a0a` - Professional dark base
- **Slate Text**: Neutral grays for readability

### **Design Philosophy**
- **Elegant Minimalism** - Clean, professional interfaces
- **Golden Accents** - Phoenix gold used sparingly for emphasis
- **Dark Mode First** - Designed for extended professional use
- **Subtle Animations** - Smooth transitions without distraction

---

## 🔐 Data Structure

### **Medical Record Fields**
```typescript
{
  patientName: string;
  recordId: string;
  company: 'TCOA' | 'BHC' | 'OHM' | 'NPS' | 'OHS' | 'APS';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Received' | 'Routing' | 'Assigned' | 'In Review' | 'Complete';
  assignedTo: string;
  intakeDate: ISO8601 DateTime;
  notes: string;
}
```

### **API Endpoints**
All data is accessed through Taskade's REST API:
- `GET /api/taskade/projects/{projectId}/nodes` - Fetch records
- `POST /api/taskade/projects/{projectId}/nodes` - Create records
- `PATCH /api/taskade/projects/{projectId}/nodes/{nodeId}` - Update records
- `DELETE /api/taskade/projects/{projectId}/nodes/{nodeId}` - Delete records

---

## 📱 Responsive Design

### **Breakpoints**
- **Mobile**: < 640px - Single column, stacked navigation
- **Tablet**: 640px - 1024px - Adaptive grid, condensed tables
- **Desktop**: > 1024px - Full layout, multi-column views

### **Mobile Optimizations**
- Touch-friendly tap targets (44px minimum)
- Swipe gestures for navigation
- Collapsible sections
- Optimized table scrolling

---

## 🔧 Technical Stack

### **Frontend Framework**
- **React 18** - Component-based UI
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool

### **Styling & UI**
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Cinematic animations
- **Radix UI** - Accessible primitives
- **Lucide React** - Beautiful icons

### **State & Data**
- **Axios** - HTTP client
- **Zustand** (available) - State management
- **React Hook Form + Zod** - Form validation

### **Development Tools**
- **ESLint** - Code quality
- **SWC** - Fast compilation
- **Hot Module Replacement** - Instant updates

---

## 🌟 Key Features Detail

### **Bulk Import**
Upload CSV or Excel files with medical records:
```csv
Patient Name,Record Type,Priority,Description,Date Received
John Smith,Consultation,Routine,Annual checkup,2025-01-10
Jane Doe,Lab Results,Urgent,Blood work,2025-01-11
```

**Supported Formats**: `.csv`, `.xlsx`, `.xls`

**Validation**:
- Required fields: Patient Name, Record Type
- Optional fields: Priority, Description, Date
- Auto-generated Record IDs if not provided

### **Live Routing Flowchart**
Real-time visualization of routing logic:
- **Critical Priority** → Escalation Manager
- **Legal Review** → Legal Team
- **Executive Review** → Executive Team
- **Consultation** → Specialist (by specialty)

### **AI Assistant Chat**
Persistent SSE (Server-Sent Events) stream:
- Maintains connection throughout session
- Real-time message streaming
- Tool usage for data lookups
- Natural language understanding

---

## 🔄 Future Integration

This standalone app is designed to integrate seamlessly with the broader **Phoenix Behavioral Healthcare** ecosystem:

### **Planned Connections**
- **Patient Management System** - Direct patient record integration
- **Billing & Insurance** - Automated billing workflows
- **Compliance Tracking** - HIPAA audit trails
- **Telemedicine Platform** - Virtual consultation scheduling

### **Export Capabilities**
- Export workspace DNA for migration
- Share routing configurations
- Clone workflows for other departments
- API webhooks for external systems

---

## 📞 Support & Contact

**Phoenix Behavioral Healthcare IT Department**
- **System Status**: Real-time metrics in Analytics tab
- **AI Assistant**: Click chat button (bottom-right)
- **Documentation**: This README + inline help

---

## 📄 License

© 2025 Phoenix Behavioral Healthcare. All rights reserved.

This application is proprietary software developed for Phoenix Behavioral Healthcare internal use.

---

**Built with ❤️ using Taskade Genesis Platform**
