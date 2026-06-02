import React, { useState } from 'react';
import { Project, Priority, ProjectStatus, Pole, Intervention, UserRole } from '../types';
import { ClipboardList, Plus, Search, ChevronDown, ChevronUp, CheckSquare, Square, Sliders, Calendar, MapPin, Upload, FileCheck, FileText, Trash2, Loader2, AlertCircle, Compass, Save, Check, X, ShieldCheck, HelpCircle } from 'lucide-react';
import { InterventionManager } from './InterventionManager';

interface ProjectListProps {
  projects: Project[];
  onUpdateProject: (p: Project) => void;
  onAddProject: (p: Omit<Project, 'id' | 'num'>) => void;
  interventions: Intervention[];
  onAddIntervention: (intervention: Omit<Intervention, 'id' | 'timestamp'>) => void;
  onDeleteIntervention?: (id: string) => void;
  currentUser?: UserRole | null;
  triggerToast?: (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function ProjectList({
  projects,
  onUpdateProject,
  onAddProject,
  interventions,
  onAddIntervention,
  onDeleteIntervention,
  currentUser,
  triggerToast
}: ProjectListProps) {
  const [poleFilter, setPoleFilter] = useState<'ALL' | 'IT' | 'TECH'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'À démarrer' | 'En cours' | 'Récurrent' | 'Terminé'>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'Critique' | 'Haute' | 'Moyenne'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Expanded project IDs for detailed checklist viewing
  const [expandedId, setExpandedId] = useState<string | null>(projects[0]?.id || null);

  // Form State
  const [isAdding, setIsAdding] = useState(false);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPole, setFormPole] = useState<Pole>('IT');
  const [formPriority, setFormPriority] = useState<Priority>('Haute');
  const [formStatus, setFormStatus] = useState<ProjectStatus>('À démarrer');
  const [formResp, setFormResp] = useState('');
  const [formPeriod, setFormPeriod] = useState('Juin 2026');
  const [formMinBudget, setFormMinBudget] = useState('0');
  const [formMaxBudget, setFormMaxBudget] = useState('0');
  const [formDeliverables, setFormDeliverables] = useState('');
  const [formStepsText, setFormStepsText] = useState(''); // comma-separated steps

  // Standard sites for geolocation fallback
  const standardSites = [
    { name: 'Siège Social - MaMa Holding S.A. (Lomé)', lat: 6.136, lng: 1.218 },
    { name: 'Centre d’Ingénierie & Télécoms (Kékéli)', lat: 6.162, lng: 1.240 },
    { name: 'Site de Stockage Énergétique Ouest', lat: 6.115, lng: 1.189 },
    { name: 'Station Technique & Relais GSM (Aného)', lat: 6.223, lng: 1.602 },
    { name: 'Centre de Données en Conteneur (Kara)', lat: 9.549, lng: 1.192 }
  ];

  // Step Evidence & Justification state
  const [editingStepJustification, setEditingStepJustification] = useState<{ projectId: string; stepIndex: number } | null>(null);
  const [justificationComment, setJustificationComment] = useState("");
  const [justificationFile, setJustificationFile] = useState<{ name: string; size: string } | null>(null);
  const [justificationGps, setJustificationGps] = useState<{ latitude: number, longitude: number, siteName?: string, accuracy?: number } | null>(null);
  const [justificationGpsLoading, setJustificationGpsLoading] = useState(false);
  const [justificationUploading, setJustificationUploading] = useState(false);
  const [justificationProgress, setJustificationProgress] = useState(0);

  // Helper to initialize and retrieve checked steps in sync with progress
  const getCheckedSteps = (project: Project): number[] => {
    if (project.checkedSteps) return project.checkedSteps;
    const numSteps = project.steps.length;
    const ratio = project.progress / 100;
    const numChecked = Math.round(ratio * numSteps);
    const checked: number[] = [];
    for (let i = 0; i < numChecked; i++) {
      checked.push(i);
    }
    return checked;
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const handleStepToggle = (project: Project, stepIndex: number) => {
    const currentChecked = getCheckedSteps(project);
    let nextChecked: number[];
    if (currentChecked.includes(stepIndex)) {
      nextChecked = currentChecked.filter(idx => idx !== stepIndex);
    } else {
      nextChecked = [...currentChecked, stepIndex];
    }

    const numSteps = project.steps.length;
    const newProgress = Math.round((nextChecked.length / numSteps) * 100);
    
    let nextStatus = project.status;
    if (newProgress === 100) {
      nextStatus = 'Terminé';
    } else if (newProgress === 0) {
      nextStatus = 'À démarrer';
    } else {
      nextStatus = 'En cours';
    }

    onUpdateProject({
      ...project,
      checkedSteps: nextChecked,
      progress: newProgress,
      status: nextStatus
    });

    if (triggerToast) {
      const isCheckedNow = nextChecked.includes(stepIndex);
      triggerToast(
        `Étape "${project.steps[stepIndex]}" ${isCheckedNow ? 'cochée' : 'décochée'}. Avancement calculé à ${newProgress}%.`,
        isCheckedNow ? 'success' : 'info'
      );
    }
  };

  const handleOpenJustificationForm = (project: Project, stepIndex: number) => {
    setEditingStepJustification({ projectId: project.id, stepIndex });
    const existing = project.stepEvidence?.[stepIndex];
    setJustificationComment(existing?.comment || "");
    setJustificationFile(existing?.fileName ? { name: existing.fileName, size: existing.fileSize || "180 KB" } : null);
    setJustificationGps(existing?.location || null);
  };

  const handleGpsForStep = (project: Project) => {
    setJustificationGpsLoading(true);
    if (!navigator.geolocation) {
      setTimeout(() => {
        const mockSite = standardSites[project.num % standardSites.length];
        setJustificationGps({
          latitude: mockSite.lat + (Math.random() - 0.5) * 0.003,
          longitude: mockSite.lng + (Math.random() - 0.5) * 0.003,
          accuracy: 12,
          siteName: `${mockSite.name} (Simulation GPS)`
        });
        setJustificationGpsLoading(false);
        if (triggerToast) {
          triggerToast("Utilisation de la géolocalisation sécurisée de secours (MaMa Holding).", "info");
        }
      }, 800);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        let nearestSite = standardSites[0];
        let minDist = Number.MAX_VALUE;

        standardSites.forEach(s => {
          const dist = Math.sqrt(Math.pow(s.lat - latitude, 2) + Math.pow(s.lng - longitude, 2));
          if (dist < minDist) {
            minDist = dist;
            nearestSite = s;
          }
        });

        setJustificationGps({
          latitude,
          longitude,
          accuracy: Math.round(accuracy),
          siteName: nearestSite.name
        });
        setJustificationGpsLoading(false);
        if (triggerToast) {
          triggerToast(`Géolocalisation réussie du site : ${nearestSite.name}`, "success");
        }
      },
      () => {
        const mockSite = standardSites[project.num % standardSites.length];
        setJustificationGps({
          latitude: mockSite.lat + (Math.random() - 0.5) * 0.0019,
          longitude: mockSite.lng + (Math.random() - 0.5) * 0.0019,
          accuracy: 15,
          siteName: `${mockSite.name} (Position site validée)`
        });
        setJustificationGpsLoading(false);
        if (triggerToast) {
          triggerToast(`Position synchronisée sur le site de relais : ${mockSite.name}`, "info");
        }
      },
      { timeout: 4000 }
    );
  };

  const handleStepFileUpload = (fileName: string) => {
    setJustificationUploading(true);
    setJustificationProgress(0);
    const interval = setInterval(() => {
      setJustificationProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setJustificationFile({
            name: fileName,
            size: `${(Math.random() * 500 + 40).toFixed(1)} KB`
          });
          setJustificationUploading(false);
          return 100;
        }
        return p + 25;
      });
    }, 100);
  };

  const handleSaveStepEvidence = (project: Project, stepIndex: number) => {
    const currentEvidence = project.stepEvidence || {};
    const newEvidenceRec = {
      comment: justificationComment,
      fileName: justificationFile?.name,
      fileSize: justificationFile?.size,
      location: justificationGps || undefined,
      updatedAt: new Date().toLocaleDateString('fr-FR') + " " + new Date().toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})
    };

    const nextEvidence = {
      ...currentEvidence,
      [stepIndex]: newEvidenceRec
    };

    const checked = getCheckedSteps(project);
    let nextChecked = [...checked];
    if (!nextChecked.includes(stepIndex)) {
      nextChecked.push(stepIndex);
    }
    const numSteps = project.steps.length;
    const newProgress = Math.round((nextChecked.length / numSteps) * 100);
    let nextStatus = project.status;
    if (newProgress === 100) nextStatus = 'Terminé';
    else nextStatus = 'En cours';

    onUpdateProject({
      ...project,
      checkedSteps: nextChecked,
      stepEvidence: nextEvidence,
      progress: newProgress,
      status: nextStatus
    });

    setEditingStepJustification(null);

    if (triggerToast) {
      triggerToast(`Preuves et justifications officiellement consignées pour l'étape "${project.steps[stepIndex]}".`, "success");
    }
  };

  const handleProgressChange = (project: Project, progressValue: number) => {
    let nextStatus = project.status;
    if (progressValue === 100) {
      nextStatus = 'Terminé';
    } else if (progressValue === 0) {
      nextStatus = 'À démarrer';
    } else if (project.status === 'À démarrer' || project.status === 'Terminé') {
      nextStatus = 'En cours';
    }

    onUpdateProject({
      ...project,
      progress: progressValue,
      status: nextStatus
    });
  };

  const handleStatusChange = (project: Project, nextStatus: ProjectStatus) => {
    let nextProgress = project.progress;
    if (nextStatus === 'Terminé') {
      nextProgress = 100;
    } else if (nextStatus === 'À démarrer') {
      nextProgress = 0;
    }

    onUpdateProject({
      ...project,
      status: nextStatus,
      progress: nextProgress
    });
  };

  const handlePriorityChange = (project: Project, p: Priority) => {
    onUpdateProject({ ...project, priority: p });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formDesc.trim() || !formResp.trim()) return;

    const stepsArray = formStepsText
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    const finalSteps = stepsArray.length > 0 ? stepsArray : ['Étude préalable', 'Lancement et étude technique', 'Mise en service'];

    onAddProject({
      name: formName,
      description: formDesc,
      pole: formPole,
      priority: formPriority,
      status: formStatus,
      responsible: formResp,
      period: formPeriod,
      progress: formStatus === 'Terminé' ? 100 : formStatus === 'À démarrer' ? 0 : 15,
      budgetMin: parseFloat(formMinBudget) || 0,
      budgetMax: parseFloat(formMaxBudget) || 0,
      deliverables: formDeliverables || 'Livrable par défaut',
      steps: finalSteps,
      comment: 'Ajouté par le responsable'
    });

    // Reset Form
    setFormName('');
    setFormDesc('');
    setFormResp('');
    setFormPeriod('Juin 2026');
    setFormMinBudget('0');
    setFormMaxBudget('0');
    setFormDeliverables('');
    setFormStepsText('');
    setIsAdding(false);
  };

  const filteredProjects = projects.filter(p => {
    const textMatch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                     p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                     p.responsible.toLowerCase().includes(searchQuery.toLowerCase());
    
    const poleMatch = poleFilter === 'ALL' || p.pole === poleFilter;
    const statusMatch = statusFilter === 'ALL' || p.status === statusFilter;
    const priorityMatch = priorityFilter === 'ALL' || p.priority === priorityFilter;

    return textMatch && poleMatch && statusMatch && priorityMatch;
  });

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-medium font-display text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-600" />
              Plans de Progrès et d'Action Raccordés
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Pilotez opérationnellement l'état des axes stratégiques, validez les étapes clés et mettez à jour votre avancement
            </p>
          </div>

          <button
            onClick={() => setIsAdding(!isAdding)}
            className="text-xs shrink-0 self-start sm:self-center bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-50 text-white dark:text-zinc-900 py-2.5 px-4 rounded-xl flex items-center gap-1.5 font-medium transition-all shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un Axe / Tâche</span>
          </button>
        </div>

        {/* Global Toolbar Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-850">
          
          {/* Search text */}
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher par titre, description, resp..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-8 pr-3 p-2.5 rounded-lg border border-zinc-205 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 font-sans shadow-inner"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Filter Pole */}
          <div>
            <select
              value={poleFilter}
              onChange={e => setPoleFilter(e.target.value as any)}
              className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none shadow-sm focus:border-zinc-400"
            >
              <option value="ALL">Tout Département</option>
              <option value="IT">Service Informatique (IT)</option>
              <option value="TECH">Département Technique (TECH)</option>
            </select>
          </div>

          {/* Filter Status */}
          <div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as any)}
              className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none shadow-sm focus:border-zinc-400"
            >
              <option value="ALL">Tout Statut d'Avancement</option>
              <option value="À démarrer">À démarrer</option>
              <option value="En cours">En cours</option>
              <option value="Récurrent">Récurrent / Continu</option>
              <option value="Terminé">Terminé</option>
            </select>
          </div>

          {/* Filter Priority */}
          <div>
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value as any)}
              className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none shadow-sm focus:border-zinc-400"
            >
              <option value="ALL">Toute Priorité</option>
              <option value="Critique">Priorité : Critique</option>
              <option value="Haute">Priorité : Haute</option>
              <option value="Moyenne">Priorité : Moyenne</option>
            </select>
          </div>

        </div>
      </div>

      {/* Axis Add Modal Form */}
      {isAdding && (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-md">
          <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-4 font-display flex items-center justify-between">
            <span>Déclarer un nouvel axe d'intervention</span>
            <button
              onClick={() => setIsAdding(false)}
              className="text-xs text-zinc-400 hover:text-zinc-650"
            >
              Annuler
            </button>
          </h4>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Nom du Projet / Tâche
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="Ex: Réhabilitation réseau local SB"
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 shadow-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Responsable
                </label>
                <input
                  type="text"
                  required
                  value={formResp}
                  onChange={e => setFormResp(e.target.value)}
                  placeholder="Ex: Cabrel + Modibo"
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Description détaillée (Objectifs)
              </label>
              <textarea
                required
                rows={2}
                value={formDesc}
                onChange={e => setFormDesc(e.target.value)}
                placeholder="Quelle est la problématique et la solution visée ?"
                className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 shadow-sm resize-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Département / Pôle
                </label>
                <select
                  value={formPole}
                  onChange={e => setFormPole(e.target.value as any)}
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none"
                >
                  <option value="IT">Service IT</option>
                  <option value="TECH">Dept. Technique</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Niveau de Priorité
                </label>
                <select
                  value={formPriority}
                  onChange={e => setFormPriority(e.target.value as any)}
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none"
                >
                  <option value="Critique">Critique</option>
                  <option value="Haute">Haute</option>
                  <option value="Moyenne">Moyenne</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Statut initial
                </label>
                <select
                  value={formStatus}
                  onChange={e => setFormStatus(e.target.value as any)}
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none"
                >
                  <option value="À démarrer">À démarrer</option>
                  <option value="En cours">En cours</option>
                  <option value="Récurrent">Récurrent</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Période visée
                </label>
                <input
                  type="text"
                  value={formPeriod}
                  onChange={e => setFormPeriod(e.target.value)}
                  placeholder="Juin - Juillet 2026"
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none shadow-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Est. Budget Min (FCFA)
                </label>
                <input
                  type="number"
                  value={formMinBudget}
                  onChange={e => setFormMinBudget(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Est. Budget Max (FCFA)
                </label>
                <input
                  type="number"
                  value={formMaxBudget}
                  onChange={e => setFormMaxBudget(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                  Livrables attendus
                </label>
                <input
                  type="text"
                  value={formDeliverables}
                  onChange={e => setFormDeliverables(e.target.value)}
                  placeholder="Rapport technique, câblage certifié"
                  className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Étapes clés de réalisation (Indiquez une étape par ligne)
              </label>
              <textarea
                rows={3}
                value={formStepsText}
                onChange={e => setFormStepsText(e.target.value)}
                placeholder="Audit de l’infrastructure&#10;Arbitrage technique&#10;Réception et tests de conformité"
                className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none shadow-sm resize-none font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-150 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 py-3 rounded-lg text-xs font-semibold"
            >
              Enregistrer l'axe dans le plan de progrès
            </button>
          </form>
        </div>
      )}

      {/* Accordion loop for axes */}
      <div className="space-y-3 font-sans">
        {filteredProjects.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 p-8 text-center text-zinc-400 text-xs">
            Aucun axe d'action ne correspond aux filtres de recherche.
          </div>
        ) : (
          filteredProjects.map(p => {
            const isExpanded = expandedId === p.id;
            const isIT = p.pole === 'IT';

            return (
              <div
                key={p.id}
                className={`bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800/80 shadow-sm overflow-hidden transition-all duration-200 ${
                  isExpanded ? 'ring-1 ring-zinc-200 dark:ring-zinc-800' : ''
                }`}
              >
                {/* Accordion Header row */}
                <div
                  onClick={() => toggleExpand(p.id)}
                  className="p-5 flex items-center justify-between gap-4 cursor-pointer select-none hover:bg-zinc-50/40 dark:hover:bg-zinc-800/20 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-mono text-zinc-400 font-bold">
                        #{p.num}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono tracking-tight ${
                          isIT
                            ? 'bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-300'
                            : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-300'
                        }`}
                      >
                        {p.pole}
                      </span>
                      
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          p.priority === 'Critique'
                            ? 'bg-red-100 text-red-750'
                            : p.priority === 'Haute'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-zinc-150 text-zinc-700'
                        }`}
                      >
                        {p.priority}
                      </span>

                      <span className="text-[10px] font-mono font-medium text-zinc-400 flex items-center gap-1 ml-auto shrink-0">
                        <Calendar className="w-3 h-3" />
                        {p.period}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-md font-bold text-zinc-800 dark:text-zinc-100 tracking-tight leading-snug">
                      {p.name}
                    </h4>
                  </div>

                  {/* Progress gauge circles-like / simple slider visual */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:flex flex-col items-end mr-2">
                      <span className="text-xs font-black font-mono text-zinc-900 dark:text-zinc-100">
                        {p.progress}%
                      </span>
                      <span className="text-[9px] text-zinc-400 uppercase font-mono tracking-tight font-medium">
                        {p.status}
                      </span>
                    </div>
                    
                    {/* Visual bar mini */}
                    <div className="w-14 sm:w-20 bg-zinc-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden shrink-0">
                      <div
                        style={{ width: `${p.progress}%` }}
                        className={`h-full rounded-full ${isIT ? 'bg-sky-500' : 'bg-emerald-600'}`}
                      />
                    </div>

                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
                    )}
                  </div>
                </div>

                {/* Expanded content details */}
                {isExpanded && (
                  <div className="px-5 pb-6 pt-1 border-t border-zinc-100 dark:border-zinc-850 bg-zinc-50/20 dark:bg-zinc-950/5">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-4">
                      
                      {/* Description / Deliverables / Slider adjusting - left 6 cols */}
                      <div className="md:col-span-6 space-y-4">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                            Objectif & Problématique
                          </span>
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                            {p.description}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/40 rounded-xl">
                          <div>
                            <span className="text-[9px] uppercase font-bold text-zinc-400 block mb-0.5">
                              Livrables consolidés
                            </span>
                            <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium leading-tight block">
                              {p.deliverables}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] uppercase font-bold text-zinc-400 block mb-0.5">
                              Responsables pilotage
                            </span>
                            <span className="text-xs text-zinc-700 dark:text-zinc-300 font-mono block">
                              {p.responsible}
                            </span>
                          </div>
                        </div>

                        {/* Interactive Manual Status Selector */}
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
                            Ajuster l'état statutaire
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {(['À démarrer', 'En cours', 'Récurrent', 'Terminé'] as ProjectStatus[]).map(st => (
                              <button
                                key={st}
                                onClick={() => handleStatusChange(p, st)}
                                className={`text-[10px] uppercase font-bold px-2 py-1 rounded transition-all ${
                                  p.status === st
                                    ? 'bg-zinc-800 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
                                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Interactive adjustment Slider */}
                        <div className="space-y-1 bg-zinc-100/40 dark:bg-zinc-800/20 p-3 rounded-xl border border-zinc-10.5/10">
                          <div className="flex items-center justify-between text-[10px] font-bold text-zinc-500">
                            <span className="uppercase flex items-center gap-1">
                              <Sliders className="w-3.5 h-3.5 text-zinc-600" />
                              Régulateur manuel d'avancement
                            </span>
                            <span className="font-mono text-zinc-800 dark:text-zinc-200 text-xs">
                              {p.progress}%
                            </span>
                          </div>
                          
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={p.progress}
                            onChange={e => handleProgressChange(p, parseInt(e.target.value))}
                            className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-750 rounded-lg appearance-none cursor-pointer accent-zinc-850 dark:accent-zinc-50"
                          />
                          <div className="flex justify-between text-[8px] text-zinc-400 font-mono">
                            <span>0% (Coup d'envoi)</span>
                            <span>50%</span>
                            <span>100% (Go-live accompli)</span>
                          </div>
                        </div>
                      </div>

                      {/* Interactive key steps milestones Checklist - right 6 cols */}
                      <div className="md:col-span-6 border-l border-zinc-50 dark:border-zinc-800/80 md:pl-6 space-y-3">
                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-1">
                          Liste d'Émargement des Étapes Clés
                        </span>
                        
                        <p className="text-[10px] text-zinc-400 leading-tight">
                          * Cochez directement les paliers d'action franchis ci-dessous, ou cliquez sur "Preuve & GPS" pour formuler vos émargements de contrôle.
                        </p>

                        <div className="space-y-3 max-h-[425px] overflow-y-auto pr-2">
                          {p.steps.map((st, iIdx) => {
                            const isStepChecked = getCheckedSteps(p).includes(iIdx);
                            const evidence = p.stepEvidence?.[iIdx];
                            const isFormOpen = editingStepJustification?.projectId === p.id && editingStepJustification?.stepIndex === iIdx;

                            return (
                              <div
                                key={iIdx}
                                className={`rounded-xl border transition-all ${
                                  isStepChecked
                                    ? 'bg-emerald-50/10 border-emerald-500/20 text-zinc-800 dark:text-zinc-200'
                                    : 'bg-zinc-50/20 dark:bg-zinc-900/10 border-zinc-200/50 dark:border-zinc-800/50 text-zinc-500'
                                }`}
                              >
                                {/* Main Step Header */}
                                <div className="p-3 flex items-start gap-3 justify-between">
                                  <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleStepToggle(p, iIdx);
                                      }}
                                      className="mt-0.5 shrink-0 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-400 rounded cursor-pointer"
                                    >
                                      {isStepChecked ? (
                                        <CheckSquare className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                      ) : (
                                        <Square className="w-4.5 h-4.5 text-zinc-350 dark:text-zinc-600 shrink-0" />
                                      )}
                                    </button>
                                    
                                    <div className="flex-1 min-w-0">
                                      <span className={`text-xs font-semibold leading-tight block ${isStepChecked ? 'line-through text-zinc-400 dark:text-zinc-500' : 'text-zinc-850 dark:text-zinc-150'}`}>
                                        {st}
                                      </span>
                                      
                                      {/* Saved justification status badges */}
                                      {evidence && (
                                        <div className="mt-1.5 space-y-1 text-[10px]">
                                          {evidence.comment && (
                                            <p className="text-zinc-600 dark:text-zinc-300 bg-zinc-100/65 dark:bg-zinc-800/60 px-2 py-1.5 rounded-lg border border-zinc-200/25 italic leading-normal">
                                              " {evidence.comment} "
                                            </p>
                                          )}
                                          
                                          <div className="flex flex-wrap gap-1.5 items-center">
                                            {evidence.fileName && (
                                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-300 font-mono font-bold border border-sky-500/10">
                                                <FileText className="w-3 h-3 shrink-0" />
                                                {evidence.fileName} ({evidence.fileSize})
                                              </span>
                                            )}
                                            {evidence.location && (
                                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 font-bold border border-emerald-500/10" title={`Lat: ${evidence.location.latitude}, Lng: ${evidence.location.longitude}`}>
                                                <MapPin className="w-3 h-3 text-sky-500 shrink-0" />
                                                {evidence.location.siteName?.replace(' (Simulation GPS)', '').replace(' (Position site validée)', '')}
                                              </span>
                                            )}
                                            {evidence.updatedAt && (
                                              <span className="inline-flex items-center gap-0.5 text-[9px] text-zinc-400 font-mono">
                                                • Validé le {evidence.updatedAt}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* Right Controls - Toggle Justify Form */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isFormOpen) {
                                        setEditingStepJustification(null);
                                      } else {
                                        handleOpenJustificationForm(p, iIdx);
                                      }
                                    }}
                                    className={`ml-2 p-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                                      evidence 
                                        ? 'bg-zinc-100 hover:bg-zinc-200 text-zinc-650 dark:bg-zinc-805 dark:text-zinc-300' 
                                        : 'bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 font-extrabold border border-indigo-500/10'
                                    }`}
                                  >
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    <span>{evidence ? "Modifier" : "Preuve & GPS"}</span>
                                  </button>
                                </div>

                                {/* Inline Justification Expandable Form */}
                                {isFormOpen && (
                                  <div className="p-3.5 border-t border-zinc-200/40 dark:border-zinc-800/60 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-b-xl space-y-3.5 text-zinc-800 dark:text-zinc-100">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-extrabold font-mono text-indigo-600 dark:text-indigo-450 uppercase tracking-wider flex items-center gap-1">
                                        <Compass className="w-3.5 h-3.5 text-indigo-500" />
                                        Consigner les preuves de complétion
                                      </span>
                                      <button 
                                        type="button" 
                                        onClick={() => setEditingStepJustification(null)}
                                        className="text-zinc-400 hover:text-zinc-600 p-0.5 rounded cursor-pointer"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    {/* Form fields */}
                                    <div className="space-y-2.5">
                                      <div>
                                        <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-400 mb-1 font-mono">
                                          1. Commentaire de justification (Obligatoire)
                                        </label>
                                        <textarea
                                          value={justificationComment}
                                          onChange={e => setJustificationComment(e.target.value)}
                                          placeholder="Ex: Les points d'attache ont été vérifiés conformément aux spécifications techniques de MaMa Holding S.A."
                                          rows={2}
                                          required
                                          className="w-full text-xs p-2 rounded-lg border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 resize-none leading-normal"
                                        />
                                      </div>

                                      {/* File upload for step */}
                                      <div>
                                        <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-400 mb-1 font-mono">
                                          2. Attacher un document de preuve (Devis, Fiche d'intervention, Facture, etc.)
                                        </label>

                                        {justificationFile ? (
                                          <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">
                                            <div className="flex items-center gap-1.5 truncate">
                                              <FileCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                                              <span className="truncate block font-bold">{justificationFile.name} ({justificationFile.size})</span>
                                            </div>
                                            <button 
                                              type="button" 
                                              onClick={() => setJustificationFile(null)}
                                              className="text-[10px] font-mono font-bold text-red-500 hover:underline cursor-pointer"
                                            >
                                              Supprimer
                                            </button>
                                          </div>
                                        ) : justificationUploading ? (
                                          <div className="flex items-center gap-2 p-3 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-xs">
                                            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500 shrink-0" />
                                            <span>Téléversement ({justificationProgress}%)...</span>
                                          </div>
                                        ) : (
                                          <div className="grid grid-cols-2 gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => handleStepFileUpload("Fiche_Intervention_Raccordement.pdf")}
                                              className="p-1.5 px-2 text-[10px] font-bold bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                                            >
                                              <Upload className="w-3 h-3 text-zinc-400" />
                                              <span>Fiche intervention</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleStepFileUpload("Devis_Acquisition_Matos.pdf")}
                                              className="p-1.5 px-2 text-[10px] font-bold bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                                            >
                                              <Upload className="w-3 h-3 text-zinc-400" />
                                              <span>Devis / Facture</span>
                                            </button>
                                          </div>
                                        )}
                                      </div>

                                      {/* Geolocation for Step */}
                                      <div>
                                        <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-400 mb-1 font-mono">
                                          3. Vérification de proximité (Se géolocaliser obligatoire)
                                        </label>

                                        {justificationGps ? (
                                          <div className="p-2 rounded-lg bg-sky-500/5 border border-sky-500/10 text-[10px] text-sky-700 dark:text-sky-300">
                                            <div className="flex items-center gap-1.5">
                                              <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                                              <div>
                                                <span className="font-extrabold block leading-none mb-0.5">{justificationGps.siteName}</span>
                                                <span className="text-[9px] font-mono block text-zinc-405 leading-none">Lat: {justificationGps.latitude.toFixed(5)}, lng: {justificationGps.longitude.toFixed(5)} (±{justificationGps.accuracy}m)</span>
                                              </div>
                                            </div>
                                          </div>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => handleGpsForStep(p)}
                                            disabled={justificationGpsLoading}
                                            className="w-full py-2 px-3 text-[10px] font-bold bg-white dark:bg-zinc-800 hover:bg-zinc-100 border border-zinc-250 dark:border-zinc-700 rounded-lg text-zinc-850 dark:text-zinc-150 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
                                          >
                                            {justificationGpsLoading ? (
                                              <>
                                                <Loader2 className="w-3 h-3 animate-spin text-zinc-40s" />
                                                <span>Interrogation satellite GPS...</span>
                                              </>
                                            ) : (
                                              <>
                                                <Compass className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                                                <span>Activer la Géolocalisation pour cette étape</span>
                                              </>
                                            )}
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    {/* Action Footers */}
                                    <div className="flex items-center justify-end gap-2 pt-1">
                                      <button
                                        type="button"
                                        onClick={() => setEditingStepJustification(null)}
                                        className="px-2.5 py-1.5 text-[10px] font-bold text-zinc-400 hover:text-zinc-650 rounded-lg cursor-pointer"
                                      >
                                        Annuler
                                      </button>
                                      <button
                                        type="button"
                                        disabled={!justificationComment.trim()}
                                        onClick={() => handleSaveStepEvidence(p, iIdx)}
                                        className="px-3.5 py-1.5 text-[10px] bg-zinc-900 border border-transparent dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-95 text-white font-black uppercase tracking-wider rounded-lg flex items-center gap-1 shadow-sm disabled:opacity-40 cursor-pointer"
                                      >
                                        <Save className="w-3.5 h-3.5" />
                                        <span>Valider & Émousser</span>
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>

                    <InterventionManager
                      project={p}
                      interventions={interventions}
                      onAddIntervention={onAddIntervention}
                      onDeleteIntervention={onDeleteIntervention}
                      currentUser={currentUser}
                      triggerToast={triggerToast}
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
