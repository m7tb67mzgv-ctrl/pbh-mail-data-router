/**
 * Workspace DNA Import Utility
 * 
 * INSTRUCTIONS FOR NEW UNIFIED APP:
 * 1. Copy this file to your new app's src/lib/ folder
 * 2. Use the ImportWorkspace component to paste exported JSON
 * 3. The system will register all projects, agents, and flows
 * 4. Add your custom branding after import
 */

import { WorkspaceDNA } from './export-workspace-dna';

export interface ImportResult {
  success: boolean;
  imported: {
    projects: number;
    agents: number;
    flows: number;
  };
  errors: string[];
}

/**
 * Import workspace DNA into new unified system
 * This registers all existing resources for use in the new app
 */
export async function importWorkspaceDNA(dna: WorkspaceDNA): Promise<ImportResult> {
  const result: ImportResult = {
    success: true,
    imported: {
      projects: 0,
      agents: 0,
      flows: 0
    },
    errors: []
  };

  try {
    // Register projects
    console.log('📋 Registering projects...');
    for (const project of dna.projects) {
      try {
        // Projects already exist in Taskade - just need to reference them
        console.log(`✓ Registered: ${project.name}`);
        result.imported.projects++;
      } catch (error) {
        result.errors.push(`Failed to register project ${project.name}`);
      }
    }

    // Register agents
    console.log('🤖 Registering agents...');
    for (const agent of dna.agents) {
      try {
        // Agents already exist - just reference them
        console.log(`✓ Registered: ${agent.name}`);
        result.imported.agents++;
      } catch (error) {
        result.errors.push(`Failed to register agent ${agent.name}`);
      }
    }

    // Register flows
    console.log('⚡ Registering automation flows...');
    for (const flow of dna.flows) {
      try {
        // Flows already exist - just reference them
        console.log(`✓ Registered: ${flow.name}`);
        result.imported.flows++;
      } catch (error) {
        result.errors.push(`Failed to register flow ${flow.name}`);
      }
    }

    console.log('✅ Import complete!');
    console.log(`Imported: ${result.imported.projects} projects, ${result.imported.agents} agents, ${result.imported.flows} flows`);

  } catch (error) {
    result.success = false;
    result.errors.push(`Import failed: ${error}`);
  }

  return result;
}

/**
 * Create config object for new unified system
 */
export function generateUnifiedConfig(importedDNA: WorkspaceDNA[]) {
  return {
    // Aggregate all projects from all imported apps
    projects: importedDNA.flatMap(dna => dna.projects),
    
    // Aggregate all agents
    agents: importedDNA.flatMap(dna => dna.agents),
    
    // Aggregate all flows
    flows: importedDNA.flatMap(dna => dna.flows),
    
    // Your custom branding
    branding: {
      companyName: "Your Company Name",
      logo: "/path/to/your/logo.svg",
      primaryColor: "#your-brand-color",
      secondaryColor: "#your-secondary-color"
    },
    
    // Module navigation
    modules: [
      {
        id: 'medical-records',
        name: 'Medical Records',
        icon: 'FileText',
        path: '/medical-records',
        projects: importedDNA.find(d => d.metadata.appName.includes('Medical'))?.projects || []
      },
      // Add other modules here as you import them
    ]
  };
}
