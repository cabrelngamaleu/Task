import React, { useState, useEffect, useRef } from 'react';
import { UserRole } from '../types';
import { ShieldAlert, ShieldCheck, KeyRound, Smartphone, HelpCircle, LogIn, Users } from 'lucide-react';

interface TwoFactorAuthProps {
  teamUsers: UserRole[];
  onLoginSuccess: (user: UserRole) => void;
}

export default function TwoFactorAuth({ teamUsers, onLoginSuccess }: TwoFactorAuthProps) {
  const [username, setUsername] = useState('gilles'); // Default to boss to let them test easily
  const [password, setPassword] = useState('mama2026');
  const [step, setStep] = useState<'CREDENTIALS' | '2FA'>('CREDENTIALS');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 2FA code inputs state - 6 separate digits
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  // Generated secret code properties for testing
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [timer, setTimer] = useState<number>(30);

  // Regenerate secret code + timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === '2FA') {
      // Generate a random 6 digit numeric code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedCode(code);
      setTimer(30);

      interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            // Generate a fresh one when expired
            const newCode = Math.floor(100000 + Math.random() * 900000).toString();
            setGeneratedCode(newCode);
            return 30;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [step]);

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Find if the selected username exists
    const userMatched = teamUsers.find(u => u.username === username.toLowerCase());
    if (!userMatched) {
      setErrorMsg("Cet identifiant d'équipe n'existe pas.");
      return;
    }

    // Check basic password (any password matching our corporate token or simple length is fine for simulation)
    if (password.length < 4) {
      setErrorMsg("Mot de passe incorrect ou trop court.");
      return;
    }

    // Valid credentials: shift to 2FA step
    setStep('2FA');
  };

  const handleDigitChange = (index: number, val: string) => {
    const freshVal = val.slice(-1); // Only store last char
    if (/^[0-9]$/.test(freshVal) || freshVal === '') {
      const newDigits = [...digits];
      newDigits[index] = freshVal;
      setDigits(newDigits);

      // Auto focus next input
      if (freshVal !== '' && index < 5) {
        inputRefs[index + 1].current?.focus();
      }
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Shifting back with Backspace
    if (e.key === 'Backspace' && digits[index] === '' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handle2FAVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const enteredCode = digits.join('');
    if (enteredCode !== generatedCode) {
      setErrorMsg("Code de double facteur erroné ou expiré. Veuillez réessayer.");
      // Clear digits
      setDigits(['', '', '', '', '', '']);
      inputRefs[0].current?.focus();
      return;
    }

    // Success! Log the user in
    const activeUser = teamUsers.find(u => u.username === username.toLowerCase())!;
    onLoginSuccess(activeUser);
  };

  return (
    <div className="min-h-screen flex items-center justify-center glass-bg relative overflow-hidden px-4 py-8 font-sans transition-colors duration-200">
      
      {/* Decorative Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[20%] left-[30%] w-[300px] h-[300px] bg-sky-500/10 dark:bg-sky-500/5 blur-[100px] rounded-full" />
        <div className="absolute bottom-[25%] right-[25%] w-[320px] h-[320px] bg-red-400/10 dark:bg-red-400/5 blur-[100px] rounded-full" />
      </div>

      <div className="w-full max-w-[420px] glass-card rounded-3xl p-8 transition-all z-10">
        
        {/* Visual branding header */}
        <div className="flex flex-col items-center text-center pb-6 mb-6 border-b border-zinc-200/50 dark:border-zinc-800/70">
          <div className="flex items-center gap-1.5 justify-center mb-1">
            <span className="text-xl font-black tracking-tight font-display text-zinc-900 dark:text-zinc-50">MAMA</span>
            <span className="text-xl font-bold tracking-tight font-display text-red-650 dark:text-red-500">HOLDING S.A.</span>
          </div>
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 dark:text-zinc-500 font-bold uppercase">
            PLAN D'ACTION 2026 - SERVICE PORTAL
          </span>
        </div>

        {step === 'CREDENTIALS' ? (
          /* Step 1: Corporate Credentials Form */
          <form onSubmit={handleCredentialsSubmit} className="space-y-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/40 text-zinc-700 dark:text-zinc-200 border border-white/20 dark:border-white/5">
                <KeyRound className="w-5 h-5 text-zinc-650 dark:text-zinc-300" />
              </div>
              <div>
                <h3 className="text-md font-semibold text-zinc-805 dark:text-zinc-50 font-display">
                  Connexion Sécurisée
                </h3>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                  Veuillez spécifier votre compte d’équipe MaMa
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Profile Picker Selector */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                Utilisateur Responsable
              </label>
              <div className="relative">
                <select
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-white/20 dark:bg-zinc-900/30 text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 shadow-xs font-medium pr-10"
                >
                  {teamUsers.map(u => (
                    <option key={u.username} value={u.username} className="bg-white dark:bg-zinc-900 text-zinc-805 dark:text-zinc-100">
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                  <Users className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Passsword Block */}
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                Code secret d’accès
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Introduisez votre mot de passe"
                className="w-full text-xs p-3 rounded-xl border border-zinc-200 dark:border-zinc-750 bg-white/20 dark:bg-zinc-900/30 text-zinc-800 dark:text-zinc-100 outline-none focus:border-zinc-400 shadow-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-zinc-900 hover:bg-zinc-850 dark:bg-zinc-50 dark:hover:bg-zinc-100 text-white dark:text-zinc-900 py-3 rounded-xl font-medium text-xs transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>S'authentifier</span>
            </button>

            {/* Quick Helper Tips for Boss */}
            <div className="bg-white/30 dark:bg-zinc-800/20 p-3.5 rounded-xl text-[10px] text-zinc-500 border border-white/10 dark:border-white/5 leading-relaxed font-sans mt-6">
              <span className="font-bold block mb-1 text-zinc-650 dark:text-zinc-400 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />
                INFO SÉCURITÉ CONSOLE:
              </span>
              Pour cette démonstration, tous les comptes d'équipe utilisent le mot de passe par défaut <code className="bg-zinc-200/60 dark:bg-zinc-700/60 font-mono px-1 rounded text-zinc-700 dark:text-zinc-305">mama2026</code>. Le compte de l'Administrateur Directeur Général donne un accès global de décision.
            </div>
          </form>
        ) : (
          /* Step 2: 2FA Double Factor Authentification Verification code input */
          <form onSubmit={handle2FAVerify} className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-zinc-100/50 dark:bg-zinc-800/40 text-zinc-700 dark:text-zinc-200 border border-white/20 dark:border-white/5">
                <Smartphone className="w-5 h-5 text-zinc-650 dark:text-zinc-300 animate-bounce" />
              </div>
              <div>
                <h3 className="text-md font-semibold text-zinc-800 dark:text-zinc-50 font-display">
                  Validation Double Facteur (2FA)
                </h3>
                <p className="text-[10px] text-zinc-405 dark:text-zinc-400">
                  Mesure de sécurité renforcée obligatoire à MaMa Holding
                </p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Simulated OTP Device Panel - gorgeous mockup */}
            <div className="bg-white/30 dark:bg-zinc-800/20 border border-zinc-200/15 dark:border-zinc-800/50 rounded-xl p-4 text-center">
              <span className="text-[9px] uppercase font-bold text-zinc-500 block tracking-widest mb-1.5 font-mono">
                📱 SIMULATEUR CLÉ TOTP MA-MASHIELD
              </span>
              <div className="flex items-center justify-center gap-3 my-2 bg-white/40 dark:bg-zinc-900/30 border border-zinc-200/20 dark:border-zinc-800 rounded-lg p-2 max-w-[220px] mx-auto shadow-inner">
                <span className="text-lg font-black font-mono tracking-widest text-zinc-800 dark:text-zinc-100">
                  {generatedCode}
                </span>
                <span className="text-zinc-300 dark:text-zinc-650">|</span>
                <div className="flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-450 font-bold">{timer}s</span>
                </div>
              </div>
              <p className="text-[9px] text-zinc-500 dark:text-zinc-400 leading-tight">
                Copiez ou tapez ce code temporaire généré automatiquement pour approuver la session d'accès.
              </p>
            </div>

            {/* Digit cells inputs block */}
            <div>
              <label className="block text-center text-[10px] font-bold text-zinc-505 dark:text-zinc-400 uppercase tracking-wider mb-3">
                Saisissez le code d'authentification à 6 chiffres
              </label>
              
              <div className="flex justify-center gap-2">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={inputRefs[idx]}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigitChange(idx, e.target.value)}
                    onKeyDown={e => handleDigitKeyDown(idx, e)}
                    className="w-11 h-12 text-center text-lg font-extrabold font-mono border border-zinc-200 dark:border-zinc-750 bg-white/25 dark:bg-zinc-900/40 rounded-xl text-zinc-850 dark:text-zinc-50 focus:border-zinc-500 outline-none shadow-xs transition-all focus:scale-105"
                  />
                ))}
              </div>
            </div>

            {/* Verify CTA */}
            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={digits.includes('')}
                className="w-full bg-zinc-900 hover:bg-zinc-850 dark:bg-zinc-50 dark:hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed text-white dark:text-zinc-900 py-3 rounded-xl font-semibold text-xs transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Confirmer l'identité 2FA</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('CREDENTIALS');
                  setDigits(['', '', '', '', '', '']);
                }}
                className="text-xs text-zinc-405 hover:text-zinc-650 dark:hover:text-zinc-200 text-center py-1 mt-1 outline-none cursor-pointer"
              >
                Retour
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
