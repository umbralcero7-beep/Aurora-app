import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { AuroraBrandLogo } from '../common/KineticFlowIsotype';
import { RegisterRestaurantModal } from './RegisterRestaurantModal';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Building2,
  Sparkles
} from 'lucide-react';
import { sounds } from '../../utils/audio';

export const LoginScreen: React.FC = () => {
  const { loginWithCredentials, quickLogin, users } = useAurora();

  // Minimalist Login Form State: Strictly Email & Password (Empty by default, no hardcoded PIN 1234)
  const [email, setEmail] = useState<string>('mariana.gerencia@auroragastro.co');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<{ message: string; code?: string } | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState<boolean>(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setAuthError({ message: 'Por favor ingresa tu correo electrónico y contraseña.' });
      sounds.playError();
      return;
    }

    setAuthError(null);
    setIsLoading(true);

    try {
      const res = await loginWithCredentials(email, password);
      if (!res.success) {
        setAuthError({
          message: res.message || 'Credenciales no reconocidas en el sistema.'
        });
        sounds.playError();
      }
    } catch (err: any) {
      setAuthError({
        message: err.message || 'Error de autenticación.'
      });
      sounds.playError();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden font-sans text-slate-100 selection:bg-amber-500 selection:text-slate-950">
      {/* Subtle Background Glows */}
      <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[20%] w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Centered Container */}
      <main className="w-full max-w-md mx-auto z-10 py-6 flex flex-col items-center">
        {/* Centered Aurora Logo & Icon */}
        <div className="mb-6 flex flex-col items-center justify-center text-center">
          <AuroraBrandLogo size="lg" showTagline={false} showOSBadge={false} />
        </div>

        <div className="w-full bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Header info */}
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-black text-white tracking-tight">
              Iniciar Sesión
            </h1>
            <p className="text-xs text-slate-400">
              Ingresa tus credenciales para acceder a la terminal de tu restaurante
            </p>
          </div>

          {/* Error Message */}
          {authError && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-start gap-2.5 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <div className="leading-snug">{authError.message}</div>
            </div>
          )}

          {/* Form: Strictly Email & Password */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300">
                Correo Electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="isaias@auroragastro.co"
                  className="w-full pl-10 pr-3 py-3 bg-slate-950/70 border border-slate-800 rounded-2xl text-sm font-medium text-white placeholder:text-slate-600 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-300">
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-slate-400 hover:text-amber-400 transition-colors flex items-center gap-1"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Ocultar</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Mostrar</span>
                    </>
                  )}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-3 bg-slate-950/70 border border-slate-800 rounded-2xl text-sm font-mono text-white placeholder:text-slate-600 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition-all"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-sm rounded-2xl shadow-lg hover:shadow-amber-500/20 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Iniciando sesión...</span>
                </>
              ) : (
                <>
                  <span>Ingresar a la Plataforma</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Register New Restaurant Section */}
          <div className="pt-2 border-t border-slate-800/80 text-center">
            <button
              type="button"
              onClick={() => {
                sounds.playBeep(900, 0.05);
                setIsRegisterOpen(true);
              }}
              className="w-full py-2.5 px-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/50 text-amber-400 text-xs font-bold transition-all flex items-center justify-center gap-2 group"
            >
              <Building2 className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span>Registrar Nuevo Restaurante</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            </button>
            <p className="text-[10px] text-slate-500 mt-2">
              ¿Nuevo establecimiento? Configura tu sede, módulos y resolución DIAN en minutos.
            </p>
          </div>

          {/* Controlled Demo Credentials for Testing (Operational Roles Only, SuperAdmin excluded) */}
          <div className="pt-1">
            <div className="text-[11px] text-slate-400 font-medium mb-1.5 text-center flex items-center justify-center gap-1.5">
              <span>Cargar credenciales de demostración operativa:</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {users.filter(u => u.role !== 'superadmin').slice(0, 4).map(u => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    sounds.playBeep(800, 0.04);
                    setEmail(u.email);
                    setPassword(u.pin);
                    setAuthError(null);
                  }}
                  className="p-2 rounded-xl bg-slate-950/60 hover:bg-slate-800 border border-slate-800/60 text-left transition-colors flex items-center gap-2 group"
                >
                  <img src={u.avatar} alt={u.name} className="w-6 h-6 rounded-full object-cover shrink-0" />
                  <div className="truncate flex-1 min-w-0">
                    <div className="text-xs font-bold text-slate-200 truncate group-hover:text-amber-400 transition-colors">{u.name}</div>
                    <div className="text-[10px] text-slate-400 truncate capitalize">{u.roleLabel.split('&')[0]}</div>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-2 text-center text-[10px] text-slate-500">
              Módulo SuperAdmin protegido por protocolo de elevación y 2FA.
            </div>
          </div>
        </div>
      </main>

      {/* Registration Modal */}
      <RegisterRestaurantModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
      />
    </div>
  );
};
