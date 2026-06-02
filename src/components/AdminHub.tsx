import React, { useState, useEffect } from 'react';
import { motion, animate } from 'motion/react';
import { UserRole, UserPermissions } from '../types';
import { 
  Users, 
  UserPlus, 
  ShieldAlert, 
  ShieldCheck, 
  KeyRound, 
  Sliders, 
  Trash2, 
  CheckCircle2, 
  X, 
  User, 
  Info, 
  Sparkles, 
  Lock, 
  Unlock,
  FileText,
  Cloud,
  Coins,
  BrainCircuit,
  Wrench,
  UserCheck
} from 'lucide-react';

interface AdminHubProps {
  currentUser: UserRole | null;
  usersList: UserRole[];
  onUpdateUsersList: (updated: UserRole[]) => void;
  triggerNotification: (msg: string, type: 'info' | 'success' | 'warning' | 'critical') => void;
}

export const getDefaultPermissionsForRole = (role: string, username: string): UserPermissions => {
  const isChief = username === 'cabrel' || role.toLowerCase().includes('chef') || role.toLowerCase().includes('informatique');
  const isADG = username === 'gilles' || role.toLowerCase().includes('directeur général') || role.toLowerCase().includes('administrateur');

  if (isADG || isChief) {
    return {
      canAutomateReports: true,
      canSyncGoogle: true,
      canEditBudgetKPIs: true,
      canManageRisks: true,
      canManageInterventions: true,
    };
  }

  if (role.toLowerCase().includes('assistant')) {
    return {
      canAutomateReports: false,
      canSyncGoogle: false,
      canEditBudgetKPIs: true,
      canManageRisks: false,
      canManageInterventions: true,
    };
  }

  // Technical agents
  return {
    canAutomateReports: false,
    canSyncGoogle: false,
    canEditBudgetKPIs: false,
    canManageRisks: false,
    canManageInterventions: true,
  };
};

const ProgressiveScore = ({ value }: { value: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (latest) => setDisplayValue(Math.round(latest))
    });
    return () => controls.stop();
  }, [value]);

  return <span>{displayValue}</span>;
};

