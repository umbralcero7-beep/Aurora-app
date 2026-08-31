import React, { useState } from 'react';
import { useAurora } from '../../context/AuroraContext';
import { KineticFlowIsotype } from '../common/KineticFlowIsotype';
import {
  Lock,
  Unlock,
  LogOut,
  UserCheck,
  AlertCircle,
  Delete,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { sounds } from '../../utils/audio';

export const LockScreenModal: React.FC = () => {
  const {
    currentUser,
    unlockTerminal,
    logout,
    users,
    quickLogin
  } = useAurora();

  const [pinInput, setPinInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleKeypadPress = (val: string) => {
    sounds.playBeep(700, 0.03);
    setErrorMessage(null);
    if (val === 'clear') {
      setPinInput('');
      return;
    }
    if (val === 'backspace') {
      setPinInput(prev => prev.slice(0, -1));
      return;
    }
    if (pinInput.length < 6) {
      const nextPin = pinInput + val;
      setPinInput(nextPin);
      if (nextPin.length === 4) {
        handleUnlock(nextPin);
      }
    }
  };

  const handleUnlock = async (pinToTest?: string) => {
    const pin = pinToTest || pinInput;
    if (!pin) {
      setErrorMessage('Ingrese su PIN de 4 dígitos');
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);

    const res = await unlockTerminal(pin);
    if (!res.success) {
      setErrorMessage(res.message || 'PIN incorrecto');
      setPinInput('');
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0E4D82]/90 backdrop-blur-md flex items-center justify-center p-4 select-none animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-[#5D8AA8]/40 p-6 md:p-8 max-w-md w-full text-center space-y-5">
        {/* Lock Isotype & Avatar */}
        <div className="flex flex-col items-center">
          <div className="relative mb-2">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
              alt={currentUser?.name || 'Usuario'}
              className="w-20 h-20 rounded-full object-cover border-4 border-[#0E4D82] shadow-lg"
              referrerPolicy="no-referrer"
            />
            <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-[#D9784D] text-white shadow-md">
              <Lock className="w-4 h-4" />
            </div>
          </div>

          <h3 className="font-['Outfit'] font-extrabold text-xl text-[#0E4D82]">
            {currentUser?.name || 'Terminal Bloqueada'}
          </h3>
          <p className="text-xs text-slate-500 font-semibold">
            {currentUser?.roleLabel || 'Ingrese PIN para continuar'}
          </p>
        </div>

        {/* PIN Indicators */}
        <div className="flex flex-col items-center justify-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3">
            {[0, 1, 2, 3].map(idx => (
              <div
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                  pinInput.length > idx
                    ? 'bg-[#D9784D] border-[#D9784D] scale-110'
                    : 'bg-white border-slate-300'
                }`}
              />
            ))}
          </div>
          {errorMessage && (
            <p className="text-[11px] text-red-600 font-bold mt-2">{errorMessage}</p>
          )}
        </div>

        {/* Tactile Keypad */}
        <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeypadPress(num.toString())}
              className="h-11 rounded-xl bg-slate-100 hover:bg-[#5D8AA8]/20 border border-slate-200 font-mono font-extrabold text-base text-[#0E4D82] transition-all active:scale-95 flex items-center justify-center shadow-xs"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleKeypadPress('clear')}
            className="h-11 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-bold text-red-600 uppercase transition-all active:scale-95 flex items-center justify-center"
          >
            C
          </button>
          <button
            type="button"
            onClick={() => handleKeypadPress('0')}
            className="h-11 rounded-xl bg-slate-100 hover:bg-[#5D8AA8]/20 border border-slate-200 font-mono font-extrabold text-base text-[#0E4D82] transition-all active:scale-95 flex items-center justify-center shadow-xs"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleKeypadPress('backspace')}
            className="h-11 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 transition-all active:scale-95 flex items-center justify-center"
          >
            <Delete className="w-4 h-4" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2">
          <button
            id="btn-lock-logout"
            type="button"
            onClick={() => logout()}
            className="flex-1 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            <span>Cerrar Sesión</span>
          </button>

          <button
            id="btn-lock-unlock"
            type="button"
            onClick={() => handleUnlock()}
            disabled={pinInput.length === 0 || isLoading}
            className="flex-1 py-2.5 rounded-xl bg-[#0E4D82] hover:bg-[#0E4D82]/90 text-white text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-40 flex items-center justify-center gap-1.5"
          >
            <Unlock className="w-4 h-4" />
            <span>{isLoading ? 'Verificando...' : 'Desbloquear'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
