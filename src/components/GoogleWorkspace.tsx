import React, { useState, useEffect } from 'react';
import { Project, KPI, UserRole } from '../types';
import { 
  googleSignIn, 
  initAuth, 
  logoutGoogle, 
  getAccessToken 
} from '../lib/googleAuth';
import { 
  Cloud, 
  CloudOff, 
  CheckCircle2, 
  FileSpreadsheet, 
  Calendar as CalendarIcon, 
  HardDrive, 
  Loader2, 
  Dribbble, 
  ExternalLink,
  RefreshCw,
  Clock,
  User,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface GoogleWorkspaceProps {
  projects: Project[];
  kpis: KPI[];
  currentUser: UserRole | null;
  triggerNotification: (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export default function GoogleWorkspace({ projects, kpis, currentUser, triggerNotification }: GoogleWorkspaceProps) {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>(['sheets', 'calendar', 'drive']);

  // Sync state targets
  const [sheetId, setSheetId] = useState<string>('');
  const [sheetUrl, setSheetUrl] = useState<string>('');
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);

  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);
  const [calendarLogs, setCalendarLogs] = useState<string[]>([]);

  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');

  useEffect(() => {
    // Attempt auto-login if token already cached
    const unsubscribe = initAuth(
      (googleUser, memoToken) => {
        setUser(googleUser);
        setToken(memoToken);
      },
      () => {
        setUser(null);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        triggerNotification(`Connecté avec succès au compte Google : ${result.user.email}`, 'success');
      }
    } catch (err: any) {
      console.error(err);
      triggerNotification(`Échec de la connexion Google Workspace : ${err.message || err}`, 'critical');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutGoogle();
      setUser(null);
      setToken(null);
      triggerNotification('Session Google Workspace fermée.', 'info');
    } catch (err) {
      console.error(err);
    }
  };

  // Helper: Try to parse date strings or ranges into valid date strings
  const parsePeriodToDates = (period: string): { start: string; end: string } => {
    const now = new Date();
    const cleanPeriod = period.toLowerCase();
    
    // Default span: 3 days starting tomorrow
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const inThreeDays = new Date(now);
    inThreeDays.setDate(now.getDate() + 4);

    const pad = (num: number) => num.toString().padStart(2, '0');
    const formatDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    // Simple matching rules
    if (cleanPeriod.includes('semaine')) {
      const weekNumMatch = cleanPeriod.match(/semaine\s*(\d+)/);
      if (weekNumMatch) {
        const weekNum = parseInt(weekNumMatch[1], 10);
        // Map weeks dynamically in 2026 starting from Jan 1
        const janFirst = new Date(2026, 0, 1);
        const startDay = new Date(janFirst.getTime() + (weekNum - 1) * 7 * 24 * 60 * 60 * 1000);
        const endDay = new Date(startDay.getTime() + 5 * 24 * 60 * 60 * 1000);
        return { start: formatDate(startDay), end: formatDate(endDay) };
      }
    }

    if (cleanPeriod.includes('juin')) {
      return { start: '2026-06-01', end: '2026-06-30' };
    }
    if (cleanPeriod.includes('juillet')) {
      return { start: '2026-07-01', end: '2026-07-31' };
    }
    if (cleanPeriod.includes('août') || cleanPeriod.includes('aout')) {
      return { start: '2026-08-01', end: '2026-08-31' };
    }
    if (cleanPeriod.includes('septembre')) {
      return { start: '2026-09-01', end: '2026-09-30' };
    }

    return { start: formatDate(tomorrow), end: formatDate(inThreeDays) };
  };

  // Google Sheets Action: Create or Sync sheet
  const handleSyncSheets = async () => {
    if (!token) return;

    // Check confirmation as mandated by Least Privilege / Security guidelines
    const confirmed = window.confirm(
      "Voulez-vous synchroniser l'ensemble des axes du Plan de Progrès vers vos feuilles Google Sheets ? Cette action écrira ou mettra à jour l'intégrité de vos données."
    );
    if (!confirmed) return;

    setIsSyncingSheets(true);
    try {
      let activeSheetId = sheetId;
      let isNew = false;

      // 1. If we don't have a spreadsheet id, create one first.
      if (!activeSheetId) {
        const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            properties: {
              title: `MAMA Holding - Plan de Progrès & Consolidation Directe (2026)`
            }
          })
        });

        if (!response.ok) {
          throw new Error(`Échec de la création de la feuille Google Sheets : ${response.statusText}`);
        }

        const data = await response.ok ? await response.json() : null;
        if (data && data.spreadsheetId) {
          activeSheetId = data.spreadsheetId;
          setSheetId(activeSheetId);
          setSheetUrl(data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${activeSheetId}/edit`);
          isNew = true;
        } else {
          throw new Error("Impossible d'obtenir l'identifiant du nouveau classeur.");
        }
      }

      // Convert our projects to raw spreadsheet values rows
      const sheetValues = [
        [
          "N° Axe", 
          "Intitulé", 
          "Description", 
          "Responsable", 
          "Période", 
          "Priorité", 
          "Statut", 
          "Avancement (%)", 
          "Pôle d'action", 
          "Budget Estimé Min (FCFA)", 
          "Budget Estimé Max (FCFA)",
          "Jalons complétés"
        ]
      ];

      projects.forEach(p => {
        const checkedCount = p.checkedSteps?.length || 0;
        const totalSteps = p.steps.length;
        const checkedString = `${checkedCount}/${totalSteps} jalons`;
        
        sheetValues.push([
          String(p.num),
          p.name,
          p.description,
          p.responsible,
          p.period,
          p.priority,
          p.status,
          `${p.progress}%`,
          p.pole,
          String(p.budgetMin),
          String(p.budgetMax),
          checkedString
        ]);
      });

      // Write values to the primary sheet 'Feuille1' or 'Sheet1'
      // We will clear and put values on Sheet1 to be safe, using A1:L100 range
      const range = 'Sheet1!A1:L100';
      const updateResponse = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${activeSheetId}/values/${range}?valueInputOption=USER_ENTERED`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            values: sheetValues
          })
        }
      );

      // If 'Sheet1' does not exist (french locale might name it 'Feuille1'), try fallback to first sheet metadata
      if (!updateResponse.ok) {
        // Fallback write directly to the general default blank sheet range
        const fallbackRange = 'A1:L100';
        const fallbackUpdate = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${activeSheetId}/values/${fallbackRange}?valueInputOption=USER_ENTERED`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              values: sheetValues
            })
          }
        );
        if (!fallbackUpdate.ok) {
          throw new Error(`Échec d'envoi des lignes de données : ${fallbackUpdate.statusText}`);
        }
      }

      triggerNotification(
        isNew 
          ? `Nouveau classeur Google Sheets créé et synchronisé avec succès !`
          : `Classeur Google Sheets mis à jour avec les ${projects.length} axes !`, 
        'success'
      );
    } catch (err: any) {
      console.error(err);
      triggerNotification(`Sheets Sync Error: ${err.message || err}`, 'critical');
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // Google Calendar Action: Map milestones and sync to Primary calendar
  const handleSyncCalendar = async () => {
    if (!token) return;

    const confirmed = window.confirm(
      "Voulez-vous inscrire les axes du Plan de Progrès en tant qu'événements planifiés sur votre Google Calendar principal ?"
    );
    if (!confirmed) return;

    setIsSyncingCalendar(true);
    setCalendarLogs([]);
    const logs: string[] = [];

    try {
      // Sync the top 5 most critical/highest priority projects to avoid workspace cluttering
      const targetProjects = projects
        .filter(p => p.status === 'En cours' || p.priority === 'Critique' || p.priority === 'Haute')
        .slice(0, 6);

      logs.push(`Détection de ${targetProjects.length} axes d'action éligibles pour l'Agenda principal...`);
      setCalendarLogs([...logs]);

      for (const p of targetProjects) {
        const { start, end } = parsePeriodToDates(p.period);
        
        logs.push(`Consolidation de l'événement [Axe #${p.num}] : "${p.name}" (${start} à ${end})...`);
        setCalendarLogs([...logs]);

        const body = {
          summary: `[MAMA Holding S.A.] Axe de Progrès #${p.num} - ${p.name}`,
          description: `Pôle: ${p.pole}\nResponsable principal: ${p.responsible}\nStatut: ${p.status}\nAvancement actuel: ${p.progress}%\nLivrables attendus: ${p.deliverables}\nDescription: ${p.description}`,
          start: { date: start },
          end: { date: end },
          reminders: {
            useDefault: true
          }
        };

        const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body)
        });

        if (response.ok) {
          logs.push(`✅ Événement d'agenda synchronisé avec succès pour Projet #${p.num}.`);
        } else {
          logs.push(`❌ Erreur de liaison satellite pour Projet #${p.num} : ${response.statusText}`);
        }
        setCalendarLogs([...logs]);
      }

      triggerNotification(`Planification Google Calendar synchronisée !`, 'success');
    } catch (err: any) {
      console.error(err);
      triggerNotification(`Calendar Sync Error : ${err.message || err}`, 'critical');
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  // Google Drive Action: Back up weekly report or audit
  const handleExportDriveReport = async () => {
    if (!token) return;

    const confirmed = window.confirm(
      "Désirez-vous exporter le rapport de pilotage et l'audit structuré actuel directement dans un fichier texte sécurisé sur votre Google Drive ?"
    );
    if (!confirmed) return;

    setIsSyncingDrive(true);
    try {
      const nowStr = new Date().toLocaleString('fr-FR');
      const filename = `MAMA_Rapport_Pilotage_${new Date().toISOString().split('T')[0]}.txt`;
      setUploadedFileName(filename);

      // Generate the textual contents
      let reportContent = `======================================================\n`;
      reportContent += `   MAMA HOLDING S.A. - RAPPORT DE SYNTHÈSE DE PILOTAGE   \n`;
      reportContent += `   Généré le : ${nowStr} (UTC)                         \n`;
      reportContent += `======================================================\n\n`;
      reportContent += `>> STATUTS DU PLAN DE PROGRÈS :\n`;
      projects.forEach(p => {
        reportContent += `- [Axe #${p.num}] ${p.name}\n`;
        reportContent += `  Statut: ${p.status} | Avancement: ${p.progress}% | Pôle: ${p.pole}\n`;
        reportContent += `  Responsable: ${p.responsible}\n`;
        reportContent += `  Budget: ${p.budgetMin.toLocaleString('fr-FR')} - ${p.budgetMax.toLocaleString('fr-FR')} FCFA\n`;
        reportContent += `  Détail jalonnement:\n`;
        p.steps.forEach((st, sI) => {
          const checked = p.checkedSteps?.includes(sI);
          reportContent += `    [${checked ? 'X' : ' '}] Step ${sI+1}: ${st}\n`;
        });
        reportContent += `\n`;
      });

      reportContent += `\n>> SURVEILLANCE KPI MAJEURS :\n`;
      kpis.forEach(k => {
        reportContent += `- ${k.indicator} : ${k.currentValue} ${k.unit} (Cible: ${k.targetValue} ${k.unit}, Alerte: ${k.status.toUpperCase()})\n`;
      });
      
      reportContent += `\n\n======================================================\n`;
      reportContent += `Fin du flux de consolidation - MAMA Holding Cloud Sync v1.1\n`;

      // 1. Create file metadata
      const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: filename,
          mimeType: 'text/plain'
        })
      });

      if (!createResponse.ok) {
        throw new Error(`Échec d'enregistrement des métadonnées du fichier : ${createResponse.statusText}`);
      }

      const fileData = await createResponse.json();
      const fileId = fileData.id;

      // 2. Upload file content media
      const uploadResponse = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'text/plain'
          },
          body: reportContent
        }
      );

      if (!uploadResponse.ok) {
        throw new Error(`Échec du transfert du corps du rapport : ${uploadResponse.statusText}`);
      }

      const viewUrl = `https://drive.google.com/file/d/${fileId}/view`;
      setUploadedFileUrl(viewUrl);
      triggerNotification(`Fichier de synthèse de pilotage expédié avec succès dans votre Google Drive !`, 'success');

    } catch (err: any) {
      console.error(err);
      triggerNotification(`Drive Backup Error: ${err.message || err}`, 'critical');
    } finally {
      setIsSyncingDrive(false);
    }
  };

  const hasAccess = currentUser?.permissions?.canSyncGoogle ?? (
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
          <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-100 uppercase tracking-widest font-mono">Habilitation Satellite Requise</h3>
          <p className="text-xs text-zinc-500 leading-normal">
            Votre profil actuel ne détient pas le privilège de **Liaison Google Cloud Satellite (Sheets, Calendar, Drive)**. Seuls les administrateurs ou collaborateurs de pôle autorisés peuvent synchroniser le référentiel opérationnel.
          </p>
        </div>
        <div className="bg-zinc-100/50 dark:bg-zinc-950/20 p-3 rounded-xl border border-zinc-200/40 dark:border-zinc-850 text-[10.5px] text-zinc-500 leading-normal">
          <span>Pour débloquer ce service, rapprochez-vous du **Chef de Service Informatique** ou demandez une attribution de droits dans le menu d'administration.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Intro Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-indigo-500/10 to-transparent p-5 rounded-2xl border border-indigo-500/10 dark:from-indigo-950/20">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
            Liaison Google Workspace Directe
          </h2>
          <p className="text-xs text-zinc-500 mt-1 leading-normal max-w-xl">
            Permet de synchroniser les axes critiques de votre Plan de Progrès en direct avec Google Sheets pour le reporting, Google Calendar pour les calendriers et de stocker des rapports autonomes certifiés dans Google Drive.
          </p>
        </div>

        {/* Authentication Button Status */}
        <div className="shrink-0">
          {user ? (
            <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 p-2.5 rounded-xl border border-zinc-200/60 dark:border-zinc-800 shadow-xs">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName} className="w-7 h-7 rounded-full border border-teal-500" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-bold">
                  {user.displayName?.[0] || 'U'}
                </div>
              )}
              <div className="text-left text-[11px] leading-tight">
                <span className="font-extrabold block text-zinc-800 dark:text-zinc-150 truncate max-w-[140px]">{user.displayName || 'Utilisateur Google'}</span>
                <span className="text-[10px] text-zinc-400 truncate block max-w-[140px] font-mono">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 text-[10px] px-2 py-1 bg-red-100 hover:bg-red-200 text-red-700 dark:bg-red-950/20 dark:text-red-400 font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer"
              >
                Déconnexion
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoading}
              className="px-4 py-2.5 bg-indigo-650 hover:bg-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 text-white font-black uppercase tracking-wider rounded-xl text-xs flex items-center gap-2 shadow-md border border-indigo-500/10 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Négociation d'accès Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  <span>Connecter avec Google</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {!user ? (
        <div className="p-8 text-center rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800 space-y-3.5">
          <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mx-auto">
            <CloudOff className="w-6 h-6 text-indigo-500" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-sm font-extrabold text-zinc-800 dark:text-zinc-100 uppercase tracking-widest font-mono">Consolidation cloud cryptée</h3>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Pour des raisons de souveraineté et de conformité réglementaire, l'accès requiert votre consentement de sécurité via le bouton ci-dessus. Nous stockons temporairement les jetons chiffrés uniquement en mémoire pour la durée de votre session de pilotage.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogin}
            className="px-4 py-2 text-xs bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-750 border border-zinc-250 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 font-bold rounded-lg cursor-pointer"
          >
            Se connecter maintenant
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Service 1: Sheets */}
          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between border border-zinc-200/50 dark:border-zinc-800 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-emerald-500/15 border border-emerald-500/15 rounded-lg">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-100">1. Google Sheets Sync</h3>
                  <span className="text-[9px] font-mono text-zinc-400 font-bold">Fiche de Calcul opv4</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 leading-normal">
                Garantit un miroir instantané de vos axes et de leur statut de livraison sur Google Sheets. Idéal pour présenter lors de réunions hebdomadaires.
              </p>

              {sheetId && (
                <div className="bg-emerald-500/5 border border-emerald-500/15 p-2 rounded-xl text-[10px] space-y-1">
                  <span className="font-bold text-emerald-700 dark:text-emerald-450 block">Miroir actif lié :</span>
                  <p className="font-mono text-zinc-500 select-all truncate">ID: {sheetId}</p>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              {sheetId && (
                <a
                  href={sheetUrl}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  rel="noopener noreferrer"
                  className="w-full py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-850 dark:hover:bg-zinc-800 rounded-xl text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center justify-center gap-1 transition-all"
                >
                  <span>Consulter le Google Sheet</span>
                  <ExternalLink className="w-3 h-3 text-zinc-400" />
                </a>
              )}
              
              <button
                type="button"
                onClick={handleSyncSheets}
                disabled={isSyncingSheets}
                className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-550 dark:bg-emerald-950/20 dark:text-emerald-400 hover:opacity-95 text-white font-extrabold uppercase tracking-widest text-[10px] rounded-xl flex items-center justify-center gap-2 shadow-sm border border-emerald-500/10 cursor-pointer disabled:opacity-50"
              >
                {isSyncingSheets ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Transposition direct...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{sheetId ? "Forcer la Mise à Jour" : "Générer le Google Sheet"}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Service 2: Google Calendar */}
          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between border border-zinc-200/50 dark:border-zinc-800 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-indigo-500/15 border border-indigo-500/15 rounded-lg">
                  <CalendarIcon className="w-5 h-5 text-indigo-500" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-100">2. Google Calendar</h3>
                  <span className="text-[9px] font-mono text-zinc-400 font-bold">Échéancier temporel v3</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 leading-normal">
                Transforme automatiquement les périodes de vos projets actifs et livrables critiques en plages de temps réelles sur votre Agenda Google.
              </p>

              {calendarLogs.length > 0 && (
                <div className="bg-zinc-100/50 dark:bg-zinc-950/30 p-2.5 rounded-xl border border-zinc-200/30 dark:border-zinc-850 h-24 overflow-y-auto text-[9.5px] font-mono text-zinc-500 space-y-1">
                  {calendarLogs.map((log, idx) => (
                    <div key={idx} className="truncate">{log}</div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={handleSyncCalendar}
                disabled={isSyncingCalendar}
                className="w-full py-2 px-3 bg-zinc-900 border border-transparent dark:bg-zinc-100 dark:text-zinc-900 text-white font-extrabold uppercase tracking-widest text-[10px] rounded-xl flex items-center justify-center gap-2 hover:opacity-95 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isSyncingCalendar ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Inscription Calendrier...</span>
                  </>
                ) : (
                  <>
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>Inscrire axes à l'Agenda</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Service 3: Google Drive */}
          <div className="glass-card rounded-2xl p-5 flex flex-col justify-between border border-zinc-200/50 dark:border-zinc-800 space-y-4">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-sky-500/15 border border-sky-500/15 rounded-lg">
                  <HardDrive className="w-5 h-5 text-sky-500" />
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-100">3. Google Drive Vault</h3>
                  <span className="text-[9px] font-mono text-zinc-400 font-bold">Sauvegarde Archivée v3</span>
                </div>
              </div>
              <p className="text-[11px] text-zinc-500 leading-normal">
                Archive un état d'audit textuel autonome complet du Plan de Progrès directement sur votre Google Drive pour des comptes rendus de gouvernance historique.
              </p>

              {uploadedFileUrl && (
                <div className="bg-sky-500/5 border border-sky-500/15 p-2 rounded-xl text-[10px] space-y-1">
                  <span className="font-bold text-sky-700 dark:text-sky-305 block truncate">{uploadedFileName}</span>
                  <a
                    href={uploadedFileUrl}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 underline font-extrabold flex items-center gap-0.5"
                  >
                    Consulter sur Google Drive <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={handleExportDriveReport}
                disabled={isSyncingDrive}
                className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-550 dark:bg-sky-950/20 dark:text-sky-400 hover:opacity-95 text-white font-extrabold uppercase tracking-widest text-[10px] rounded-xl flex items-center justify-center gap-2 shadow-sm border border-sky-500/10 cursor-pointer disabled:opacity-50"
              >
                {isSyncingDrive ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sauvegarde Drive...</span>
                  </>
                ) : (
                  <>
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>Exporter version texte</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      )}

      {/* Security notice and compliance */}
      <div className="p-4 rounded-xl bg-indigo-50/40 dark:bg-zinc-900 border border-indigo-100/50 dark:border-zinc-800 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs font-black text-zinc-800 dark:text-zinc-200 uppercase tracking-widest font-mono">Engagement de protection des données</h4>
          <p className="text-[10.5px] text-zinc-500 leading-normal">
            Le portail de pilotage de MAMA Holding S.A. communique de manière sécurisée en HTTPS et utilise les protocoles standard d'autorisation OAuth 2.0 pour les opérations de type cloud. Aucune modification destructive globale n'est opérée sur vos comptes sans validation humaine confirmée par fenêtre modale.
          </p>
        </div>
      </div>
    </div>
  );
}
