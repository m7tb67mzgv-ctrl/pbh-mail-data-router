/**
 * ═══════════════════════════════════════════════════════════════
 * 🔥 PHOENIX BEHAVIORAL HEALTHCARE - WORKSPACE DNA EXPORT
 * ═══════════════════════════════════════════════════════════════
 * 
 * Pre-configured for: File Harmony Dashboard
 * Organization: Phoenix Behavioral Healthcare
 * 
 * ✅ ALL YOUR WORKSPACE DNA IS ALREADY CONFIGURED BELOW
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
 * 🔥 PHOENIX BEHAVIORAL HEALTHCARE CONFIGURATION
 * ✅ Already configured with your exact workspace DNA
 */
const PHOENIX_APP_CONFIG = {
  appName: "File Harmony Dashboard",
  appDescription: "Dropbox document intelligence & AI consolidation system for Phoenix Behavioral Healthcare",
  spaceId: "0yh21sy6n5gp3ttt",
  
  /**
   * 📁 YOUR PROJECTS (5 total)
   */
  projects: [
    { 
      id: "mKGafk4dCPYaqCoD", 
      name: "🔄 Routing Rules & Logic", 
      purpose: "AI-powered document routing and categorization rules" 
    },
    { 
      id: "QfxxwB95RwhnnuCT", 
      name: "📁 Document Repository", 
      purpose: "Central storage for processed documents" 
    },
    { 
      id: "BAweoikS7a1pRZYk", 
      name: "📊 Analytics & Metrics", 
      purpose: "Document processing analytics and insights" 
    },
    { 
      id: "BGexVH4WWFzKRHgp", 
      name: "👥 Team Directory", 
      purpose: "Team member profiles and access management" 
    },
    { 
      id: "ACuwFdiVnTyknrmj", 
      name: "📋 Medical Records Intake", 
      purpose: "Patient record intake and processing" 
    }
  ],
  
  /**
   * 🤖 YOUR AI AGENTS (3 total)
   */
  agents: [
    { 
      id: "01KEWH4Q7QH80WDR8VEP56498Z", 
      name: "Intake Flow Software Developer", 
      publicId: "01KEWH7EG8DZ4DPV5PS1E3QRQY",
      publicUrl: "https://www.taskade.com/a/01KEWH7EG8DZ4DPV5PS1E3QRQY",
      purpose: "Assists with intake workflow development and automation" 
    },
    { 
      id: "01KET1TBDZATD4MS15JR6QP2A8", 
      name: "Medical Records Assistant", 
      publicId: "01KET1TN4TWE9NV5GZCT0KTVXF",
      publicUrl: "https://www.taskade.com/a/01KET1TN4TWE9NV5GZCT0KTVXF",
      purpose: "Guides users through medical record intake and processing" 
    },
    {
      id: "01KQGGNEJMBHCX1FR4GVBV0MC1",
      name: "Workspace Assistant",
      publicId: undefined,
      publicUrl: undefined,
      purpose: "Comprehensive workspace guide — navigates staff across records, routing, analytics, team, documents, and all portal sections with contextual next-action suggestions"
    }
  ],
  
  /**
   * ⚡ YOUR AUTOMATION FLOWS (2 total)
   */
  flows: [
    { 
      id: "01KEXM1Z0XA3A8YF8ZBQK8E2ZH", 
      name: "AI-Powered Task Completion Flow", 
      url: "https://www.taskade.com/flows/01KEXM1Z0XA3A8YF8ZBQK8E2ZH",
      purpose: "Automates task completion with AI assistance" 
    },
    { 
      id: "01KET1RCEKBR0MCE890JW05JPX", 
      name: "🔄 Smart Medical Records Routing", 
      url: "https://www.taskade.com/flows/01KET1RCEKBR0MCE890JW05JPX",
      purpose: "Intelligent routing of medical records based on content analysis" 
    }
  ],
  
  /**
   * 🎨 PHOENIX BEHAVIORAL HEALTHCARE BRANDING
   */
  theme: {
    primaryColor: "#d4a574",      // Phoenix gold
    secondaryColor: "#1a1a1a",    // Elegant black
    logo: "https://files.taskade.com/space-files/f078cf1d-d1a9-4492-9b1a-b6559d8dd5be/original/phoenix_web_logo.png",
    darkMode: true
  }
};

/**
 * 🚀 EXPORT YOUR PHOENIX WORKSPACE DNA
 * Run this to generate your migration package
 */
