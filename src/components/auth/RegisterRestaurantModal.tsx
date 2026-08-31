import React, { useState, useMemo } from 'react';
import { useAurora } from '../../context/AuroraContext';
import {
  AVAILABLE_MODULES,
  PRESET_PLANS,
  calculateMonthlyFee,
  generateClientLicenseSerial,
  USD_TO_COP_EXCHANGE_RATE
} from '../../data/modulesPricing';
import { RUST_AXUM_MAIN_RS, RUST_AXUM_CARGO_TOML } from '../../data/rustAxumCode';
import { ModuleType, LicenseSerialCertificate } from '../../types';
import {
  Building2,
  Mail,
  Lock,
  Phone,
  MapPin,
  FileText,
  UserCheck,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  KeyRound,
  Copy,
  Check,
  ArrowRight,
  ArrowLeft,
  X,
  Code2,
  DollarSign,
  Layers,
  Cpu,
  Store,
  Smartphone,
  ChefHat,
  Bike,
  Receipt,
  Package,
  Users,
  Navigation,
  ExternalLink,
  Download,
  AlertCircle
} from 'lucide-react';
import { sounds } from '../../utils/audio';
import confetti from 'canvas-confetti';

interface RegisterRestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessLogin?: () => void;
}

export const RegisterRestaurantModal: React.FC<RegisterRestaurantModalProps> = ({
  isOpen,
  onClose,
  onSuccessLogin
}) => {
  const { registerRestaurantTenant } = useAurora();

  // Wizard Steps: 1: Info, 2: Modules & Quoter, 3: Serial & Certificate
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Step 1: Restaurant Basic Info
  const [companyName, setCompanyName] = useState<string>('Restaurante Gourmet La Fogata');
  const [nit, setNit] = useState<string>('901.884.230-5');
  const [adminName, setAdminName] = useState<string>('Carlos Mendoza');
  const [adminEmail, setAdminEmail] = useState<string>('admin@lafogata.co');
  const [password, setPassword] = useState<string>('1234');
  const [city, setCity] = useState<string>('Medellín, Antioquia');
  const [phone, setPhone] = useState<string>('+57 314 892 4410');

  // Step 2: Selected Modules
  const [selectedModules, setSelectedModules] = useState<ModuleType[]>([
    'pos',
    'waiter_orders',
    'kds',
    'reports_z',
    'inventory',
    'expenses'
  ]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('full_gastro');

  // Step 3: Generated License Certificate
  const [generatedLicense, setGeneratedLicense] = useState<LicenseSerialCertificate | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [copiedSerial, setCopiedSerial] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [showRustCodeModal, setShowRustCodeModal] = useState<boolean>(false);
  const [rustTab, setRustTab] = useState<'main' | 'cargo'>('main');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Live Price Calculation
  const pricing = useMemo(() => {
    return calculateMonthlyFee(selectedModules);
  }, [selectedModules]);

  if (!isOpen) return null;

  const toggleModule = (modId: ModuleType) => {
    sounds.playBeep(600, 0.04);
    setSelectedPlanId('custom');
    setSelectedModules(prev => {
      if (prev.includes(modId)) {
        if (prev.length <= 1) return prev; // At least 1 module required
        return prev.filter(m => m !== modId);
      } else {
        return [...prev, modId];
      }
    });
  };

  const applyPresetPlan = (planId: string) => {
    sounds.playCashRegister();
    const plan = PRESET_PLANS.find(p => p.id === planId);
    if (plan) {
      setSelectedPlanId(plan.id);
      setSelectedModules(plan.modules);
    }
  };

  const handleNextStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !adminEmail.trim() || !password.trim()) {
      setErrorMessage('Por favor completa los campos obligatorios (*).');
      return;
    }
    setErrorMessage(null);
    sounds.playBeep(880, 0.05);
    setCurrentStep(2);
  };

  const handleCompleteRegistration = async () => {
    if (selectedModules.length === 0) {
      setErrorMessage('Debes seleccionar al menos un módulo para tu restaurante.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await registerRestaurantTenant({
        companyName,
        nit,
        adminName,
        adminEmail,
        password,
        city,
        phone,
        selectedModules,
        monthlyFeeUsd: pricing.finalUsd
      });

      if (result.success && result.license) {
        setGeneratedLicense(result.license);
        setCurrentStep(3);
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch (e) {
          // ignore
        }
      } else {
        // Fallback generation
        const localLic = generateClientLicenseSerial(
          companyName,
          adminEmail,
          selectedModules,
          pricing.finalUsd
        );
        setGeneratedLicense(localLic);
        setCurrentStep(3);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error durante el registro');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopySerial = () => {
    if (!generatedLicense) return;
    navigator.clipboard.writeText(generatedLicense.serial);
    setCopiedSerial(true);
    sounds.playBeep(900, 0.04);
    setTimeout(() => setCopiedSerial(false), 2000);
  };

  const handleCopyRustCode = () => {
    const textToCopy = rustTab === 'main' ? RUST_AXUM_MAIN_RS : RUST_AXUM_CARGO_TOML;
    navigator.clipboard.writeText(textToCopy);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const getModuleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Store': return <Store className="w-5 h-5" />;
      case 'Smartphone': return <Smartphone className="w-5 h-5" />;
      case 'ChefHat': return <ChefHat className="w-5 h-5" />;
      case 'Bike': return <Bike className="w-5 h-5" />;
      case 'Receipt': return <Receipt className="w-5 h-5" />;
      case 'Package': return <Package className="w-5 h-5" />;
      case 'DollarSign': return <DollarSign className="w-5 h-5" />;
      case 'Users': return <Users className="w-5 h-5" />;
      case 'Navigation': return <Navigation className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-amber-500" />;
      default: return <Layers className="w-5 h-5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header Bar */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-400 font-bold">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Onboarding & Cotización Multi-Tenant
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  v4.2 PRO
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Alta de nuevo restaurante, selección modular y emisión de serial criptográfico
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRustCodeModal(true)}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-colors"
              title="Ver endpoint y algoritmo en Rust (Axum)"
            >
              <Code2 className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline">Código Rust Axum</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Progress Stepper */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                currentStep >= 1 ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              1
            </span>
            <span className={`font-semibold ${currentStep === 1 ? 'text-slate-900' : 'text-slate-500'}`}>
              1. Datos del Restaurante
            </span>
          </div>

          <div className="h-[2px] w-12 bg-slate-200" />

          <div className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                currentStep >= 2 ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              2
            </span>
            <span className={`font-semibold ${currentStep === 2 ? 'text-slate-900' : 'text-slate-500'}`}>
              2. Selector Modular & Tarifa
            </span>
          </div>

          <div className="h-[2px] w-12 bg-slate-200" />

          <div className="flex items-center gap-2">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                currentStep === 3 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              3
            </span>
            <span className={`font-semibold ${currentStep === 3 ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
              3. Serial de Licencia
            </span>
          </div>
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* STEP 1: Restaurant Basic Info */}
        {currentStep === 1 && (
          <form onSubmit={handleNextStep1} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nombre / Razón Social del Restaurante *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={e => setCompanyName(e.target.value)}
                    placeholder="Ej. Asados La Pampa Gourmet"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  NIT / RUT Tributario
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={nit}
                    onChange={e => setNit(e.target.value)}
                    placeholder="901.884.230-5"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nombre del Administrador / Propietario
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={adminName}
                    onChange={e => setAdminName(e.target.value)}
                    placeholder="Carlos Mendoza"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Correo Electrónico del Administrador *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={e => setAdminEmail(e.target.value)}
                    placeholder="admin@lafogata.co"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contraseña de Acceso Maestra *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ciudad / Sede Principal
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="Medellín, Antioquia"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/70 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950">
                <span className="font-bold">Arquitectura Multi-Tenant Aislada:</span> Al registrar este restaurante, el motor en Rust aprovisionará automáticamente un esquema dedicado en PostgreSQL, asignará las resoluciones DIAN por defecto y certificará la suscripción con serial criptográfico.
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2"
              >
                <span>Continuar a Selección de Módulos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Modular Selector & Real-Time Quoter */}
        {currentStep === 2 && (
          <div className="p-6 space-y-6">
            {/* Preset Plan Pills */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Paquetes Recomendados (1-Click)
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  {selectedModules.length} módulos seleccionados
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {PRESET_PLANS.map(plan => {
                  const isSelected = selectedPlanId === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => applyPresetPlan(plan.id)}
                      className={`p-3 text-left rounded-2xl border transition-all ${
                        isSelected
                          ? 'border-amber-500 bg-amber-50/50 shadow-sm ring-2 ring-amber-400/30'
                          : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-xs text-slate-900">{plan.name}</span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                          {plan.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                        {plan.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Module Grid */}
            <div>
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                Selector Dinámico de Módulos & Licenciamiento
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                {AVAILABLE_MODULES.map(mod => {
                  const isChecked = selectedModules.includes(mod.id);
                  return (
                    <div
                      key={mod.id}
                      onClick={() => toggleModule(mod.id)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                        isChecked
                          ? 'border-amber-500/80 bg-amber-50/40 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      {/* Checkbox / Switch Indicator */}
                      <div
                        className={`w-5 h-5 mt-0.5 rounded-lg flex items-center justify-center border transition-all flex-shrink-0 ${
                          isChecked
                            ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-xs'
                            : 'border-slate-300 bg-slate-50'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-700">{getModuleIcon(mod.icon)}</span>
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {mod.name}
                            </span>
                          </div>
                          <span className="text-xs font-mono font-extrabold text-amber-700 flex-shrink-0">
                            ${mod.monthlyPriceUsd} <span className="text-[10px] font-normal text-slate-500">USD</span>
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-snug">
                          {mod.shortDesc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Real-Time Monthly Fee Summary Card */}
            <div className="p-4 bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                    Tarifa Mensual Calculada:
                  </span>
                  {pricing.discountPercentage > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      -{pricing.discountPercentage}% Descuento Paquete
                    </span>
                  )}
                </div>
                <div className="flex items-baseline justify-center sm:justify-start gap-2">
                  <span className="text-3xl font-black text-amber-400 tracking-tight font-mono">
                    ${pricing.finalUsd} <span className="text-sm font-semibold text-slate-300">USD/mes</span>
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    (~${pricing.finalCop.toLocaleString('es-CO')} COP)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Facturación mensual recurrente. Incluye actualizaciones, soporte cloud y copias de seguridad.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Atrás</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleCompleteRegistration}
                  className="px-6 py-3 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-xs font-black rounded-xl shadow-lg hover:shadow-amber-400/20 transition-all flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Firmando Licencia Criptográfica...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 fill-slate-950" />
                      <span>Generar Serial & Registrar Restaurante</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: License Serial & Certificate Display */}
        {currentStep === 3 && generatedLicense && (
          <div className="p-6 space-y-5">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                ¡Restaurante Provisionado & Licencia Certificada!
              </h3>
              <p className="text-xs text-slate-500 max-w-lg mx-auto">
                El motor criptográfico en Rust ha emitido el serial único de activación para{' '}
                <span className="font-bold text-slate-800">{companyName}</span>.
              </p>
            </div>

            {/* Cryptographic Serial Badge Box */}
            <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-inner">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="font-mono flex items-center gap-1.5 text-amber-400 font-bold">
                  <KeyRound className="w-4 h-4" />
                  SERIAL ÚNICO DE LICENCIA AURORA
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  HMAC-SHA256 FIRMADO
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-3">
                <span className="font-mono text-sm sm:text-base font-black text-amber-300 tracking-wider select-all break-all">
                  {generatedLicense.serial}
                </span>
                <button
                  type="button"
                  onClick={handleCopySerial}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-all flex items-center gap-1.5 flex-shrink-0"
                >
                  {copiedSerial ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Tenant ID:</span>
                  <span className="font-mono text-slate-300 font-bold">{generatedLicense.tenantId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Módulos Activos:</span>
                  <span className="text-slate-300 font-bold">{generatedLicense.moduleCount} Módulos</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Tarifa Fijada:</span>
                  <span className="font-mono text-emerald-400 font-bold">${generatedLicense.monthlyFeeUsd} USD/mes</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Estado:</span>
                  <span className="text-emerald-400 font-bold uppercase tracking-wider">Activo (Válido)</span>
                </div>
              </div>
            </div>

            {/* Active Modules Breakdown */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2">
                Módulos Certificados en esta Licencia:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {generatedLicense.activeModules.map(modId => {
                  const mod = AVAILABLE_MODULES.find(m => m.id === modId);
                  return (
                    <span
                      key={modId}
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs font-medium flex items-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{mod?.name || modId}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRustCodeModal(true)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5"
              >
                <Code2 className="w-4 h-4 text-orange-500" />
                <span>Ver implementación en Rust Axum (Código Fuente)</span>
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Store className="w-4 h-4 text-amber-400" />
                  <span>Ingresar a Mi Restaurante Ahora</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* RUST AXUM CODE MODAL */}
      {showRustCodeModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold font-mono">
                  🦀
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    Rust (Axum + Tokio + Sqlx) Microservice Architecture
                  </h3>
                  <p className="text-xs text-slate-400">
                    Endpoints de Autenticación, Firma HMAC-SHA256 y Serialización
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-lg bg-slate-800 p-0.5 text-xs">
                  <button
                    onClick={() => setRustTab('main')}
                    className={`px-3 py-1 rounded-md font-mono transition-colors ${
                      rustTab === 'main' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    src/main.rs
                  </button>
                  <button
                    onClick={() => setRustTab('cargo')}
                    className={`px-3 py-1 rounded-md font-mono transition-colors ${
                      rustTab === 'cargo' ? 'bg-orange-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Cargo.toml
                  </button>
                </div>
                <button
                  onClick={handleCopyRustCode}
                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  onClick={() => setShowRustCodeModal(false)}
                  className="p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 flex-1 overflow-auto bg-slate-950">
              <pre className="text-xs font-mono text-slate-300 leading-relaxed select-all">
                {rustTab === 'main' ? RUST_AXUM_MAIN_RS : RUST_AXUM_CARGO_TOML}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
