import React, { useState, useMemo } from 'react';
import { Project, Pole } from '../types';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  User,
  Clock,
  CheckCircle2,
  ListTodo,
  Sparkles,
  Info
} from 'lucide-react';

interface GlobalCalendarProps {
  projects: Project[];
}

interface ScheduledMilestone {
  day: number;
  project: Project;
  step: string;
  isDeliverable: boolean;
  stepIndex: number;
}

const frenchMonths = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const daysOfWeek = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const GlobalCalendar: React.FC<GlobalCalendarProps> = ({ projects }) => {
  const currentYear = 2026;
  
  // Default active month is June 2026 (the start of the active action plan periods)
  const [currentMonthIndex, setCurrentMonthIndex] = useState(5); // 5 is June
  const [selectedDay, setSelectedDay] = useState<number | null>(12); // Start with 12th as active demo day
  const [selectedPole, setSelectedPole] = useState<string>('ALL');

  // Get days count and first day starting offset for the current month in 2026
  const { daysInMonth, startOffset } = useMemo(() => {
    // new Date(year, monthIndex + 1, 0) gives the last day of the current month
    const totalDays = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
    
    // Get start day of the week (0 = Sunday, 1 = Monday, etc.)
    let dayOfWeek = new Date(currentYear, currentMonthIndex, 1).getDay();
    
    // Convert to 0 = Monday, 6 = Sunday for our grid display
    const offset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    return { daysInMonth: totalDays, startOffset: offset };
  }, [currentMonthIndex]);

  // Generate milestones for this month
  const milestones = useMemo(() => {
    const list: ScheduledMilestone[] = [];
    
    const filteredProjects = selectedPole === 'ALL'
      ? projects
      : projects.filter(p => p.pole === selectedPole);

    filteredProjects.forEach(project => {
      const periodLower = project.period.toLowerCase();
      
      // Find starting and ending month indices spanned by the project
      let startIndex = -1;
      let endIndex = -1;
      
      frenchMonths.forEach((m, idx) => {
        if (periodLower.includes(m.toLowerCase())) {
          if (startIndex === -1) startIndex = idx;
          endIndex = idx;
        }
      });
      
      // Check for explicit hyphen format ranges like "Juin - Août"
      const rangeParts = periodLower.split('-');
      if (rangeParts.length === 2) {
        const startPart = rangeParts[0].trim();
        const endPart = rangeParts[1].trim();
        
        const sIdx = frenchMonths.findIndex(m => startPart.includes(m.toLowerCase()));
        const eIdx = frenchMonths.findIndex(m => endPart.includes(m.toLowerCase()));
        
        if (sIdx !== -1) startIndex = sIdx;
        if (eIdx !== -1) endIndex = eIdx;
      }
      
      // Default to June if parsing completely fails to find a month
      if (startIndex === -1) {
        startIndex = 5;
        endIndex = 5;
      }
      
      // If our current selected month is within the project range
      if (currentMonthIndex >= startIndex && currentMonthIndex <= endIndex) {
        const totalMonths = endIndex - startIndex + 1;
        const currentMonthOffset = currentMonthIndex - startIndex;
        
        const steps = project.steps;
        const totalSteps = steps.length;
        
        // Find steps allocated for this specific month in the range
        const allocatedSteps: { step: string; globalIndex: number }[] = [];
        steps.forEach((step, stepIdx) => {
          const targetMonthOffset = Math.floor((stepIdx / Math.max(1, totalSteps)) * totalMonths);
          if (targetMonthOffset === currentMonthOffset) {
            allocatedSteps.push({ step, globalIndex: stepIdx });
          }
        });
        
        const numAllocated = allocatedSteps.length;
        
        // Distribute mapped steps nicely inside the month's calendar grid days
        allocatedSteps.forEach((sObj, idxInMonth) => {
          let day = 5;
          if (numAllocated > 1) {
            // Distribute across days 4 to 26 nicely
            day = Math.floor(4 + (idxInMonth / (numAllocated - 1)) * 21);
          } else {
            // Single step middle-alignment, offset slightly by project num to spread
            const offset = (project.num % 6) * 3;
            day = 10 + offset;
          }
          
          // Ensure day is valid
          day = Math.max(1, Math.min(daysInMonth, day));
          
          list.push({
            day,
            project,
            step: sObj.step,
            isDeliverable: false,
            stepIndex: sObj.globalIndex
          });
        });
        
        // Final deliverable added on the final month of the range
        if (currentMonthIndex === endIndex) {
          list.push({
            day: Math.max(daysInMonth - 2, 1), // e.g. 28th / 29th
            project,
            step: `Livrable final : ${project.deliverables}`,
            isDeliverable: true,
            stepIndex: totalSteps
          });
        }
      }
    });
    
    return list;
  }, [projects, currentMonthIndex, daysInMonth, selectedPole]);

  // Index milestones by day number for fast layout lookup
  const milestonesByDay = useMemo(() => {
    const map: Record<number, ScheduledMilestone[]> = {};
    milestones.forEach(m => {
      if (!map[m.day]) map[m.day] = [];
      map[m.day].push(m);
    });
    return map;
  }, [milestones]);

  // Month navigation callbacks
  const handlePrevMonth = () => {
    setCurrentMonthIndex(prev => (prev === 0 ? 11 : prev - 1));
    setSelectedDay(null); // Reset day focus
  };

  const handleNextMonth = () => {
    setCurrentMonthIndex(prev => (prev === 11 ? 0 : prev + 1));
    setSelectedDay(null); // Reset day focus
  };

  // Get active items for the selected day in details view
  const selectedDayMilestones = selectedDay ? milestonesByDay[selectedDay] || [] : [];
  
  // List of all active projects in the current month
  const activeProjectsThisMonth = useMemo(() => {
    const projSet = new Set<string>();
    const list: Project[] = [];
    milestones.forEach(m => {
      if (!projSet.has(m.project.id)) {
        projSet.add(m.project.id);
        list.push(m.project);
      }
    });
    return list;
  }, [milestones]);

  return (
    <div className="glass-card rounded-2xl p-6 relative overflow-hidden" id="mama-global-calendar">
      {/* Absolute faint top background blur */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 dark:bg-sky-400/5 blur-[80px] pointer-events-none rounded-full" />
      
      <div className="flex flex-col xl:flex-row gap-6">
        
        {/* Left Side: Calendar Grid Panel */}
        <div className="xl:col-span-2 flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-200/40 dark:border-zinc-800/55 mb-5 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-sky-500/10 dark:bg-sky-400/10 text-sky-600 dark:text-sky-400 rounded-xl">
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 font-display uppercase tracking-tight">
                  Grand Planning Mensuel 2026
                </h3>
                <p className="text-[10px] text-zinc-400 font-medium">
                  Synchronisation globale des {projects.length} axes d’action MaMa Holding S.A.
                </p>
              </div>
            </div>

            {/* Selection Month Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-zinc-200/55 dark:hover:bg-zinc-800/30 text-zinc-500 dark:text-zinc-400 rounded-lg border border-transparent hover:border-zinc-200/30 transition-all cursor-pointer outline-none"
                title="Mois précédent"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                value={currentMonthIndex}
                onChange={e => {
                  setCurrentMonthIndex(parseInt(e.target.value));
                  setSelectedDay(null);
                }}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-805 dark:text-zinc-50 hover:bg-zinc-50 transition-colors cursor-pointer outline-none"
              >
                {frenchMonths.map((m, idx) => (
                  <option key={idx} value={idx}>
                    {m} {currentYear}
                  </option>
                ))}
              </select>

              <button
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-zinc-200/55 dark:hover:bg-zinc-800/30 text-zinc-500 dark:text-zinc-400 rounded-lg border border-transparent hover:border-zinc-200/30 transition-all cursor-pointer outline-none"
                title="Mois suivant"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filtering controls for Pole (IT or TECH) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 p-3 rounded-2xl bg-zinc-50/50 dark:bg-zinc-900/15 border border-zinc-200/35 dark:border-zinc-800/20">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-zinc-400 dark:text-zinc-500 tracking-wider font-mono mr-1">
                Filtrer par pôle :
              </span>
              {[
                { id: 'ALL', label: 'Tous les pôles' },
                { id: 'IT', label: 'Informatique (IT)' },
                { id: 'TECH', label: 'Technique (TECH)' },
                { id: 'PILOTAGE', label: 'Pilotage' }
              ].map(pItem => {
                const isActive = selectedPole === pItem.id;
                return (
                  <button
                    key={pItem.id}
                    onClick={() => {
                      setSelectedPole(pItem.id);
                      setSelectedDay(null); // Reset selected day since grid content shifts
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer outline-none ${
                      isActive
                        ? 'bg-sky-500/15 text-sky-850 dark:text-sky-300 border-sky-500/30 font-bold shadow-xs'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-800/40 text-zinc-650 dark:text-zinc-400'
                    }`}
                  >
                    {pItem.label}
                  </button>
                );
              })}
            </div>
            <div className="text-[10px] font-mono text-zinc-400">
              {milestones.length} jalon{milestones.length > 1 ? 's' : ''} trouvé{milestones.length > 1 ? 's' : ''}
            </div>
          </div>

          {/* Quick Info Bar */}
          <div className="flex flex-wrap items-center gap-4 text-[10px] mb-4 text-zinc-450 dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Critique / Prioritaire
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Priorité Haute
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-500" />
              Priorité Moyenne
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              Livrable Majeur du Projet
            </span>
          </div>

          {/* Calendar Grid Sheet */}
          <div className="border border-zinc-200/40 dark:border-zinc-800/70 rounded-2xl overflow-hidden bg-white/10 dark:bg-zinc-950/5 p-2">
            
            {/* Days of week header */}
            <div className="grid grid-cols-7 text-center pb-2 border-b border-zinc-100/50 dark:border-zinc-850/60 font-mono text-[10px] font-bold text-zinc-400 dark:text-zinc-500 tracking-wider">
              {daysOfWeek.map(day => (
                <div key={day} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Days Sheet Cells */}
            <div className="grid grid-cols-7 gap-1 mt-1">
              
              {/* Empty offsets for the first week */}
              {Array.from({ length: startOffset }).map((_, idx) => (
                <div
                  key={`offset-${idx}`}
                  className="min-h-[50px] sm:min-h-[70px] bg-zinc-50/20 dark:bg-zinc-900/5 rounded-xl opacity-30 cursor-not-allowed border border-transparent"
                />
              ))}

              {/* Day cells */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNumber = idx + 1;
                const isSelected = selectedDay === dayNumber;
                const dayMilestones = milestonesByDay[dayNumber] || [];
                const hasMilestones = dayMilestones.length > 0;
                
                // Track highest priority code on this day
                const hasCritique = dayMilestones.some(m => m.project.priority === 'Critique');
                const hasHaute = dayMilestones.some(m => m.project.priority === 'Haute');
                const hasDeliverables = dayMilestones.some(m => m.isDeliverable);

                return (
                  <button
                    key={`day-${dayNumber}`}
                    onClick={() => setSelectedDay(dayNumber)}
                    className={`min-h-[52px] sm:min-h-[72px] p-1.5 sm:p-2 rounded-xl border flex flex-col justify-between transition-all outline-none text-left relative group ${
                      isSelected
                        ? 'bg-sky-500/15 border-sky-500/50 text-sky-850 dark:text-sky-300 ring-1 ring-sky-500/20'
                        : hasMilestones
                        ? 'bg-white/60 hover:bg-sky-50/40 dark:bg-zinc-900/20 dark:hover:bg-zinc-850/30 border-zinc-200/50 dark:border-zinc-800/40 text-zinc-800 dark:text-zinc-100 hover:border-zinc-350 dark:hover:border-zinc-650 cursor-pointer'
                        : 'bg-transparent hover:bg-zinc-100/40 dark:hover:bg-zinc-900/10 border-transparent text-zinc-405 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer'
                    }`}
                  >
                    {/* Day Number Label */}
                    <span className={`text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                      isSelected 
                        ? 'bg-sky-500 text-white dark:bg-sky-400 dark:text-zinc-950 shadow-xs' 
                        : 'text-zinc-700 dark:text-zinc-300'
                    }`}>
                      {dayNumber}
                    </span>

                    {/* Milestones Visual Indicators */}
                    {hasMilestones && (
                      <div className="mt-1 w-full flex flex-col gap-0.5 no-scrollbar max-y-[32px] overflow-hidden">
                        
                        {/* Desktop: small pills showing snippets, up to 2 items */}
                        <div className="hidden sm:flex flex-col gap-0.5 w-full">
                          {dayMilestones.slice(0, 2).map((m, mIdx) => (
                            <div
                              key={mIdx}
                              className={`text-[8px] px-1 py-0.5 rounded truncate font-mono select-none font-medium ${
                                m.isDeliverable
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/10'
                                  : m.project.priority === 'Critique'
                                  ? 'bg-red-500/15 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                                  : m.project.priority === 'Haute'
                                  ? 'bg-amber-500/15 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400'
                                  : 'bg-sky-500/15 text-sky-700 dark:bg-sky-950/20 dark:text-sky-400'
                              }`}
                            >
                              {m.project.name.substring(0, 10)}...
                            </div>
                          ))}
                          {dayMilestones.length > 2 && (
                            <span className="text-[7px] text-zinc-400 dark:text-zinc-500 font-mono italic font-bold">
                              +{dayMilestones.length - 2} autres
                            </span>
                          )}
                        </div>

                        {/* Mobile view dot matrix */}
                        <div className="flex sm:hidden items-center gap-0.5 self-end mt-auto">
                          {hasDeliverables && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />}
                          {hasCritique && <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 animate-ping" />}
                          {hasHaute && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />}
                          {!hasCritique && !hasHaute && <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />}
                        </div>

                      </div>
                    )}
                  </button>
                );
              })}

            </div>
          </div>
        </div>

        {/* Right Side: Day Details / Agenda Panel */}
        <div className="xl:w-[320px] flex flex-col bg-zinc-50/50 dark:bg-zinc-950/15 border border-zinc-200/35 dark:border-zinc-800/40 p-5 rounded-2xl shrink-0">
          
          {selectedDay !== null ? (
            <div className="flex flex-col h-full justify-between">
              <div>
                {/* Header selected Day */}
                <div className="pb-3 border-b border-zinc-200/40 dark:border-zinc-850/60 mb-4">
                  <span className="text-[9px] uppercase font-bold text-sky-600 dark:text-sky-300 font-mono tracking-widest block">
                    Focus Échéancier
                  </span>
                  <h4 className="text-sm font-black text-zinc-850 dark:text-zinc-50 font-display mt-0.5">
                    Agenda du {selectedDay} {frenchMonths[currentMonthIndex]} {currentYear}
                  </h4>
                  <p className="text-[10px] text-zinc-405 font-medium">
                    {selectedDayMilestones.length} jalon{selectedDayMilestones.length > 1 ? 's' : ''} programmé{selectedDayMilestones.length > 1 ? 's' : ''}
                  </p>
                </div>

                {/* Milestones list scroll container */}
                {selectedDayMilestones.length > 0 ? (
                  <div className="space-y-4 max-h-[300px] xl:max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
                    {selectedDayMilestones.map((m, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-xl border relative overflow-hidden transition-all ${
                          m.isDeliverable
                            ? 'bg-emerald-500/10 border-emerald-500/25 dark:border-emerald-500/20 text-zinc-800 dark:text-zinc-200'
                            : m.project.priority === 'Critique'
                            ? 'bg-red-500/10 border-red-500/25 dark:border-red-950/30'
                            : m.project.priority === 'Haute'
                            ? 'bg-amber-500/10 border-amber-500/25 dark:border-amber-950/30'
                            : 'bg-sky-500/10 border-sky-500/25 dark:border-sky-950/30'
                        }`}
                      >
                        {/* Priority Badge tag */}
                        <div className="flex items-center justify-between mb-1.5">
                          <span className={`text-[8px] uppercase font-extrabold px-1.5 py-0.5 rounded font-mono ${
                            m.isDeliverable
                              ? 'bg-emerald-500 text-white dark:text-emerald-950'
                              : m.project.priority === 'Critique'
                              ? 'bg-red-500 text-white'
                              : m.project.priority === 'Haute'
                              ? 'bg-amber-500 text-white'
                              : 'bg-sky-500 text-white'
                          }`}>
                            {m.isDeliverable ? 'LIVRABLE MAJEUR' : m.project.priority}
                          </span>
                          <span className="text-[9px] text-zinc-400 font-mono uppercase tracking-widest font-bold">
                            [{m.project.pole}]
                          </span>
                        </div>

                        {/* Project Heading */}
                        <h5 className="text-[11px] font-bold text-zinc-850 dark:text-zinc-50 leading-snug">
                          Axe : {m.project.name}
                        </h5>

                        {/* Milestone Description statement */}
                        <div className="mt-2 text-[10px] text-zinc-650 dark:text-zinc-350 bg-white/40 dark:bg-zinc-900/30 p-2 rounded-lg border border-black/5 dark:border-white/5 font-sans leading-relaxed">
                          <span className="font-bold text-sky-650 dark:text-sky-400 block mb-0.5">
                            Échéance :
                          </span>
                          {m.step}
                        </div>

                        {/* Responsible avatar & details block */}
                        <div className="mt-3 flex items-center justify-between gap-2.5 text-[9px] text-zinc-405 font-medium">
                          <span className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5" />
                            {m.project.responsible}
                          </span>
                          <span className="flex items-center gap-1 font-mono text-[9px] bg-white/45 dark:bg-zinc-800/30 px-1.5 py-0.5 rounded border border-black/5">
                            Avancement : {m.project.progress}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-white/30 dark:bg-zinc-900/10 rounded-2xl border border-dashed border-zinc-200/60 dark:border-zinc-800/60">
                    <Clock className="w-7 h-7 text-zinc-300 dark:text-zinc-700 animate-spin-slow mb-2.5" />
                    <span className="text-xs font-semibold text-zinc-450 dark:text-zinc-400 block">
                      Journée sans écheance
                    </span>
                    <p className="text-[9px] text-zinc-400 max-w-[150px] mt-1 italic">
                      Aucune activité du Plan d'action n'est programmée sur ce jour.
                    </p>
                  </div>
                )}
              </div>

              {/* Tips banner footer */}
              {selectedDayMilestones.length > 0 && (
                <div className="mt-4 p-2.5 bg-white/20 dark:bg-zinc-800/20 border border-white/10 rounded-xl text-[9px] text-zinc-450 dark:text-zinc-400 flex items-start gap-1.5 leading-normal">
                  <Info className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                  <span>
                    Cliquez sur les différents jours ayant des pastilles prêtes pour inspecter d’autres jalons opérationnels.
                  </span>
                </div>
              )}
            </div>
          ) : (
            /* No selected day view: Month Summary Agenda */
            <div className="flex flex-col h-full justify-between">
              <div>
                <div className="pb-3 border-b border-zinc-200/40 dark:border-zinc-850/60 mb-4">
                  <span className="text-[9px] uppercase font-bold text-zinc-404 dark:text-zinc-500 font-mono tracking-widest block">
                    Synthèse Opérationnelle
                  </span>
                  <h4 className="text-sm font-black text-zinc-850 dark:text-zinc-50 font-display mt-0.5">
                    Planification de {frenchMonths[currentMonthIndex]} {currentYear}
                  </h4>
                  <p className="text-[10px] text-zinc-405 font-medium">
                    Axes actifs ce mois : <strong className="text-sky-600 dark:text-sky-400 font-bold">{activeProjectsThisMonth.length}</strong> / {projects.length}
                  </p>
                </div>

                <div className="space-y-4 max-h-[300px] xl:max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
                  {activeProjectsThisMonth.length > 0 ? (
                    activeProjectsThisMonth.map((p, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white/40 dark:bg-zinc-900/10 border border-zinc-150/40 dark:border-zinc-850/30 text-[10px] flex justify-between items-center"
                      >
                        <div className="truncate pr-2">
                          <span className="font-bold text-zinc-800 dark:text-zinc-200 block truncate">
                            {p.name}
                          </span>
                          <span className="text-[9px] text-zinc-400">
                            Responsable : {p.responsible}
                          </span>
                        </div>
                        <span className={`shrink-0 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold ${
                          p.priority === 'Critique'
                            ? 'bg-red-50 text-red-600 border border-red-500/10'
                            : 'bg-zinc-100 text-zinc-650'
                        }`}>
                          {p.priority}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-zinc-400 italic">
                      Aucun projet actif ce mois.
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 p-2.5 bg-white/20 dark:bg-zinc-800/20 border border-white/10 rounded-xl text-[9px] text-zinc-450 dark:text-zinc-400 leading-normal">
                Sélectionnez un jour concret dans la grille du calendrier mensuel à gauche pour explorer l'échéancier quotidien !
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
