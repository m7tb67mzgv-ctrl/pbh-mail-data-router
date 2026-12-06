import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Clock, Target } from 'lucide-react';
import axios from 'axios';
import { cn } from '../lib/utils';

interface Metric {
  id: string;
  name: string;
  value: number;
  category: string;
  lastUpdated: string;
}

export function AnalyticsDashboard() {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadMetrics = async () => {
    try {
      const response = await axios.get('/api/taskade/projects/BAweoikS7a1pRZYk/nodes');
      const nodes = response.data.payload.nodes || [];
      
      const metricsData = nodes.map((node: any) => ({
        id: node.id,
        name: node.fieldValues['/attributes/@met01'] || '',
        value: node.fieldValues['/attributes/@met02'] || 0,
        category: node.fieldValues['/attributes/@met03'] || '',
        lastUpdated: node.fieldValues['/attributes/@met04'] || ''
      }));
      
      setMetrics(metricsData);
    } catch (error) {
      console.error('Failed to load metrics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'opt-efficiency':
        return <Target className="w-5 h-5" />;
      case 'opt-workload':
        return <BarChart3 className="w-5 h-5" />;
      case 'opt-response':
        return <Clock className="w-5 h-5" />;
      default:
        return <TrendingUp className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'opt-efficiency':
        return 'from-emerald-500 to-green-600';
      case 'opt-workload':
        return 'from-blue-500 to-cyan-600';
      case 'opt-response':
        return 'from-amber-500 to-orange-600';
      default:
        return 'from-slate-500 to-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-slate-400">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Analytics Dashboard</h2>
          <p className="text-slate-400 mt-1">Real-time performance metrics</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const hasValue = metric.value > 0;
          return (
            <motion.div
              key={metric.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                'relative overflow-hidden rounded-2xl border backdrop-blur-lg',
                'bg-white/5 border-white/10 hover:border-white/20',
                'transition-all duration-300 hover:scale-105'
              )}
            >
              {/* Gradient Background */}
              <div className={cn(
                'absolute inset-0 opacity-10 bg-gradient-to-br',
                getCategoryColor(metric.category)
              )} />
              
              <div className="relative p-6">
                {/* Icon */}
                <div className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
                  'bg-gradient-to-br',
                  getCategoryColor(metric.category)
                )}>
                  {getCategoryIcon(metric.category)}
                </div>

                {/* Metric Name */}
                <h3 className="text-sm font-medium text-slate-400 mb-2">
                  {metric.name}
                </h3>

                {/* Value */}
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-white">
                    {hasValue ? metric.value.toLocaleString() : '—'}
                  </span>
                  {metric.name.includes('Rate') && hasValue && (
                    <span className="text-lg text-slate-400">%</span>
                  )}
                </div>

                {/* Last Updated */}
                {metric.lastUpdated && (
                  <p className="text-xs text-slate-500 mt-3">
                    Updated {new Date(metric.lastUpdated).toLocaleDateString()}
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Empty State */}
      {metrics.length === 0 && (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-300 mb-2">No metrics yet</h3>
          <p className="text-slate-500">Analytics will appear as data flows through the system</p>
        </div>
      )}
    </div>
  );
}
