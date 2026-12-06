/**
 * ═══════════════════════════════════════════════════════════════
 * UNIVERSAL WORKSPACE DNA IMPORTER
 * ═══════════════════════════════════════════════════════════════
 * 
 * 📋 PASTE THIS INTO YOUR NEW UNIFIED APP
 * 
 * Location: src/lib/UNIVERSAL-IMPORT.ts
 * 
 * Then use: importAllWorkspaces() to merge everything
 * 
 * ═══════════════════════════════════════════════════════════════
 */

import type { UniversalWorkspaceDNA } from './UNIVERSAL-EXPORT';

export interface UnifiedSystemConfig {
  metadata: {
    systemName: string;
    createdAt: string;
    totalApps: number;
  };
  branding: {
    companyName: string;
    logo: string;
    primaryColor: string;
    secondaryColor: string;
    darkMode: boolean;
  };
  modules: Module[];
  allResources: {
    projects: ResourceReference[];
    agents: ResourceReference[];
    flows: ResourceReference[];
  };
}

export interface Module {
  id: string;
  name: string;
  description: string;
  icon: string;
  path: string;
  sourceApp: string;
  resources: {
    projectIds: string[];
    agentIds: string[];
    flowIds: string[];
  };
}

export interface ResourceReference {
  id: string;
  name: string;
  type: 'project' | 'agent' | 'flow';
  sourceApp: string;
  apiEndpoint?: string;
  url?: string;
  purpose?: string;
}

/**
 * 🎯 STEP 1: PASTE YOUR EXPORTED JSON FILES HERE
 * 
 * Add each exported workspace as an element in this array
 */
const IMPORTED_WORKSPACES: UniversalWorkspaceDNA[] = [
  // EXAMPLE - Replace with your actual exports:
  // {
  //   "metadata": {
  //     "exportedAt": "2026-01-14T...",
  //     "appName": "Medical Records System",
  //     ...
  //   },
  //   "resources": { ... }
  // },
  // 
  // Paste more exported workspaces here...
];

/**
 * 🎨 STEP 2: CONFIGURE YOUR UNIFIED SYSTEM BRANDING
 */
const UNIFIED_BRANDING = {
  companyName: "Your Company Name",
  logo: "/assets/your-logo.svg",
  primaryColor: "#0066cc",      // Your brand color
  secondaryColor: "#7c3aed",    // Accent color
  darkMode: true
};

/**
 * 🗺️ STEP 3: MAP IMPORTED APPS TO MODULES
 * 
 * Define how each imported app becomes a module in your unified system
 */
const MODULE_MAPPINGS = [
  {
    sourceAppName: "Medical Records System",  // Must match exported appName
    moduleConfig: {
      id: "medical-records",
      name: "Medical Records",
      description: "Patient intake and document routing",
      icon: "FileText",
      path: "/medical-records"
    }
  },
  // Add mappings for your other apps:
  // {
  //   sourceAppName: "Workflow Engine",
  //   moduleConfig: {
  //     id: "workflows",
  //     name: "Workflow Builder",
  //     description: "Visual automation designer",
  //     icon: "Workflow",
  //     path: "/workflows"
  //   }
  // },
];

/**
 * 🚀 MAIN IMPORT FUNCTION
 * Merges all workspaces into unified configuration
 */
