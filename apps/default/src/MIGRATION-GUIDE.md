# 🌊 Workspace DNA Migration Guide

## Complete System Unification Protocol

This guide shows you how to merge **multiple Genesis apps** into **one unified platform** with all your branding.

---

## 📋 Overview

**What you're doing:**
- Exporting workspace DNA from 4 separate apps
- Importing everything into 1 new unified system
- Adding your custom branding (logo, colors)
- Creating a single navigation between all modules

**What gets migrated:**
- ✅ All project references (data stays in Taskade)
- ✅ All agent connections
- ✅ All automation flow references
- ✅ Module configurations

---

## 🎯 PHASE 1: Export from Existing Apps

### For EACH of your 4 existing apps:

#### Step 1.1: Add Export Code

1. Open the app you want to export
2. Create file: `src/lib/UNIVERSAL-EXPORT.ts`
3. Paste the **UNIVERSAL-EXPORT.ts** code (provided above)

#### Step 1.2: Configure APP_CONFIG

Edit the `APP_CONFIG` section with your actual data:

```typescript
const APP_CONFIG = {
  appName: "Medical Records System",  // ← Change this
  appDescription: "Patient intake routing",
  spaceId: "0yh21sy6n5gp3ttt",  // ← Your space ID
  
  projects: [
    { 
      id: "ACuwFdiVnTyknrmj",  // ← Your actual project ID
      name: "Medical Records Intake", 
      purpose: "Stores patient records" 
    },
    // Add all your projects...
  ],
  
  agents: [
    { 
      id: "01KET1TBDZATD4MS15JR6QP2A8",  // ← Your actual agent ID
      name: "Medical Records Assistant", 
      publicUrl: "https://www.taskade.com/a/...",
      purpose: "Assists with intake" 
    },
    // Add all your agents...
  ],
  
  flows: [
    { 
      id: "01KET1RCEKBR0MCE890JW05JPX",  // ← Your actual flow ID
      name: "Smart Routing", 
      url: "https://www.taskade.com/flows/...",
      purpose: "Routes records automatically" 
    },
    // Add all your flows...
  ]
};
```

**How to find your IDs:**
- **Projects**: Check the URL when viewing project: `/d/{PROJECT_ID}`
- **Agents**: Look at public URL or agent settings
- **Flows**: Check URL when editing flow: `/flows/{FLOW_ID}`

#### Step 1.3: Run Export

Open browser console in the app and run:

```javascript
exportMyWorkspace()
```

This will:
- Print JSON to console
- Auto-download a file: `workspace-export-{app-name}.json`

#### Step 1.4: Save Export File

Keep the downloaded JSON file - you'll need it for import!

**Repeat Steps 1.1-1.4 for all 4 apps**

You should end up with 4 JSON files:
- `workspace-export-medical-records.json`
- `workspace-export-workflow-engine.json`
- `workspace-export-team-admin.json`
- `workspace-export-analytics.json`

---

## 🏗️ PHASE 2: Create New Unified System

#### Step 2.1: Clone New Template

1. Create a fresh Genesis app in Taskade
2. This becomes your **unified platform**

#### Step 2.2: Add Import Code

1. Create file: `src/lib/UNIVERSAL-IMPORT.ts`
2. Paste the **UNIVERSAL-IMPORT.ts** code (provided above)
3. Copy the interface from **UNIVERSAL-EXPORT.ts** too

#### Step 2.3: Configure Branding

Edit `UNIFIED_BRANDING` section:

```typescript
const UNIFIED_BRANDING = {
  companyName: "Acme Healthcare",  // ← Your company name
  logo: "/assets/acme-logo.svg",   // ← Path to your logo
  primaryColor: "#0066cc",         // ← Your brand color
  secondaryColor: "#7c3aed",       // ← Accent color
  darkMode: true
};
```

#### Step 2.4: Paste Exported Data

Open each JSON file you exported and paste into `IMPORTED_WORKSPACES` array:

```typescript
const IMPORTED_WORKSPACES: UniversalWorkspaceDNA[] = [
  {
    // ← Paste contents of workspace-export-medical-records.json
    "metadata": {
      "exportedAt": "2026-01-14T...",
      "appName": "Medical Records System",
      ...
    },
    "resources": { ... }
  },
  {
    // ← Paste contents of workspace-export-workflow-engine.json
    "metadata": {
      "exportedAt": "2026-01-14T...",
      "appName": "Workflow Engine",
      ...
    },
    "resources": { ... }
  },
  {
    // ← Paste contents of workspace-export-team-admin.json
  },
  {
    // ← Paste contents of workspace-export-analytics.json
  }
];
```

#### Step 2.5: Configure Module Mappings

Define how each imported app becomes a module:

