import React, { useState } from 'react';
import { Project, KPI, UserRole } from '../types';
import { FileText, Cpu, Download, Printer, RefreshCw, Send, AlertCircle, FileSpreadsheet } from 'lucide-react';

interface ReportGeneratorProps {
  projects: Project[];
  kpis: KPI[];
  teamUsers: UserRole[];
  currentUser: UserRole | null;
  triggerToast: (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function ReportGenerator({
  projects,
  kpis,
  teamUsers,
  currentUser,
  triggerToast
}: ReportGeneratorProps) {
  const [focusArea, setFocusArea] = useState("Acheminement des caméras solaires, réhabilitation urgente du groupe 35 KVA d'Etoudi.");
  const [compiler, setCompiler] = useState(currentUser?.name || "NGAMALEU Kakanou Cabrel");
  const [reportHtml, setReportHtml] = useState<string>('');
  const [reportMarkdown, setReportMarkdown] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  // Simulated rotating loading messages for delightful UX
  const loadingMessages = [
    "Analyse de l'avancement des 21 projets du plan...",
    "Relevé des indicateurs clés (Temps de résolution, MTTR, Disponibilité)...",
    "Identification des seuils de vigilance et alarmes actives...",
    "Compilation des recommandations techniques prioritaires...",
    "Formulation du rapport exécutif par l'IA Gemini 3.5..."
  ];

  const generateReport = async () => {
    setIsLoading(true);
    setLoadingStep(0);
    setReportHtml('');
    setReportMarkdown('');

    const stepInterval = setInterval(() => {
      setLoadingStep(prev => (prev < loadingMessages.length - 1 ? prev + 1 : prev));
    }, 1500);

    try {
      const response = await fetch('/api/report/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projects,
          kpis,
          focusArea,
          selectedRole: compiler
        })
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (data.success && data.report) {
        setReportMarkdown(data.report);
        const parsedHtml = parseMarkdownToHtml(data.report);
        setReportHtml(parsedHtml);
        triggerToast("Le rapport hebdomadaire d'IA a été compilé avec succès !", "success");
      } else {
        throw new Error(data.error || "Une erreur s'est produite lors de la génération.");
      }
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error(err);
      triggerToast(`Échec de génération : ${err.message}`, "critical");
    } finally {
      setIsLoading(false);
    }
  };

  // Safe and ultra-lightweight regex Markdown-to-HTML formatter to represent lists/titles gracefully
  const parseMarkdownToHtml = (md: string): string => {
    let html = md;
    
    // Convert Headers h3
    html = html.replace(/^### (.*?)$/gm, '<h4 class="text-sm font-bold font-display text-zinc-900 border-b border-zinc-150 pb-1 mt-6 mb-2 uppercase tracking-wide">$1</h4>');
    
    // Convert Headers h2
    html = html.replace(/^## (.*?)$/gm, '<h3 class="text-md font-extrabold font-display text-zinc-900 mt-8 mb-3 flex items-center gap-1 bg-zinc-50 p-2 rounded-lg border border-zinc-100">$1</h3>');
    
    // Bold tags
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-zinc-950 font-sans">$1</strong>');
    
    // Lists
    html = html.replace(/^[*-] (.*?)$/gm, '<li class="text-xs text-zinc-650 list-none pl-4 relative before:content-[\'•\'] before:absolute before:left-0 before:text-zinc-400 py-0.5">$1</li>');

    // Paragraph split wraps
    html = html.split('\n\n').map(p => {
      if (p.trim().startsWith('<li') || p.trim().startsWith('<h')) return p;
      return `<p class="text-xs text-zinc-600 leading-relaxed my-2 font-sans">${p}</p>`;
    }).join('\n');

    return html;
  };

  // Browser Print layout (PDF)
  const handlePrint = () => {
    if (!reportHtml) return;
    window.print();
  };

  // CSV Data summary download
  const downloadExcelData = () => {
    let tsvContent = "Catégorie\tIndicateur de Performance\tValeur Actuelle\tObjectif Cible\tFréquence Responsable\tStatut\n";
    kpis.forEach(k => {
      tsvContent += `${k.category}\t${k.indicator}\t${k.currentValue}${k.unit}\t${k.target}\t${k.frequency} (${k.responsible})\t${k.status.toUpperCase()}\n`;
    });

    const blob = new Blob([tsvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `MAMA_REPORING_DONNEES_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    triggerToast("Données d'évaluation compilées téléchargées avec succès.", "success");
  };

  const hasAccess = currentUser?.permissions?.canAutomateReports ?? (
    currentUser?.username === 'cabrel' || 
    currentUser?.username === 'gilles' || 
    currentUser?.role === 'Chef de Service Informatique' || 
    currentUser?.role === 'Administrateur Directeur Général'
  );

  if (!hasAccess) {
    return (
      <div className="p-8 text-center rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800 max-w-lg mx-auto space-y-4 font-sans mt-8">
        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6 text-red-500" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-100 uppercase tracking-widest font-mono">Habilitation Requise</h3>
          <p className="text-xs text-zinc-500 leading-normal">
            Votre profil actuel ne détient pas le privilège d'<strong>Automatisation des Rapports (IA Gemini)</strong>. Seuls les agents dument habilités par l’administration ou la direction générale peuvent exécuter la compilation de synthèse hebdomadaire.
          </p>
        </div>
        <div className="bg-zinc-100/50 dark:bg-zinc-950/20 p-3 rounded-xl border border-zinc-200/40 dark:border-zinc-850 text-[10.5px] text-zinc-500 leading-normal">
          <span>Pour débloquer ce service, rapprochez-vous du <strong>Chef de Service Informatique</strong> ou demandez une attribution de droits dans le menu d'administration.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Parameter configuration panel - left 4 columns */}
      <div className="lg:col-span-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-6 shadow-sm flex flex-col justify-between max-h-[580px]">
        
        <div className="space-y-4">
          <h3 className="text-md sm:text-lg font-medium font-display text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Cpu className="w-5 h-5 text-zinc-700 dark:text-zinc-300" />
            Automatisation IA
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Configurez un focus stratégique à transmettre au compilateur Gemini. L'algorithme évaluera l'avancement de toutes les tâches et déduira les correctifs à apporter.
          </p>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-850 space-y-4">
            {/* Responsible compiler selected */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Rôle du Validateur signature
              </label>
              <select
                value={compiler}
                onChange={e => setCompiler(e.target.value)}
                className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-750 bg-transparent text-zinc-850 dark:text-zinc-100"
              >
                {teamUsers.map(user => (
                  <option key={user.username} value={user.name}>
                    {user.name} ({user.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Focus Text input */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
                Focus stratégique et directives
              </label>
              <textarea
                rows={4}
                value={focusArea}
                onChange={e => setFocusArea(e.target.value)}
                placeholder="Rédigez les événements marquants ou les situations tendues à analyser..."
                className="w-full text-xs p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-750 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-550 resize-none leading-relaxed"
              />
              <p className="text-[10px] text-zinc-405 mt-1.5 leading-snug">
                Indiquez les événements marquants à analyser par l'IA dans l'interprétation des courbes.
              </p>
            </div>
          </div>
        </div>

        {/* Generate triggers */}
        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-850">
          <button
            onClick={generateReport}
            disabled={isLoading}
            className="w-full bg-zinc-900 group-hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 text-white font-semibold text-xs py-3 rounded-lg flex items-center justify-center gap-2 transition-all outline-none disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>
              {isLoading ? "Compilation en cours..." : "Générer le rapport par IA"}
            </span>
          </button>
        </div>

      </div>

      {/* Compiled Report rendering - right 8 columns */}
      <div className="lg:col-span-8 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-105 dark:border-zinc-800 p-6 flex flex-col min-h-[520px] shadow-sm relative overflow-hidden">
        
        {/* Loading overlay spinner */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/95 dark:bg-zinc-900/95 z-50 flex flex-col items-center justify-center p-8 text-center transition-all">
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-full border border-zinc-100 dark:border-zinc-700 animate-spin mb-4">
              <Cpu className="w-8 h-8 text-zinc-700 dark:text-zinc-300" />
            </div>
            
            <h4 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 font-display">
              Traitement des métriques MAMA Holding...
            </h4>
            <div className="text-xs text-zinc-500 max-w-[340px] mt-2 leading-relaxed animate-pulse">
              {loadingMessages[loadingStep]}
            </div>

            <div className="w-48 bg-zinc-100 dark:bg-zinc-800 h-1 rounded-full overflow-hidden mt-6">
              <div
                style={{ width: `${((loadingStep + 1) / loadingMessages.length) * 100}%` }}
                className="h-full bg-zinc-900 dark:bg-zinc-50 transition-all duration-1000"
              />
            </div>
          </div>
        )}

        {/* Display layout header controls */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800 mb-6">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-zinc-650" />
            <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 font-display uppercase tracking-wide">
              Document Exécutif Compilé
            </h4>
          </div>

          {reportHtml && (
            <div className="flex items-center gap-2">
              {/* Excel dataset download for records */}
              <button
                onClick={downloadExcelData}
                type="button"
                className="text-xs flex items-center gap-1 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 border border-zinc-200 dark:border-zinc-700 py-1.5 px-3 rounded-lg hover:bg-zinc-50 transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Exporter Données XLS</span>
              </button>

              {/* Print PDF trigger */}
              <button
                onClick={handlePrint}
                className="text-xs flex items-center gap-1 text-white bg-zinc-900 hover:bg-zinc-805 dark:bg-zinc-100 dark:text-zinc-950 py-1.5 px-3 rounded-lg transition-colors font-medium cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Imprimer / Export PDF</span>
              </button>
            </div>
          )}
        </div>

        {/* Empty layout or Render content */}
        {!reportHtml ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 font-sans">
            <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4 text-zinc-300">
              <FileText className="w-8 h-8" />
            </div>

            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
              Aucun rapport d'avancement IA généré
            </h4>
            <p className="text-xs text-zinc-400 max-w-[280px] mt-2 leading-relaxed">
              Cliquez sur le bouton de gauche pour analyser instantanément les indicateurs du plan 2026.
            </p>
          </div>
        ) : (
          /* Report canvas */
          <div className="flex-1 overflow-y-auto max-h-[480px] pr-2 bg-white rounded-xl p-6 border border-zinc-100 shadow-inner print-only">
            
            {/* Professional letterhead view - only visible when printed or nicely integrated */}
            <div className="border-b-2 border-red-650 pb-4 mb-6 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-lg font-black tracking-tight text-zinc-900">MAMA</span>
                  <span className="text-lg font-bold tracking-tight text-red-650">HOLDING S.A.</span>
                </div>
                <p className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase font-extrabold">
                  RAPPORT HEBDOMADAIRE EXÉCUTIF - DIRECTION TECHNIQUE & IT
                </p>
              </div>

              <div className="text-right text-[10px] font-mono text-zinc-500">
                <div>Date: {new Date().toLocaleDateString('fr-FR')}</div>
                <div>Compilateur: {compiler}</div>
              </div>
            </div>

            {/* Injected parsed HTML */}
            <div
              className="prose prose-sm font-sans max-w-none text-zinc-800"
              dangerouslySetInnerHTML={{ __html: reportHtml }}
            />

            {/* Signature fields at bottom */}
            <div className="mt-12 pt-8 border-t border-dashed border-zinc-200 grid grid-cols-2 text-center text-[10px] font-semibold text-zinc-400 uppercase font-mono tracking-widest">
              <div>
                Rapporteur technique<br />
                <span className="text-xs mt-6 block text-zinc-800 font-sans italic">{compiler}</span>
              </div>
              <div>
                Approbation ADG<br />
                <span className="text-xs mt-6 block text-zinc-800 font-sans italic">Administrateur Directeur Général</span>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
