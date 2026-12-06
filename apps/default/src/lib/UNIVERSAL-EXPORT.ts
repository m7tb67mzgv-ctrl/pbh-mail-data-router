/**
 * ═══════════════════════════════════════════════════════════════
 * UNIVERSAL WORKSPACE DNA EXPORTER
 * ═══════════════════════════════════════════════════════════════
 * 
 * 📋 PASTE THIS FILE INTO ANY EXISTING APP
 * 
 * Location: src/lib/UNIVERSAL-EXPORT.ts
 * 
 * Then call: exportMyWorkspace() from browser console or add button
 * 
 * ═══════════════════════════════════════════════════════════════
 */

export interface UniversalWorkspaceDNA {
  metadata: {
    exportedAt: string;
    appName: string;
    appDescription?: string;
    spaceId: string;
    version: string;
  };
  resources: {
    projects: Array<{
      id: string;
      name: string;
      apiEndpoint: string;
      purpose?: string;
    }>;
    agents: Array<{
      id: string;
      name: string;
      publicId?: string;
      publicUrl?: string;
      purpose?: string;
    }>;
    flows: Array<{
      id: string;
      name: string;
      url: string;
      purpose?: string;
    }>;
  };
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
    logo?: string;
    darkMode?: boolean;
  };
}

/**
 * 🔧 CONFIGURE THIS SECTION FOR EACH APP
 * Replace with actual IDs from your workspace
 */
const APP_CONFIG = {
  appName: "CHANGE ME - App Name",
  appDescription: "CHANGE ME - What this app does",
  spaceId: "CHANGE ME - Your Space ID",
  
  // Paste your project IDs here
  projects: [
    { id: "PROJECT_ID_1", name: "Project Name 1", purpose: "What it stores" },
    { id: "PROJECT_ID_2", name: "Project Name 2", purpose: "What it stores" },
    // Add more...
  ],
  
  // Paste your agent IDs here
  agents: [
    { id: "AGENT_ID_1", name: "Agent Name 1", publicUrl: "https://...", purpose: "What it does" },
    // Add more...
  ],
  
  // Paste your flow IDs here
  flows: [
    { id: "FLOW_ID_1", name: "Flow Name 1", url: "https://...", purpose: "What it automates" },
    // Add more...
  ],
  
  theme: {
    primaryColor: "#3b82f6",
    secondaryColor: "#8b5cf6",
    darkMode: true
  }
};

/**
 * 🚀 MAIN EXPORT FUNCTION
 * Run this to generate migration package
 */
export async function exportMyWorkspace(): Promise<UniversalWorkspaceDNA> {
  const dna: UniversalWorkspaceDNA = {
    metadata: {
      exportedAt: new Date().toISOString(),
      appName: APP_CONFIG.appName,
      appDescription: APP_CONFIG.appDescription,
      spaceId: APP_CONFIG.spaceId,
      version: "1.0.0"
    },
    resources: {
      projects: APP_CONFIG.projects.map(p => ({
        ...p,
        apiEndpoint: `/api/taskade/projects/${p.id}`
      })),
      agents: APP_CONFIG.agents,
      flows: APP_CONFIG.flows
    },
    theme: APP_CONFIG.theme
  };

  // Pretty print to console
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║         WORKSPACE DNA EXPORT COMPLETE                     ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("");
  console.log("📦 Copy the JSON below:");
  console.log("");
  console.log(JSON.stringify(dna, null, 2));
  console.log("");
  console.log("✅ NEXT STEPS:");
  console.log("1. Copy the JSON above");
  console.log("2. Save to a file: workspace-export-" + APP_CONFIG.appName.toLowerCase().replace(/\s/g, '-') + ".json");
  console.log("3. Import into your new unified system");

  // Auto-download JSON file
  downloadJSON(dna, `workspace-export-${APP_CONFIG.appName.toLowerCase().replace(/\s/g, '-')}.json`);

  return dna;
}

/**
 * Helper: Download JSON file
 */
function downloadJSON(data: any, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  
  console.log(`💾 Downloaded: ${filename}`);
}

/**
 * 🔍 AUTO-DETECT WORKSPACE RESOURCES
 * Attempts to discover projects/agents/flows automatically
 */
export async function autoDetectResources() {
  console.log("🔍 Attempting to auto-detect workspace resources...");
  console.log("⚠️ This requires API access - may not work in all apps");
  
  try {
    // This would need actual API endpoints from your app
    console.log("ℹ️ Auto-detection not yet implemented");
    console.log("ℹ️ Please manually configure APP_CONFIG above");
  } catch (error) {
    console.error("Auto-detection failed:", error);
  }
}

// Make available globally for console access
if (typeof window !== 'undefined') {
  (window as any).exportMyWorkspace = exportMyWorkspace;
  (window as any).autoDetectResources = autoDetectResources;
}

console.log("✅ Universal Exporter loaded!");
console.log("📝 Edit APP_CONFIG in this file, then run: exportMyWorkspace()");
