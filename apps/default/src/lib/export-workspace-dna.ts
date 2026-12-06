/**
 * Workspace DNA Export Utility
 * 
 * Use this to export all data from this app for migration to unified system.
 * Copy the generated JSON and paste into the import utility in your new app.
 */

export interface WorkspaceDNA {
  metadata: {
    exportedAt: string;
    appName: string;
    spaceId: string;
    version: string;
  };
  projects: {
    id: string;
    name: string;
    apiEndpoint: string;
  }[];
  agents: {
    id: string;
    name: string;
    publicUrl: string;
  }[];
  flows: {
    id: string;
    name: string;
    url: string;
  }[];
  config: {
    theme?: {
      primaryColor?: string;
      logo?: string;
    };
  };
}

/**
 * Export current workspace configuration
 * This captures the structure, not the data content
 */
export async function exportWorkspaceDNA(): Promise<WorkspaceDNA> {
  const dna: WorkspaceDNA = {
    metadata: {
      exportedAt: new Date().toISOString(),
      appName: "Medical Records Routing System",
      spaceId: "0yh21sy6n5gp3ttt",
      version: "1.0.0"
    },
    projects: [
      {
        id: "ACuwFdiVnTyknrmj",
        name: "📋 Medical Records Intake",
        apiEndpoint: "/api/taskade/projects/ACuwFdiVnTyknrmj"
      },
      {
        id: "mKGafk4dCPYaqCoD",
        name: "🔄 Routing Rules & Logic",
        apiEndpoint: "/api/taskade/projects/mKGafk4dCPYaqCoD"
      },
      {
        id: "QfxxwB95RwhnnuCT",
        name: "📁 Document Repository",
        apiEndpoint: "/api/taskade/projects/QfxxwB95RwhnnuCT"
      },
      {
        id: "BGexVH4WWFzKRHgp",
        name: "👥 Team Directory",
        apiEndpoint: "/api/taskade/projects/BGexVH4WWFzKRHgp"
      },
      {
        id: "BAweoikS7a1pRZYk",
        name: "📊 Analytics & Metrics",
        apiEndpoint: "/api/taskade/projects/BAweoikS7a1pRZYk"
      }
    ],
    agents: [
      {
        id: "01KEWH4Q7QH80WDR8VEP56498Z",
        name: "Intake Flow Software Developer",
        publicUrl: "https://www.taskade.com/a/01KEWH7EG8DZ4DPV5PS1E3QRQY"
      },
      {
        id: "01KET1TBDZATD4MS15JR6QP2A8",
        name: "Medical Records Assistant",
        publicUrl: "https://www.taskade.com/a/01KET1TN4TWE9NV5GZCT0KTVXF"
      }
    ],
    flows: [
      {
        id: "01KEXM1Z0XA3A8YF8ZBQK8E2ZH",
        name: "AI-Powered Task Completion Flow",
        url: "https://www.taskade.com/flows/01KEXM1Z0XA3A8YF8ZBQK8E2ZH"
      },
      {
        id: "01KET1RCEKBR0MCE890JW05JPX",
        name: "🔄 Smart Medical Records Routing",
        url: "https://www.taskade.com/flows/01KET1RCEKBR0MCE890JW05JPX"
      }
    ],
    config: {
      theme: {
        primaryColor: "#3b82f6", // Current blue theme
        logo: undefined // No custom logo yet
      }
    }
  };

  return dna;
}

/**
 * Fetch actual data from projects for migration
 * This pulls the real content for import into new system
 */
export async function exportProjectData(projectId: string) {
  try {
    const response = await fetch(`/api/taskade/projects/${projectId}/tasks`);
    if (!response.ok) throw new Error('Failed to fetch project data');
    return await response.json();
  } catch (error) {
    console.error(`Error exporting project ${projectId}:`, error);
    return null;
  }
}

/**
 * Generate complete migration package
 */
export async function generateMigrationPackage() {
  const dna = await exportWorkspaceDNA();
  
  // Fetch actual data from all projects
  const projectData: Record<string, any> = {};
  
  for (const project of dna.projects) {
    console.log(`Exporting data from ${project.name}...`);
    projectData[project.id] = await exportProjectData(project.id);
  }

  const migrationPackage = {
    ...dna,
    projectData,
    instructions: {
      step1: "Copy this entire JSON object",
      step2: "Paste into the import utility in your new unified app",
      step3: "The new app will recreate all projects, agents, and flows",
      step4: "Add your custom branding (logo, colors) in the new system"
    }
  };

  // Output to console for easy copy
  console.log("=== MIGRATION PACKAGE ===");
  console.log(JSON.stringify(migrationPackage, null, 2));
  
  // Also create downloadable file
  const blob = new Blob([JSON.stringify(migrationPackage, null, 2)], {
    type: 'application/json'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `workspace-dna-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return migrationPackage;
}