export async function exportPhoenixWorkspace(): Promise<UniversalWorkspaceDNA> {
  const dna: UniversalWorkspaceDNA = {
    metadata: {
      exportedAt: new Date().toISOString(),
      appName: PHOENIX_APP_CONFIG.appName,
      appDescription: PHOENIX_APP_CONFIG.appDescription,
      spaceId: PHOENIX_APP_CONFIG.spaceId,
      version: "1.0.0"
    },
    resources: {
      projects: PHOENIX_APP_CONFIG.projects.map(p => ({
        ...p,
        apiEndpoint: `/api/taskade/projects/${p.id}`
      })),
      agents: PHOENIX_APP_CONFIG.agents,
      flows: PHOENIX_APP_CONFIG.flows
    },
    theme: PHOENIX_APP_CONFIG.theme
  };

  // Pretty print to console
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║   🔥 PHOENIX BEHAVIORAL HEALTHCARE DNA EXPORT              ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("");
  console.log("📦 App: File Harmony Dashboard");
  console.log(`📊 Resources: ${PHOENIX_APP_CONFIG.projects.length} projects, ${PHOENIX_APP_CONFIG.agents.length} agents, ${PHOENIX_APP_CONFIG.flows.length} flows (1 agent is private — no public URL)`)
  console.log("");
  console.log("📋 COPY THE JSON BELOW:");
  console.log("═".repeat(60));
  console.log("");
  console.log(JSON.stringify(dna, null, 2));
  console.log("");
  console.log("═".repeat(60));
  console.log("");
  console.log("✅ NEXT STEPS:");
  console.log("1. ✓ JSON copied to clipboard (auto-download below)");
  console.log("2. Save to: phoenix-file-harmony-export.json");
  console.log("3. Import into your unified Phoenix platform");

  // Auto-download JSON file
  downloadJSON(dna, "phoenix-file-harmony-export.json");

  // Copy to clipboard
  try {
    await navigator.clipboard.writeText(JSON.stringify(dna, null, 2));
    console.log("📋 ✓ Copied to clipboard!");
  } catch (err) {
    console.log("ℹ️  Manual copy required (auto-copy not available)");
  }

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
 * 📊 PREVIEW YOUR WORKSPACE DNA
 * See what will be exported without downloading
 */
export function previewPhoenixDNA() {
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║   🔥 PHOENIX WORKSPACE DNA PREVIEW                         ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("");
  console.log("📱 App:", PHOENIX_APP_CONFIG.appName);
  console.log("📝 Description:", PHOENIX_APP_CONFIG.appDescription);
  console.log("");
  console.log("📁 PROJECTS:");
  PHOENIX_APP_CONFIG.projects.forEach((p, i) => {
    console.log(`  ${i + 1}. ${p.name}`);
    console.log(`     Purpose: ${p.purpose}`);
    console.log(`     ID: ${p.id}`);
  });
  console.log("");
  console.log("🤖 AI AGENTS:");
  PHOENIX_APP_CONFIG.agents.forEach((a, i) => {
    console.log(`  ${i + 1}. ${a.name}`);
    console.log(`     Purpose: ${a.purpose}`);
    console.log(`     URL: ${a.publicUrl}`);
  });
  console.log("");
  console.log("⚡ AUTOMATION FLOWS:");
  PHOENIX_APP_CONFIG.flows.forEach((f, i) => {
    console.log(`  ${i + 1}. ${f.name}`);
    console.log(`     Purpose: ${f.purpose}`);
    console.log(`     URL: ${f.url}`);
  });
  console.log("");
  console.log("🎨 BRANDING:");
  console.log(`   Logo: ${PHOENIX_APP_CONFIG.theme.logo}`);
  console.log(`   Primary Color: ${PHOENIX_APP_CONFIG.theme.primaryColor}`);
  console.log(`   Secondary Color: ${PHOENIX_APP_CONFIG.theme.secondaryColor}`);
  console.log("");
  console.log("✅ Run exportPhoenixWorkspace() to generate export file");
}

// Make available globally for console access
if (typeof window !== 'undefined') {
  (window as any).exportPhoenixWorkspace = exportPhoenixWorkspace;
  (window as any).previewPhoenixDNA = previewPhoenixDNA;
}

console.log("✅ Phoenix DNA Exporter loaded!");
console.log("🔍 Run: previewPhoenixDNA() to see your workspace");
console.log("🚀 Run: exportPhoenixWorkspace() to export");