export default function AdminHub({
  currentUser,
  usersList,
  onUpdateUsersList,
  triggerNotification
}: AdminHubProps) {
  const [selectedUsername, setSelectedUsername] = useState<string>(usersList[0]?.username || '');
  
  // Create Profile States
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newPole, setNewPole] = useState<'IT' | 'TECH' | 'ALL'>('TECH');
  const [newPassword, setNewPassword] = useState('mama2026');
  const [newAvatar, setNewAvatar] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80');
  
  const [isAddingUser, setIsAddingUser] = useState(false);

  // Authorization check
  const isChief = currentUser?.username === 'cabrel' || currentUser?.role === 'Chef de Service Informatique';
  const isADG = currentUser?.username === 'gilles' || currentUser?.role === 'Administrateur Directeur Général';
  const hasAdminAccess = isChief || isADG;

  const selectedUser = usersList.find(u => u.username === selectedUsername);

  const handleTogglePermission = (field: keyof UserPermissions) => {
    if (!selectedUser) return;
    
    // Prevent self-demotion from core administrative rights to keep the portal safe
    if (selectedUser.username === currentUser?.username && field === 'canEditBudgetKPIs') {
      triggerNotification("Par mesure de sécurité, vous ne pouvez pas révoquer vos propres privilèges d'administration.", "warning");
      return;
    }

    const currentPerms = selectedUser.permissions || getDefaultPermissionsForRole(selectedUser.role, selectedUser.username);
    const updatedPerms: UserPermissions = {
      ...currentPerms,
      [field]: !currentPerms[field]
    };

    const updatedList = usersList.map(u => {
      if (u.username === selectedUser.username) {
        return {
          ...u,
          permissions: updatedPerms
        };
      }
      return u;
    });

    onUpdateUsersList(updatedList);
    triggerNotification(`Droit mis à jour avec succès pour ${selectedUser.name}.`, 'success');
  };

  const handleUpdatePassword = (usernameToUpdate: string, pass: string) => {
    if (!pass || pass.length < 4) {
      triggerNotification("Le mot de passe doit contenir au moins 4 caractères.", "warning");
      return;
    }
    const updatedList = usersList.map(u => {
      if (u.username === usernameToUpdate) {
        return { ...u, password: pass };
      }
      return u;
    });
    onUpdateUsersList(updatedList);
    triggerNotification(`Mot de passe secret mis à jour pour ce profil.`, 'success');
  };

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUsername = newUsername.trim().toLowerCase();
    if (!cleanUsername) {
      setErrorMsg("L'identifiant est obligatoire.");
      return;
    }

    if (usersList.some(u => u.username === cleanUsername)) {
      setErrorMsg("Cet identifiant d'équipe est déjà attribué.");
      return;
    }

    if (!newName.trim() || !newRole.trim()) {
      setErrorMsg("Les champs Nom et Poste sont obligatoires.");
      return;
    }

    const defaultPerms = getDefaultPermissionsForRole(newRole, cleanUsername);

    const newUserObj: UserRole = {
      username: cleanUsername,
      name: newName.trim(),
      role: newRole.trim(),
      pole: newPole === 'ALL' ? 'ALL' : newPole,
      avatar: newAvatar,
      password: newPassword,
      permissions: defaultPerms
    };

    const updatedList = [...usersList, newUserObj];
    onUpdateUsersList(updatedList);
    setSelectedUsername(cleanUsername);
    triggerNotification(`Profil d'équipe créé pour ${newUserObj.name} !`, 'success');

    // Reset Form
    setNewUsername('');
    setNewName('');
    setNewRole('');
    setNewPole('TECH');
    setNewPassword('mama2026');
    setIsAddingUser(false);
  };

  const handleDeleteUser = (usernameToDelete: string) => {
    if (usernameToDelete === currentUser?.username) {
      triggerNotification("Action interdite : vous ne pouvez pas liquider votre propre profil d'administration actif.", "critical");
      return;
    }

    const userToDelete = usersList.find(u => u.username === usernameToDelete);
    if (!userToDelete) return;

    if (userToDelete.username === 'gilles' || userToDelete.username === 'cabrel') {
      triggerNotification("Ce profil d'administration d'origine ne peut pas être supprimé par mesure de sûreté matérielle.", "critical");
      return;
    }

    const confirmed = window.confirm(`Voulez-vous révoquer définitivement le profil d'équipe de ${userToDelete.name} ?`);
    if (!confirmed) return;

    const updatedList = usersList.filter(u => u.username !== usernameToDelete);
    onUpdateUsersList(updatedList);
    
    // Fallback selection
    const remaining = updatedList[0]?.username || '';
    setSelectedUsername(remaining);
    triggerNotification(`Compte d'équipe révoqué avec succès.`, 'info');
  };

  const [errorMsg, setErrorMsg] = useState('');

  // Access Denied Template if current user isn't IT manager or Managing director
  if (!hasAdminAccess) {
    return (
      <div className="p-8 text-center rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/40 dark:border-zinc-800 max-w-lg mx-auto space-y-4 font-sans">
        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6 text-red-500" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-100 uppercase tracking-widest font-mono">Accès Réservé de niveau Directeur</h3>
          <p className="text-xs text-zinc-500 leading-normal">
            Le module de gouvernance des profils et d'attribution de privilèges est strictement confidentiel. Seul le <strong>Chef de Service Informatique</strong> et l'<strong>Administrateur Directeur Général</strong> sont habilités à provisionner des utilisateurs ou attribuer des droits satellite.
          </p>
        </div>
        <div className="bg-zinc-100/50 dark:bg-zinc-950/20 p-3 rounded-xl border border-zinc-200/40 dark:border-zinc-850 text-[10.5px] text-zinc-500">
          <span>Profil actif actuel : <strong>{currentUser?.name}</strong> ({currentUser?.role})</span>
        </div>
      </div>
    );
  }

  // Get active permissions of selected user
  const activePermissions = selectedUser?.permissions || (selectedUser ? getDefaultPermissionsForRole(selectedUser.role, selectedUser.username) : null);

  const [auditCache, setAuditCache] = useState<Record<string, any>>({});
  const [isAuditing, setIsAuditing] = useState(false);

  const handleRunSecurityAudit = async () => {
    if (!selectedUser) return;
    setIsAuditing(true);
    try {
      const resp = await fetch('/api/admin/audit-permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: {
            username: selectedUser.username,
            name: selectedUser.name,
            role: selectedUser.role,
            pole: selectedUser.pole
          },
          activePermissions
        })
      });
      const data = await resp.json();
      if (data.success && data.result) {
        setAuditCache(prev => ({
          ...prev,
          [selectedUser.username]: data.result
        }));
        triggerNotification(`Analyse de sécurité terminée pour le profil de ${selectedUser.name}.`, 'success');
      } else {
        triggerNotification(data.error || "Impossible de compléter l'audit de sécurité IA.", "critical");
      }
    } catch (err: any) {
      console.error(err);
      triggerNotification("Erreur lors de la communication avec le serveur d'audit.", "critical");
    } finally {
      setIsAuditing(false);
    }
  };

  const handleApplySuggestedPermissions = () => {
    const currentAudit = auditCache[selectedUsername];
    if (!currentAudit || !selectedUser) return;

    const suggested = currentAudit.suggestedPermissions;
    const updatedList = usersList.map(u => {
      if (u.username === selectedUser.username) {
        return {
          ...u,
          permissions: { ...suggested }
        };
      }
      return u;
    });

    onUpdateUsersList(updatedList);
    
    // Update cache status to locked optimal
    setAuditCache(prev => {
      const active = prev[selectedUser.username];
      if (active) {
        return {
          ...prev,
          [selectedUser.username]: {
            ...active,
            coherenceScore: 100,
            status: "Optimal (Sécurisé)",
            analysis: `L'administration a approuvé et appliqué l'ajustement suggéré par l'IA Gemini. Les droits d'accès de ${selectedUser.name} sont parfaitement cohérents.`
          }
        };
      }
      return prev;
    });
    
    triggerNotification(`Permissions optimales appliquées avec succès à ${selectedUser.name}!`, 'success');
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Executive Intro Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-red-500/10 to-transparent p-5 rounded-2xl border border-red-500/10 dark:from-red-950/15">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-red-650" />
            Console d’Administration & Gestion des Droits d’Accès
          </h2>
          <p className="text-xs text-zinc-500 mt-1 leading-normal max-w-xl">
            Système d'octroi de droits fins et de provisionnement d'utilisateurs. Les administrateurs peuvent ajouter des collaborateurs techniques, distribuer les accès satellitaires ou redéfinir la sécurité d'accès 2FA.
          </p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setIsAddingUser(!isAddingUser)}
            className="px-4 py-2 bg-red-650 hover:bg-red-600 font-extrabold text-xs uppercase tracking-wider text-white rounded-xl flex items-center gap-2 shadow-md cursor-pointer transition-all"
          >
            {isAddingUser ? (
              <>
                <X className="w-4 h-4" />
                <span>Fermer le formulaire</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Nouveau Profil Collaborateur</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isAddingUser && (
        /* Create user interface card */
        <form onSubmit={handleCreateUserSubmit} className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-6 rounded-2xl shadow-xs space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5 pb-2 border-b border-zinc-100 dark:border-zinc-800">
            <UserPlus className="w-4 h-4 text-red-600" />
            Création d'un Profil d'Équipe Mama Holding
          </h3>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs rounded-lg">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                Identifiant Unique de Connexion (Username)
              </label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={e => setNewUsername(e.target.value)}
                placeholder="Ex. modibo, mezang"
                className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                Nom Complet de l'agent
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Ex. Modibo Ousmanou"
                className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                Poste officiel / Fonction
              </label>
              <input
                type="text"
                required
                value={newRole}
                onChange={e => setNewRole(e.target.value)}
                placeholder="Ex. Assistant Informatique"
                className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                Pôle d'action rattaché
              </label>
              <select
                value={newPole}
                onChange={e => setNewPole(e.target.value as any)}
                className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 outline-none"
              >
                <option value="IT">IT (Réseau et Sécurité)</option>
                <option value="TECH">TECH (Génie civil et Solaire)</option>
                <option value="ALL">ALL (Gouvernance complète / Direction)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                Mot de Passe 2FA par Défaut
              </label>
              <input
                type="text"
                required
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="mama2026"
                className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                Avatar URL de démonstration
              </label>
              <input
                type="text"
                required
                value={newAvatar}
                onChange={e => setNewAvatar(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-transparent text-zinc-800 dark:text-zinc-100 outline-none text-zinc-400"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setIsAddingUser(false)}
              className="px-4 py-2 border border-zinc-200 dark:border-zinc-750 text-zinc-700 dark:text-zinc-300 rounded-lg text-xs font-bold"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-50 dark:text-zinc-900 text-white rounded-lg text-xs font-bold"
            >
              Créer le Collaborateur
            </button>
          </div>
        </form>
      )}

      {/* Admin Panel Double Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Users list list */}
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <h3 className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-zinc-500" />
              Effectifs MaMa Holding ({usersList.length})
            </h3>
            <span className="text-[10px] font-mono text-zinc-400 bg-zinc-50 dark:bg-zinc-950 px-2 py-0.5 rounded-md font-bold">ACTIVE ROSTER</span>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {usersList.map((usr) => {
              const uSelected = usr.username === selectedUsername;
              const isDirectAdmin = usr.username === 'cabrel' || usr.username === 'gilles' || usr.role === 'Chef de Service Informatique' || usr.role === 'Administrateur Directeur Général';
              
              return (
                <div
                  key={usr.username}
                  onClick={() => setSelectedUsername(usr.username)}
                  className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    uSelected
                      ? 'border-indigo-500/30 bg-indigo-500/5 dark:border-indigo-400/20 dark:bg-indigo-400/5'
                      : 'border-zinc-200/60 dark:border-zinc-850 hover:bg-zinc-50/50 dark:hover:bg-zinc-850/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <img src={usr.avatar} alt={usr.name} className="w-8 h-8 rounded-full border border-zinc-200/60 shrink-0" />
                    <div className="text-left leading-tight truncate">
                      <span className="font-bold text-xs text-zinc-800 dark:text-zinc-100 truncate block">{usr.name}</span>
                      <span className="text-[10px] text-zinc-400 truncate block">{usr.role}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex flex-col items-end">
                      <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                        usr.pole === 'IT' 
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300' 
                          : usr.pole === 'TECH' 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300'
                      }`}>
                        {usr.pole}
                      </span>
                    </div>

                    {isDirectAdmin && (
                      <span className="p-0.5" title="Administrateur Système">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                      </span>
                    )}

                    {(!isDirectAdmin || usr.username !== 'cabrel' && usr.username !== 'gilles') && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteUser(usr.username);
                        }}
                        className="p-1 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950/40 dark:hover:text-red-400 text-zinc-400 rounded-lg cursor-pointer transition-all"
                        title="Révoquer le profil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Permission modifiers and password modifiers */}
        <div className="lg:col-span-7 space-y-6">
          {selectedUser ? (
            <>
              {/* Permission Matrix Area */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2.5">
                    <img src={selectedUser.avatar} alt={selectedUser.name} className="w-10 h-10 rounded-full border border-zinc-200" />
                    <div>
                      <h3 className="text-sm font-extrabold text-zinc-850 dark:text-zinc-55">{selectedUser.name}</h3>
                      <span className="text-[10px] text-zinc-400 font-medium block">Réglage des privilèges pour {selectedUser.role}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-zinc-500">
                    <Sliders className="w-3.5 h-3.5 text-zinc-400" />
                    <span>DÉBLOCAGE</span>
                  </div>
                </div>

                {/* Sub-notice showing total privileges mapped */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-zinc-450 dark:text-zinc-500 font-mono">MATRICE D'HABILITATION</h4>

                  {/* Toggle Fields list */}
                  <div className="space-y-2.5">
                    
                    {/* Item 1: canAutomateReports */}
                    <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50/20 dark:hover:bg-zinc-900/40">
                      <div className="flex items-start gap-2.5 pr-4">
                        <div className="p-1 px-1.5 bg-indigo-500/10 rounded-lg text-indigo-500 mt-0.5 shrink-0">
                          <BrainCircuit className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-150 block">Compilation & Automatisation de rapports</span>
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-normal">
                            Permet d'interroger le LLM Gemini pour générer de manière autonome des rapports exécutifs hebdomadaires.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePermission('canAutomateReports')}
                        className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg border cursor-pointer shrink-0 transition-all ${
                          activePermissions?.canAutomateReports
                            ? 'bg-emerald-500/10 border-emerald-550/20 text-emerald-700 dark:text-emerald-400'
                            : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-250 dark:border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {activePermissions?.canAutomateReports ? "APPROUVÉ" : "RÉVOQUÉ"}
                      </button>
                    </div>

                    {/* Item 2: canSyncGoogle */}
                    <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50/20 dark:hover:bg-zinc-900/40">
                      <div className="flex items-start gap-2.5 pr-4">
                        <div className="p-1 px-1.5 bg-emerald-500/10 rounded-lg text-emerald-500 mt-0.5 shrink-0">
                          <Cloud className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-150 block">Liaison Google Workspace Directe</span>
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-normal">
                            Autorise le transfert unifié ou l'archivage de synthèse sur Google Sheets, Calendar et Google Drive.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePermission('canSyncGoogle')}
                        className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg border cursor-pointer shrink-0 transition-all ${
                          activePermissions?.canSyncGoogle
                            ? 'bg-emerald-500/10 border-emerald-550/20 text-emerald-700 dark:text-emerald-400'
                            : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-250 dark:border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {activePermissions?.canSyncGoogle ? "APPROUVÉ" : "RÉVOQUÉ"}
                      </button>
                    </div>

                    {/* Item 3: canEditBudgetKPIs */}
                    <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50/20 dark:hover:bg-zinc-900/40">
                      <div className="flex items-start gap-2.5 pr-4">
                        <div className="p-1 px-1.5 bg-yellow-500/10 rounded-lg text-yellow-600 dark:text-yellow-455 mt-0.5 shrink-0">
                          <Coins className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-150 block">Édition des Budgets & Relevés KPI</span>
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-normal">
                            Permet l'allocation de fonds de trésorerie sur les axes et la modification forcée des variables KPI.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePermission('canEditBudgetKPIs')}
                        className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg border cursor-pointer shrink-0 transition-all ${
                          activePermissions?.canEditBudgetKPIs
                            ? 'bg-emerald-500/10 border-emerald-550/20 text-emerald-700 dark:text-emerald-400'
                            : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-250 dark:border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {activePermissions?.canEditBudgetKPIs ? "APPROUVÉ" : "RÉVOQUÉ"}
                      </button>
                    </div>

                    {/* Item 4: canManageRisks */}
                    <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50/20 dark:hover:bg-zinc-900/40">
                      <div className="flex items-start gap-2.5 pr-4">
                        <div className="p-1 px-1.5 bg-red-500/10 rounded-lg text-red-550 mt-0.5 shrink-0">
                          <ShieldAlert className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-150 block">Cartographie des Risques Majeurs</span>
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-normal">
                            Définit qui est habilité à ajouter de nouveaux risques opérationnels et de modifier leurs conditions de criticité.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePermission('canManageRisks')}
                        className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg border cursor-pointer shrink-0 transition-all ${
                          activePermissions?.canManageRisks
                            ? 'bg-emerald-500/10 border-emerald-550/20 text-emerald-700 dark:text-emerald-400'
                            : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-250 dark:border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {activePermissions?.canManageRisks ? "APPROUVÉ" : "RÉVOQUÉ"}
                      </button>
                    </div>

                    {/* Item 5: canManageInterventions */}
                    <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-850 hover:bg-zinc-50/20 dark:hover:bg-zinc-900/40">
                      <div className="flex items-start gap-2.5 pr-4">
                        <div className="p-1 px-1.5 bg-sky-500/10 rounded-lg text-sky-500 mt-0.5 shrink-0">
                          <Wrench className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-150 block">Enregistrement d'interventions terrain</span>
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-normal">
                            Autorise le téléversement de livreurs de preuve géo-référencées d'état d'avancement technique.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTogglePermission('canManageInterventions')}
                        className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg border cursor-pointer shrink-0 transition-all ${
                          activePermissions?.canManageInterventions
                            ? 'bg-emerald-500/10 border-emerald-550/20 text-emerald-700 dark:text-emerald-400'
                            : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-250 dark:border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {activePermissions?.canManageInterventions ? "APPROUVÉ" : "RÉVOQUÉ"}
                      </button>
                    </div>

                  </div>
                </div>
              </div>

              {/* AI SECURITY COMPLIANCE AUDIT PANEL */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800 font-sans">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <h4 className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
                      Audit de cohérence & Sécurité IA
                      <span className="bg-purple-100 text-purple-800 text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md dark:bg-purple-950/45 dark:text-purple-300">
                        Gemini AI
                      </span>
                    </h4>
                  </div>
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                </div>

                <div className="text-xs text-zinc-500 leading-relaxed font-sans">
                  L'IA analyse en temps réel l'adéquation opérationnelle de l'agent (poste, pôle {selectedUser.pole}) avec les habilitations et les règles d'attribution de la holding.
                </div>

                {/* Audit state machine rendering */}
                {isAuditing ? (
                  <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/10 flex flex-col items-center justify-center space-y-3 py-6">
                    <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    <div className="space-y-1 text-center">
                      <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 block animate-pulse">
                        Génération du diagnostic en cours...
                      </span>
                      <p className="text-[10px] text-zinc-450">
                        Analyse du principe de moindre privilège et de la surface d'attaque...
                      </p>
                    </div>
                  </div>
                ) : auditCache[selectedUser.username] ? (
                  /* Show audit response output */
                  (() => {
                    const audit = auditCache[selectedUser.username];
                    const score = audit.coherenceScore;
                    const isOptimal = score >= 90;
                    const isRisk = score < 60;
                    
                    // Check if current permissions match the suggested ones to see if there is any drift
                    const currentPerms = activePermissions || {
                      canAutomateReports: false,
                      canSyncGoogle: false,
                      canEditBudgetKPIs: false,
                      canManageRisks: false,
                      canManageInterventions: false
                    };
                    const suggestedPerms = audit.suggestedPermissions || {
                      canAutomateReports: false,
                      canSyncGoogle: false,
                      canEditBudgetKPIs: false,
                      canManageRisks: false,
                      canManageInterventions: false
                    };
                    
                    const hasDrift = 
                      currentPerms.canAutomateReports !== suggestedPerms.canAutomateReports ||
                      currentPerms.canSyncGoogle !== suggestedPerms.canSyncGoogle ||
                      currentPerms.canEditBudgetKPIs !== suggestedPerms.canEditBudgetKPIs ||
                      currentPerms.canManageRisks !== suggestedPerms.canManageRisks ||
                      currentPerms.canManageInterventions !== suggestedPerms.canManageInterventions;

                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="space-y-4"
                      >
                        {/* Score Indicator & Status Badge */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-zinc-50/50 dark:bg-zinc-950/30 p-3.5 rounded-xl border border-zinc-200/40 dark:border-zinc-850">
                          <div className="sm:col-span-4 flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-zinc-100 dark:border-zinc-850 pb-3 sm:pb-0 sm:pr-3 shrink-0_">
                            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400 font-mono">Cohérence IA</span>
                            <div className="flex items-baseline mt-1">
                              <span className={`text-3xl font-black ${isOptimal ? 'text-emerald-600 dark:text-emerald-400' : isRisk ? 'text-red-600 dark:text-red-400' : 'text-amber-500'}`}>
                                <ProgressiveScore value={score} />
                              </span>
                              <span className="text-[11px] text-zinc-400 font-normal">/100</span>
                            </div>
                          </div>
                          
                          <div className="sm:col-span-8 pl-1 text-center sm:text-left leading-normal space-y-1.5">
                            <motion.span 
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.6, duration: 0.4 }}
                              className={`inline-block text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                                isOptimal 
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300' 
                                  : isRisk 
                                    ? 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300' 
                                    : 'bg-amber-100 text-amber-850 dark:bg-amber-950/40 dark:text-amber-300'
                              }`}
                            >
                              {audit.status}
                            </motion.span>
                            <motion.p 
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.9, duration: 0.4 }}
                              className="text-[10.5px] text-zinc-550 dark:text-zinc-400 leading-normal font-sans"
                            >
                              {audit.analysis}
                            </motion.p>
                          </div>
                        </div>

                        {/* Risks Identified block */}
                        {audit.risksIdentified && audit.risksIdentified.length > 0 && (
                          <div className="p-3 bg-red-500/5 dark:bg-red-950/15 border border-red-500/10 rounded-xl space-y-1.5">
                            <span className="text-[9.5px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 font-mono block">
                              ⚠️ Anomalies ou Risques Détectés :
                            </span>
                            <ul className="list-disc pl-4 space-y-1">
                              {audit.risksIdentified.map((risk: string, i: number) => (
                                <li key={i} className="text-[10.5px] text-zinc-650 dark:text-zinc-400 leading-relaxed font-sans list-item">
                                  {risk}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Side-by-side comparison of rights */}
                        <div className="space-y-1.5">
                          <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-450 font-mono block">
                            Comparatif Droits Actuels vs Recommandations RSSI :
                          </span>

                          <div className="border border-zinc-150 dark:border-zinc-850 rounded-xl overflow-hidden divide-y divide-zinc-150 dark:divide-zinc-850 text-xs">
                            
                            {/* Line canAutomateReports */}
                            <div className="p-2 px-3 flex items-center justify-between hover:bg-zinc-50/20">
                              <span className="text-zinc-600 dark:text-zinc-400 font-medium">Automatisation Rapports (IA)</span>
                              <div className="flex items-center gap-2">
                                <span className={`text-[10.1px] font-mono ${currentPerms.canAutomateReports ? 'text-emerald-600 font-bold' : 'text-zinc-400'}`}>
                                  {currentPerms.canAutomateReports ? 'OUI' : 'NON'}
                                </span>
                                <span className="text-zinc-300">→</span>
                                <span className={`text-[10.1px] font-mono px-1 rounded-sm ${
                                  suggestedPerms.canAutomateReports ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold' : 'bg-red-500/10 text-red-800 dark:text-red-300'
                                }`}>
                                  {suggestedPerms.canAutomateReports ? 'CONSEILLÉ' : 'RÉVOQUÉ'}
                                </span>
                              </div>
                            </div>

                            {/* Line canSyncGoogle */}
                            <div className="p-2 px-3 flex items-center justify-between hover:bg-zinc-50/20">
                              <span className="text-zinc-600 dark:text-zinc-400 font-medium">Liaison Google Workspace</span>
                              <div className="flex items-center gap-2 font-sans">
                                <span className={`text-[10.1px] font-mono ${currentPerms.canSyncGoogle ? 'text-emerald-600 font-bold' : 'text-zinc-400'}`}>
                                  {currentPerms.canSyncGoogle ? 'OUI' : 'NON'}
                                </span>
                                <span className="text-zinc-300">→</span>
                                <span className={`text-[10.1px] font-mono px-1 rounded-sm ${
                                  suggestedPerms.canSyncGoogle ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold' : 'bg-red-500/10 text-red-800 dark:text-red-300'
                                }`}>
                                  {suggestedPerms.canSyncGoogle ? 'CONSEILLÉ' : 'RÉVOQUÉ'}
                                </span>
                              </div>
                            </div>

                            {/* Line canEditBudgetKPIs */}
                            <div className="p-2 px-3 flex items-center justify-between hover:bg-zinc-50/20">
                              <span className="text-zinc-600 dark:text-zinc-400 font-medium">Édition Budgets & KPIs</span>
                              <div className="flex items-center gap-2">
                                <span className={`text-[10.1px] font-mono ${currentPerms.canEditBudgetKPIs ? 'text-emerald-600 font-bold' : 'text-zinc-400'}`}>
                                  {currentPerms.canEditBudgetKPIs ? 'OUI' : 'NON'}
                                </span>
                                <span className="text-zinc-300">→</span>
                                <span className={`text-[10.1px] font-mono px-1 rounded-sm ${
                                  suggestedPerms.canEditBudgetKPIs ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold' : 'bg-red-500/10 text-red-800 dark:text-red-300'
                                }`}>
                                  {suggestedPerms.canEditBudgetKPIs ? 'CONSEILLÉ' : 'RÉVOQUÉ'}
                                </span>
                              </div>
                            </div>

                            {/* Line canManageRisks */}
                            <div className="p-2 px-3 flex items-center justify-between hover:bg-zinc-50/20">
                              <span className="text-zinc-600 dark:text-zinc-400 font-medium font-sans">Gestion des Risques</span>
                              <div className="flex items-center gap-2">
                                <span className={`text-[10.1px] font-mono ${currentPerms.canManageRisks ? 'text-emerald-600 font-bold' : 'text-zinc-400'}`}>
                                  {currentPerms.canManageRisks ? 'OUI' : 'NON'}
                                </span>
                                <span className="text-zinc-300">→</span>
                                <span className={`text-[10.1px] font-mono px-1 rounded-sm ${
                                  suggestedPerms.canManageRisks ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold' : 'bg-red-500/10 text-red-800 dark:text-red-300'
                                }`}>
                                  {suggestedPerms.canManageRisks ? 'CONSEILLÉ' : 'RÉVOQUÉ'}
                                </span>
                              </div>
                            </div>

                            {/* Line canManageInterventions */}
                            <div className="p-2 px-3 flex items-center justify-between hover:bg-zinc-50/20">
                              <span className="text-zinc-600 dark:text-zinc-400 font-medium">Interventions Terrain</span>
                              <div className="flex items-center gap-2">
                                <span className={`text-[10.1px] font-mono ${currentPerms.canManageInterventions ? 'text-emerald-600 font-bold' : 'text-zinc-400'}`}>
                                  {currentPerms.canManageInterventions ? 'OUI' : 'NON'}
                                </span>
                                <span className="text-zinc-300">→</span>
                                <span className={`text-[10.1px] font-mono px-1 rounded-sm ${
                                  suggestedPerms.canManageInterventions ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold' : 'bg-red-500/10 text-red-800 dark:text-red-300'
                                }`}>
                                  {suggestedPerms.canManageInterventions ? 'CONSEILLÉ' : 'RÉVOQUÉ'}
                                </span>
                              </div>
                            </div>

                          </div>
                        </div>

                        {/* Explanation block */}
                        {audit.explanationOfSuggestions && (
                          <div className="bg-purple-500/5 border border-purple-500/10 p-3 rounded-xl text-[10.5px] leading-relaxed text-purple-900 dark:text-purple-300 font-sans">
                            <span className="font-extrabold uppercase tracking-wide text-[9px] text-purple-750 dark:text-purple-400 block mb-0.5 font-mono">
                              Explication des ajustements :
                            </span>
                            {audit.explanationOfSuggestions}
                          </div>
                        )}

                        {/* Actions buttons */}
                        <div className="flex gap-2.5 pt-1.5 font-sans">
                          <button
                            type="button"
                            onClick={handleRunSecurityAudit}
                            className="flex-1 px-3 py-2 border border-zinc-250 dark:border-zinc-700 text-zinc-650 dark:text-zinc-300 font-bold text-xs rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-all cursor-pointer text-center"
                          >
                            Ré-analyser
                          </button>
                          
                          {hasDrift && (
                            <button
                              type="button"
                              onClick={handleApplySuggestedPermissions}
                              className="flex-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-550 font-extrabold text-xs text-white uppercase rounded-xl transition-all shadow-md cursor-pointer text-center flex items-center justify-center gap-1.5 font-sans"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Appliquer</span>
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })()
                ) : (
                  /* Initial default clean state */
                  <div className="p-4 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center text-center space-y-3 py-6 font-sans">
                    <BrainCircuit className="w-8 h-8 text-zinc-400 dark:text-zinc-600" />
                    <div className="space-y-1">
                      <span className="text-[11px] font-extrabold text-zinc-750 dark:text-zinc-350 uppercase tracking-widest font-mono">
                        Aucun diagnostic actif
                      </span>
                      <p className="text-[10px] text-zinc-405 max-w-xs leading-relaxed">
                        L'IA analysera le profil de <strong>{selectedUser.name}</strong> ({selectedUser.role}) pour préconiser d'éventuels ajustements d'attribution par pôle.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRunSecurityAudit}
                      className="px-4 py-2 border border-purple-500/25 bg-purple-500/10 text-purple-700 hover:bg-purple-500/15 dark:border-purple-400/20 dark:text-purple-300 font-extrabold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all flex items-center gap-1.5 shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-purple-650" />
                      <span>Lancer l'audit de sécurité IA</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Password / credentials modifier Area */}
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 p-5 rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                  <KeyRound className="w-4 h-4 text-zinc-500" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-zinc-850 dark:text-zinc-100">
                    Sûreté d'Accès : Code secret 2FA d'Équipe
                  </h4>
                </div>
                
                <p className="text-[11px] text-zinc-400 leading-relaxed mb-4">
                  Cet identificateur sert de barrière de premier niveau lors de l'authentification. L'agent devra ensuite obtenir et valider un code dynamique double-facteur à 6 chiffres temporisés pour finaliser sa connexion.
                </p>

                <div className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    defaultValue={selectedUser.password || 'mama2026'}
                    id={`pass-input-${selectedUser.username}`}
                    placeholder="Nouveau code d'accès"
                    className="flex-1 text-xs px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none font-mono text-zinc-700 dark:text-zinc-200"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById(`pass-input-${selectedUser.username}`) as HTMLInputElement;
                      if (input) {
                        handleUpdatePassword(selectedUser.username, input.value);
                      }
                    }}
                    className="px-3 py-2 bg-zinc-900 hover:bg-zinc-850 dark:bg-zinc-100 dark:hover:bg-zinc-50 dark:text-zinc-900 rounded-xl font-bold text-xs cursor-pointer text-white"
                  >
                    Redéfinir le secret
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center rounded-2xl bg-zinc-100/40 dark:bg-zinc-850/20 text-zinc-400 border border-zinc-200/40 dark:border-zinc-800/40 text-xs">
              Veuillez sélectionner un profil de collaborateur à gauche.
            </div>
          )}
        </div>

      </div>

      {/* Safety system policy card */}
      <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/40 dark:border-zinc-850 flex items-start gap-3">
        <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest font-mono">Note stratégique de gouvernance</h4>
          <p className="text-[9.5px] text-zinc-400 leading-relaxed">
            La création de profils et la configuration des habilitations sont effectives en mémoire locale et synchronisables sur les périphériques du pôle. Assurez-vous d'informer les équipes lors d'un changement de politique d'accès ou d'un re-set de mot de passe.
          </p>
        </div>
      </div>
    </div>
  );
}
