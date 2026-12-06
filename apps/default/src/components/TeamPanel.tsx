import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Mail, Briefcase, Scale, AlertCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import { cn } from '../lib/utils';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  email: string;
  status: string;
}

export function TeamPanel() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTeam();
  }, []);

  const loadTeam = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/taskade/projects/BGexVH4WWFzKRHgp/nodes');
      const nodes = response.data.payload.nodes || [];
      
      const teamData = nodes.map((node: any) => ({
        id: node.id,
        name: node.fieldValues['/attributes/@tm01'] || '',
        role: node.fieldValues['/attributes/@tm02'] || '',
        specialty: node.fieldValues['/attributes/@tm03'] || '',
        email: node.fieldValues['/attributes/@tm04'] || '',
        status: node.fieldValues['/attributes/@tm05'] || ''
      }));
      
      setTeam(teamData);
    } catch (error) {
      console.error('Failed to load team:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'opt-consultant': return <Briefcase className="w-5 h-5" />;
      case 'opt-legal': return <Scale className="w-5 h-5" />;
      case 'opt-executive': return <AlertCircle className="w-5 h-5" />;
      case 'opt-escalation': return <AlertTriangle className="w-5 h-5" />;
      default: return <Users className="w-5 h-5" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'opt-consultant': return 'from-blue-500 to-cyan-600';
      case 'opt-legal': return 'from-purple-500 to-violet-600';
      case 'opt-executive': return 'from-orange-500 to-yellow-600';
      case 'opt-escalation': return 'from-red-500 to-orange-600';
      default: return 'from-slate-500 to-slate-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'opt-available': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'opt-busy': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'opt-away': return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const groupedTeam = team.reduce((acc, member) => {
    const role = member.role || 'opt-other';
    const hasRole = acc[role];
    if (!hasRole) {
      acc[role] = [];
    }
    acc[role].push(member);
    return acc;
  }, {} as Record<string, TeamMember[]>);

  const roleLabels: Record<string, string> = {
    'opt-consultant': 'Consultants',
    'opt-legal': 'Legal Team',
    'opt-executive': 'Executive Management',
    'opt-escalation': 'Escalation Managers'
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Team Directory</h2>
        <p className="text-slate-400 mt-1">{team.length} team members</p>
      </div>

      {/* Team Groups */}
      {isLoading ? (
        <div className="text-center py-12 text-slate-400">
          Loading team members...
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedTeam).map(([role, members]) => (
            <div key={role} className="space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <div className={cn('w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center', getRoleColor(role))}>
                  {getRoleIcon(role)}
                </div>
                {roleLabels[role] || 'Other'}
                <span className="text-sm text-slate-400 font-normal ml-2">({members.length})</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {members.map((member, index) => (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-5 hover:bg-white/10 transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={cn('w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center', getRoleColor(role))}>
                            {getRoleIcon(role)}
                          </div>
                          <div>
                            <h4 className="font-bold text-white">{member.name}</h4>
                            <p className="text-sm text-slate-400">{member.specialty}</p>
                          </div>
                        </div>
                        <span className={cn('px-2 py-1 rounded-full text-xs font-medium border capitalize', getStatusColor(member.status))}>
                          {member.status.replace('opt-', '')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Mail className="w-4 h-4" />
                        <a href={`mailto:${member.email}`} className="hover:text-cyan-400 transition-colors">
                          {member.email}
                        </a>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