export function importAllWorkspaces(): UnifiedSystemConfig {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║         UNIFIED SYSTEM IMPORT STARTING                     ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  
  const allProjects: ResourceReference[] = [];
  const allAgents: ResourceReference[] = [];
  const allFlows: ResourceReference[] = [];
  const modules: Module[] = [];

  // Process each imported workspace
  IMPORTED_WORKSPACES.forEach((workspace, index) => {
    console.log(`\n📦 Processing: ${workspace.metadata.appName}`);
    
    // Collect all projects
    workspace.resources.projects.forEach(project => {
      allProjects.push({
        id: project.id,
        name: project.name,
        type: 'project',
        sourceApp: workspace.metadata.appName,
        apiEndpoint: project.apiEndpoint,
        purpose: project.purpose
      });
      console.log(`  ✓ Project: ${project.name}`);
    });

    // Collect all agents
    workspace.resources.agents.forEach(agent => {
      allAgents.push({
        id: agent.id,
        name: agent.name,
        type: 'agent',
        sourceApp: workspace.metadata.appName,
        url: agent.publicUrl,
        purpose: agent.purpose
      });
      console.log(`  ✓ Agent: ${agent.name}`);
    });

    // Collect all flows
    workspace.resources.flows.forEach(flow => {
      allFlows.push({
        id: flow.id,
        name: flow.name,
        type: 'flow',
        sourceApp: workspace.metadata.appName,
        url: flow.url,
        purpose: flow.purpose
      });
      console.log(`  ✓ Flow: ${flow.name}`);
    });

    // Create module from mapping
    const mapping = MODULE_MAPPINGS.find(
      m => m.sourceAppName === workspace.metadata.appName
    );

    if (mapping) {
      modules.push({
        ...mapping.moduleConfig,
        sourceApp: workspace.metadata.appName,
        resources: {
          projectIds: workspace.resources.projects.map(p => p.id),
          agentIds: workspace.resources.agents.map(a => a.id),
          flowIds: workspace.resources.flows.map(f => f.id)
        }
      });
      console.log(`  ✅ Module created: ${mapping.moduleConfig.name}`);
    } else {
      console.warn(`  ⚠️  No module mapping found for: ${workspace.metadata.appName}`);
    }
  });

  const config: UnifiedSystemConfig = {
    metadata: {
      systemName: UNIFIED_BRANDING.companyName + " Operations Platform",
      createdAt: new Date().toISOString(),
      totalApps: IMPORTED_WORKSPACES.length
    },
    branding: UNIFIED_BRANDING,
    modules,
    allResources: {
      projects: allProjects,
      agents: allAgents,
      flows: allFlows
    }
  };

  console.log("\n╔════════════════════════════════════════════════════════════╗");
  console.log("║         IMPORT COMPLETE                                    ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log(`\n📊 Summary:`);
  console.log(`   • ${modules.length} modules created`);
  console.log(`   • ${allProjects.length} projects unified`);
  console.log(`   • ${allAgents.length} agents integrated`);
  console.log(`   • ${allFlows.length} automation flows connected`);
  console.log("\n✅ Unified configuration ready!");
  console.log("\n📝 Access via: getUnifiedConfig()");

  // Save to localStorage for easy access
  if (typeof window !== 'undefined') {
    localStorage.setItem('unifiedSystemConfig', JSON.stringify(config, null, 2));
  }

  return config;
}

/**
 * 📖 GET UNIFIED CONFIGURATION
 * Returns the merged configuration for use in your app
 */
export function getUnifiedConfig(): UnifiedSystemConfig | null {
  if (typeof window === 'undefined') return null;
  
  const stored = localStorage.getItem('unifiedSystemConfig');
  return stored ? JSON.parse(stored) : null;
}

/**
 * 🔍 HELPER: Find resources by module
 */
export function getResourcesByModule(moduleId: string, config: UnifiedSystemConfig) {
  const module = config.modules.find(m => m.id === moduleId);
  if (!module) return null;

  return {
    projects: config.allResources.projects.filter(p => 
      module.resources.projectIds.includes(p.id)
    ),
    agents: config.allResources.agents.filter(a => 
      module.resources.agentIds.includes(a.id)
    ),
    flows: config.allResources.flows.filter(f => 
      module.resources.flowIds.includes(f.id)
    )
  };
}

// Make available globally
if (typeof window !== 'undefined') {
  (window as any).importAllWorkspaces = importAllWorkspaces;
  (window as any).getUnifiedConfig = getUnifiedConfig;
  (window as any).getResourcesByModule = getResourcesByModule;
}

console.log("✅ Universal Importer loaded!");
console.log("📝 Configure IMPORTED_WORKSPACES, then run: importAllWorkspaces()");
