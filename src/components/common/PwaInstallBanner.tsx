import React, { useState, useEffect } from 'react';
import {
  Download,
  Smartphone,
  Monitor,
  Wifi,
  WifiOff,
  CheckCircle2,
  X,
  Share,
  PlusSquare,
  Sparkles,
  Layers,
  HardDrive
} from 'lucide-react';
import {
  subscribeToInstallPrompt,
  promptPwaInstall,
  isPwaInstalled,
  isTauriEnvironment
} from '../../utils/pwa';
import { KineticFlowIsotype } from './KineticFlowIsotype';
import { sounds } from '../../utils/audio';

interface PwaInstallBannerProps {}

export const PwaInstallBanner: React.FC<PwaInstallBannerProps> = () => {
  const [canInstall, setCanInstall] = useState<boolean>(false);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showIosGuide, setShowIosGuide] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [installSuccess, setInstallSuccess] = useState<boolean>(false);

  const isIos =
    typeof window !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as any).MSStream;

  useEffect(() => {
    setIsInstalled(isPwaInstalled());

    const unsubscribe = subscribeToInstallPrompt((installable) => {
      setCanInstall(installable);
    });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    sounds.playBeep();
    if (isIos) {
      setShowIosGuide(true);
      return;
    }

    const result = await promptPwaInstall();
    if (result === 'accepted') {
      setInstallSuccess(true);
      sounds.playSuccess();
      setTimeout(() => {
        setIsDismissed(true);
      }, 3500);
    }
  };

  // If already installed as standalone or running inside Tauri, don't show the promotional banner unless offline
  if ((isInstalled || isTauriEnvironment() || isDismissed) && isOnline) {
    return null;
  }

  return (
    <>
      {/* Offline Contingency Alert Bar */}
      {!isOnline && (
        <aside
          aria-label="Notificación de contingencia sin conexión"
          className="bg-gradient-to-r from-amber-600 to-amber-700 text-white px-4 py-2 text-xs flex items-center justify-between shadow-md relative z-40 animate-in slide-in-from-top"
        >
          <div className="flex items-center gap-2.5 max-w-5xl mx-auto w-full">
            <WifiOff className="w-4 h-4 text-amber-200 animate-pulse shrink-0" />
            <span className="font-bold">Modo Contingencia Offline Activo:</span>
            <span className="opacity-90 hidden sm:inline">
              AURORA OS está operando con Service Worker local y base de datos en memoria. Las comandas y tickets se sincronizarán al reconectar.
            </span>
            <span className="opacity-90 sm:hidden">
              Operando offline. Sincronización automática activa.
            </span>
          </div>
        </aside>
      )}

      {/* Floating PWA Install Card for Mobile & Desktop */}
      {!isInstalled && !isDismissed && (
        <aside
          aria-label="Instalación de AURORA OS en este dispositivo"
          className="fixed bottom-16 md:bottom-6 right-3 sm:right-6 max-w-sm w-[calc(100%-1.5rem)] sm:w-96 bg-[#0E4D82] text-white p-4 sm:p-5 rounded-2xl shadow-2xl border-2 border-[#5D8AA8]/50 z-50 animate-in slide-in-from-bottom-5 duration-300"
        >
          <button
            onClick={() => setIsDismissed(true)}
            className="absolute top-3 right-3 text-[#EBE6D8]/60 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            title="Cerrar notificación"
            aria-label="Cerrar notificación de instalación"
          >
            <X className="w-4 h-4" />
          </button>

          {installSuccess ? (
            <div className="flex items-center gap-3 py-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-400/40">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-emerald-300">¡Instalación Iniciada!</h4>
                <p className="text-xs text-[#EBE6D8]/80">
                  AURORA OS ya está disponible en tu pantalla de inicio como app nativa.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#5D8AA8]/30 flex items-center justify-center shrink-0 border border-[#5D8AA8]/50 shadow-inner">
                  <KineticFlowIsotype size={26} glow={false} />
                </div>
                <div className="flex-1 pr-4">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider text-[#D9784D]">
                    <Sparkles className="w-3 h-3" />
                    <span>App Nativa & Offline</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-[#EBE6D8]">
                    Instalar AURORA OS
                  </h4>
                  <p className="text-xs text-[#EBE6D8]/80 leading-snug mt-0.5">
                    Acceso instantáneo sin barra de navegador, soporte de red local y modo offline para comandas y POS.
                  </p>
                </div>
              </div>

              {/* Install Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  id="btn-pwa-install-action"
                  onClick={handleInstallClick}
                  className="w-full py-2.5 px-3 bg-[#D9784D] hover:bg-[#c6683e] active:scale-98 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Instalar en este Dispositivo</span>
                </button>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* iOS Safari Installation Instruction Modal */}
      {showIosGuide && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-[#0E4D82] text-white max-w-md w-full rounded-3xl p-6 border-2 border-[#5D8AA8] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#5D8AA8]/30">
                  <Smartphone className="w-5 h-5 text-[#D9784D]" />
                </div>
                <h3 className="font-extrabold text-base text-[#EBE6D8]">
                  Instalar en iPhone / iPad (iOS)
                </h3>
              </div>
              <button
                onClick={() => setShowIosGuide(false)}
                className="text-[#EBE6D8]/60 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#EBE6D8]/90">
              Para instalar AURORA OS en tu dispositivo Apple sin depender del App Store:
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-black/20 border border-[#5D8AA8]/30">
                <div className="p-2 rounded-lg bg-[#5D8AA8]/40 font-bold text-white">1</div>
                <div>
                  Presiona el botón <strong className="text-[#D9784D]">Compartir</strong> (
                  <Share className="w-3.5 h-3.5 inline mx-1 text-white" />) en la barra inferior de Safari.
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-black/20 border border-[#5D8AA8]/30">
                <div className="p-2 rounded-lg bg-[#5D8AA8]/40 font-bold text-white">2</div>
                <div>
                  Baja y selecciona <strong className="text-[#D9784D]">"Añadir a la pantalla de inicio"</strong> (
                  <PlusSquare className="w-3.5 h-3.5 inline mx-1 text-white" />).
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-black/20 border border-[#5D8AA8]/30">
                <div className="p-2 rounded-lg bg-[#5D8AA8]/40 font-bold text-white">3</div>
                <div>
                  Presiona <strong className="text-[#D9784D]">"Añadir"</strong> arriba a la derecha. ¡Listo!
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2.5 bg-[#D9784D] hover:bg-[#c6683e] text-white font-bold text-xs rounded-xl shadow-md transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