```typescript
const MODULE_MAPPINGS = [
  {
    sourceAppName: "Medical Records System",  // Must match exported appName
    moduleConfig: {
      id: "medical-records",
      name: "Medical Records",
      description: "Patient intake and routing",
      icon: "FileText",
      path: "/medical-records"
    }
  },
  {
    sourceAppName: "Workflow Engine",
    moduleConfig: {
      id: "workflows",
      name: "Workflows",
      description: "Automation builder",
      icon: "Workflow",
      path: "/workflows"
    }
  },
  // Add your other 2 modules...
];
```

#### Step 2.6: Run Import

Open browser console and run:

```javascript
importAllWorkspaces()
```

This will:
- Merge all 4 apps into unified config
- Create module structure
- Save to localStorage
- Print summary

---

## 🎨 PHASE 3: Build Unified Interface

#### Step 3.1: Add Your Logo

1. Place logo file in: `public/assets/your-logo.svg`
2. Update path in `UNIFIED_BRANDING.logo`

#### Step 3.2: Apply Brand Colors

Edit `src/index.css`:

```css
:root {
  /* Your brand colors */
  --primary: 210 100% 40%;     /* Your primary color in HSL */
  --secondary: 270 70% 55%;    /* Your accent color */
  
  /* Or use the color picker and paste HSL values */
}
```

#### Step 3.3: Create Navigation Component

```typescript
// src/components/UnifiedNav.tsx
import { getUnifiedConfig } from '@/lib/UNIVERSAL-IMPORT';
import { Link } from 'react-router-dom';

export function UnifiedNav() {
  const config = getUnifiedConfig();
  if (!config) return null;

  return (
    <nav className="flex items-center gap-6 p-4 bg-black/20 backdrop-blur">
      <img src={config.branding.logo} alt={config.branding.companyName} className="h-8" />
      
      <div className="flex gap-4">
        {config.modules.map(module => (
          <Link 
            key={module.id} 
            to={module.path}
            className="px-4 py-2 rounded hover:bg-white/10"
          >
            {module.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
```

#### Step 3.4: Create Module Routes

Set up routing for each module:

```typescript
// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UnifiedNav } from './components/UnifiedNav';

export default function App() {
  return (
    <BrowserRouter>
      <UnifiedNav />
      <Routes>
        <Route path="/medical-records" element={<MedicalRecordsModule />} />
        <Route path="/workflows" element={<WorkflowsModule />} />
        <Route path="/team" element={<TeamModule />} />
        <Route path="/analytics" element={<AnalyticsModule />} />
      </Routes>
    </BrowserRouter>
  );
}
```

---

## 🚀 PHASE 4: Connect Resources

Each module can now access its resources:

```typescript
import { getResourcesByModule, getUnifiedConfig } from '@/lib/UNIVERSAL-IMPORT';

function MedicalRecordsModule() {
  const config = getUnifiedConfig();
  const resources = getResourcesByModule('medical-records', config!);

  // Access all projects from this module
  resources.projects.forEach(project => {
    console.log(project.name, project.apiEndpoint);
  });

  // Access all agents
  resources.agents.forEach(agent => {
    console.log(agent.name, agent.url);
  });

  return <div>Medical Records Interface</div>;
}
```

---

## ✅ Verification Checklist

After migration, verify:

- [ ] All 4 exported JSON files saved
- [ ] All JSON pasted into IMPORTED_WORKSPACES
- [ ] importAllWorkspaces() ran successfully
- [ ] Logo displays correctly
- [ ] Brand colors applied
- [ ] Navigation shows all 4 modules
- [ ] Each module can access its projects/agents/flows
- [ ] No console errors

---

## 🎯 Result

You now have:
- ✅ **1 unified app** instead of 4 separate ones
- ✅ **Your branding** (logo + colors)
- ✅ **Single navigation** between all modules
- ✅ **All workspace DNA** preserved and accessible
- ✅ **Agents understand everything** (shared memory)

---

## 💡 Next Steps

1. **Customize each module UI** with your design
2. **Add dashboard** showing cross-module insights
3. **Enable unified search** across all resources
4. **Create cross-module automations** (e.g., medical records → team notifications)

---

## 🆘 Troubleshooting

**Export fails:**
- Make sure APP_CONFIG has correct IDs
- Check console for errors
- Verify projects/agents/flows exist in Taskade

**Import shows 0 resources:**
- Check IMPORTED_WORKSPACES has all JSON pasted correctly
- Verify sourceAppName matches exactly
- Run importAllWorkspaces() again

**Resources not accessible:**
- Confirm project/agent/flow IDs are correct
- Check getResourcesByModule() returns data
- Verify API endpoints are valid

---

## 📞 Support

If something doesn't work:
1. Check browser console for errors
2. Verify all IDs are correct
3. Ensure space ID is the same across apps
4. Ask EVE for help with specific errors
