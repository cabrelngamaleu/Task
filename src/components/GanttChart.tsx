import React, { useState } from 'react';
import { Project } from '../types';
import { Calendar, Filter, Layers } from 'lucide-react';

interface GanttChartProps {
  projects: Project[];
}

const MONTHS = ['Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export default function GanttChart({ projects }: GanttChartProps) {
  const [poleFilter, setPoleFilter] = useState<'ALL' | 'IT' | 'TECH'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'En cours' | 'À démarrer' | 'Terminé'>('ALL');

  // Map period text to months array for rendering bars
  const getMonthsForPeriod = (period: string): string[] => {
    const p = period.toLowerCase();
    if (p.includes('juin - décembre') || p.includes('juin - decembre')) {
      return MONTHS;
    }
    if (p.includes('juillet - octobre')) {
      return ['Juillet', 'Août', 'Septembre', 'Octobre'];
    }
    if (p.includes('juin - septembre')) {
      return ['Juin', 'Juillet', 'Août', 'Septembre'];
    }
    if (p.includes('juin - août') || p.includes('juin - aout')) {
      return ['Juin', 'Juillet', 'Août'];
    }
    if (p.includes('juin - juillet')) {
      return ['Juin', 'Juillet'];
    }
    if (p.includes('juillet - août') || p.includes('juillet - aout')) {
      return ['Juillet', 'Août'];
    }
    if (p.includes('août - septembre') || p.includes('aout - septembre')) {
      return ['Août', 'Septembre'];
    }
    if (p.includes('juin')) {
      return ['Juin'];
    }
    if (p.includes('juillet')) {
      return ['Juillet'];
    }
    if (p.includes('août') || p.includes('aout')) {
      return ['Août'];
    }
    if (p.includes('septembre')) {
      return ['Septembre'];
    }
    if (p.includes('octobre')) {
      return ['Octobre'];
    }
    return ['Juin']; // default fallback
  };

  const filteredProjects = projects.filter(p => {
    const poleOk = poleFilter === 'ALL' || p.pole === poleFilter;
    const statusOk = statusFilter === 'ALL' || p.status === statusFilter;
    return poleOk && statusOk;
  });

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-medium font-display text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            Planning de Gantt interactif 2026
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Visualisation des calendriers prévisionnels et de l'avancement réel de chaque projet
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Pole Filter */}
          <div className="flex items-center gap-1 bg-zinc-50 dark:bg-zinc-800 p-1 rounded-lg text-xs border border-zinc-100 dark:border-zinc-700">
            <button
              onClick={() => setPoleFilter('ALL')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                poleFilter === 'ALL'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-medium shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setPoleFilter('IT')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                poleFilter === 'IT'
                  ? 'bg-sky-500 text-white font-medium shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Pôle IT
            </button>
            <button
              onClick={() => setPoleFilter('TECH')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                poleFilter === 'TECH'
                  ? 'bg-emerald-600 text-white font-medium shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Pôle TECH
            </button>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 bg-zinc-50 dark:bg-zinc-800 p-1 rounded-lg text-xs border border-zinc-100 dark:border-zinc-700">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                statusFilter === 'ALL'
                  ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-medium shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Tous statuts
            </button>
            <button
              onClick={() => setStatusFilter('En cours')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                statusFilter === 'En cours'
                  ? 'bg-zinc-800 dark:bg-zinc-100 text-white dark:text-zinc-900 font-medium'
                  : 'text-zinc-500'
              }`}
            >
              En cours
            </button>
            <button
              onClick={() => setStatusFilter('À démarrer')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                statusFilter === 'À démarrer'
                  ? 'bg-amber-500 text-white font-medium'
                  : 'text-zinc-500'
              }`}
            >
              À démarrer
            </button>
          </div>
        </div>
      </div>

      {/* Gantt Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header row */}
          <div className="grid grid-cols-12 border-b border-zinc-100 dark:border-zinc-800 pb-3 mb-2 font-medium text-xs text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            <div className="col-span-5 pl-2">Projet (Pôle / Avancement)</div>
            {MONTHS.map(m => (
              <div key={m} className="col-span-1 text-center font-display">
                {m}
              </div>
            ))}
          </div>

          {/* Rows */}
          <div className="space-y-2 cursor-default">
            {filteredProjects.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 text-xs font-sans">
                Aucun projet ne correspond aux filtres sélectionnés.
              </div>
            ) : (
              filteredProjects.map(p => {
                const activeMonths = getMonthsForPeriod(p.period);
                const isIT = p.pole === 'IT';

                return (
                  <div
                    key={p.id}
                    className="grid grid-cols-12 items-center py-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/40 rounded-xl transition-colors group px-2"
                  >
                    {/* Project Information */}
                    <div className="col-span-5 pr-4 flex flex-col justify-center">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            p.priority === 'Critique'
                              ? 'bg-red-500 animate-pulse'
                              : p.priority === 'Haute'
                              ? 'bg-amber-500'
                              : 'bg-zinc-400'
                          }`}
                          title={`Priorité ${p.priority}`}
                        />
                        <span className="font-medium text-zinc-800 dark:text-zinc-200 text-xs sm:text-sm truncate max-w-[280px]">
                          {p.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-400 dark:text-zinc-500">
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono uppercase tracking-tight text-[9px] ${
                            isIT
                              ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-300'
                              : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300'
                          }`}
                        >
                          {p.pole}
                        </span>
                        <span className="font-mono">Resp: {p.responsible}</span>
                        <span className="font-mono ml-auto font-medium text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-1 rounded">
                          {p.progress}%
                        </span>
                      </div>
                    </div>

                    {/* Gantt Bar mapping */}
                    {MONTHS.map((m, mIdx) => {
                      const isMonthActive = activeMonths.includes(m);
                      
                      // Calculate the progress slice of this bar if active
                      // A simplistic rendering of the progress: we paint the active cells.
                      let cellStyle = '';
                      let barContent = null;

                      if (isMonthActive) {
                        const activeIndex = activeMonths.indexOf(m);
                        const progressRatio = p.progress / 100;
                        const totalActiveMonths = activeMonths.length;
                        
                        // Simple logic: color based on progress. If progress is 50% and we have 2 months, 1st month is 100% colored, 2nd is 0%.
                        const monthProgressTarget = (activeIndex + 1) / totalActiveMonths;
                        const prevMonthProgressTarget = activeIndex / totalActiveMonths;
                        
                        let fillPercentage = 0;
                        if (progressRatio >= monthProgressTarget) {
                          fillPercentage = 100;
                        } else if (progressRatio > prevMonthProgressTarget) {
                          fillPercentage = ((progressRatio - prevMonthProgressTarget) * totalActiveMonths) * 100;
                        }

                        barContent = (
                          <div className="w-full h-5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-[2px] relative group-hover:scale-y-110 transition-transform">
                            {/* Base schedule block */}
                            <div className={`absolute inset-[2px] rounded-full opacity-30 ${isIT ? 'bg-sky-400' : 'bg-emerald-400'}`} />
                            
                            {/* Progress Fill */}
                            <div
                              style={{ width: `${fillPercentage}%` }}
                              className={`h-full rounded-full transition-all duration-300 ${isIT ? 'bg-sky-500' : 'bg-emerald-600'}`}
                            />
                            
                            {/* Tiny hover helper */}
                            {fillPercentage > 0 && (
                              <div className="absolute inset-0 flex items-center justify-center text-[8px] font-mono font-semibold text-white pointer-events-none drop-shadow-sm">
                                {fillPercentage === 100 ? '✓' : `${Math.round(fillPercentage)}%`}
                              </div>
                            )}
                          </div>
                        );
                      }

                      return (
                        <div
                          key={m}
                          className="col-span-1 flex items-center justify-center relative px-0.5"
                        >
                          {barContent}
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-[10px] text-zinc-400">
        <span className="font-mono">LÉGENDE:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-3 bg-sky-200 dark:bg-sky-950/40 rounded border border-sky-300/40" />
          <span>Pôle Informatique (Prévu)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-3 bg-sky-500 rounded" />
          <span>Pôle Informatique (Réalisé)</span>
        </div>
        <span className="text-zinc-350 dark:text-zinc-650">|</span>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-3 bg-emerald-200 dark:bg-emerald-950/40 rounded border border-emerald-300/40" />
          <span>Dép. Technique (Prévu)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-3 bg-emerald-600 rounded" />
          <span>Dép. Technique (Réalisé)</span>
        </div>
        <span className="ml-auto text-zinc-400 italic">
          Passer la souris sur les cellules pour l'état d'avancement par mois.
        </span>
      </div>
    </div>
  );
}
