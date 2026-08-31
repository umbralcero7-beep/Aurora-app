/**
 * AURORA OS - PWA, Offline Contingency & Multiplatform Bridge
 */

export interface PwaInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredPrompt: PwaInstallPromptEvent | null = null;
const installListeners: Array<(canInstall: boolean) => void> = [];

if (typeof window !== 'undefined') {
  // Capture beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as PwaInstallPromptEvent;
    installListeners.forEach(listener => listener(true));
    console.log('[AURORA PWA] Evento beforeinstallprompt capturado con éxito');
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installListeners.forEach(listener => listener(false));
    console.log('[AURORA PWA] AURORA OS instalada exitosamente en el sistema');
  });
}

export function subscribeToInstallPrompt(callback: (canInstall: boolean) => void): () => void {
  installListeners.push(callback);
  callback(!!deferredPrompt);
  return () => {
    const idx = installListeners.indexOf(callback);
    if (idx !== -1) installListeners.splice(idx, 1);
  };
}

export async function promptPwaInstall(): Promise<'accepted' | 'dismissed' | 'unsupported'> {
  if (!deferredPrompt) {
    return 'unsupported';
  }
  try {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      deferredPrompt = null;
      installListeners.forEach(listener => listener(false));
    }
    return choice.outcome;
  } catch (err) {
    console.error('[AURORA PWA] Error al disparar prompt de instalación:', err);
    return 'dismissed';
  }
}

export function isPwaInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://')
  );
}

export function isTauriEnvironment(): boolean {
  if (typeof window === 'undefined') return false;
  return !!(window as any).__TAURI__ || !!(window as any).__TAURI_IPC__;
}

export function registerServiceWorker() {
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('[AURORA PWA] ServiceWorker registrado con scope:', registration.scope);
        })
        .catch((err) => {
          console.warn('[AURORA PWA] Error al registrar ServiceWorker:', err);
        });
    });
  } else if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    // In dev mode, register anyway so caching and offline testing work
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('[AURORA PWA Dev] ServiceWorker activo:', reg.scope);
      })
      .catch((e) => console.log('[AURORA PWA Dev] SW info:', e));
  }
}
