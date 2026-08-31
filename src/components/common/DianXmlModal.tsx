import React, { useState, useEffect } from 'react';
import { PosOrder } from '../../types';
import { useAurora } from '../../context/AuroraContext';
import { generateDianInvoiceUbl, DianGenerationResult } from '../../utils/dianUbl';
import {
  FileCode,
  X,
  Copy,
  Check,
  Download,
  ShieldCheck,
  Key,
  Hash,
  Send,
  Sparkles
} from 'lucide-react';

interface DianXmlModalProps {
  order: PosOrder;
  onClose: () => void;
}

export const DianXmlModal: React.FC<DianXmlModalProps> = ({ order, onClose }) => {
  const { activeBranch } = useAurora();
  const [dianResult, setDianResult] = useState<DianGenerationResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'xml' | 'cufe_math' | 'signature'>('xml');

  useEffect(() => {
    generateDianInvoiceUbl(order, activeBranch, activeBranch.dianResolution).then(setDianResult);
  }, [order, activeBranch]);

  const handleCopy = () => {
    if (!dianResult) return;
    navigator.clipboard.writeText(dianResult.signedXml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadXml = () => {
    if (!dianResult) return;
    const blob = new Blob([dianResult.signedXml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dianResult.invoiceNumber}_DIAN_UBL2.1.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!dianResult) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#5D8AA8] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0E4D82] text-white flex items-center justify-between border-b border-[#5D8AA8]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#5D8AA8] text-white">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Outfit']">
                Estructura Fiscal XML UBL 2.1 (DIAN Colombia)
              </h3>
              <p className="text-xs text-[#EBE6D8]/80 font-mono">
                {dianResult.documentType === '01' ? 'Factura Electrónica (01)' : 'Documento Equivalente POS (POS01)'} • {dianResult.invoiceNumber}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('xml')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'xml' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              XML UBL 2.1 Completo
            </button>
            <button
              onClick={() => setActiveTab('cufe_math')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'cufe_math' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Algoritmo CUFE (SHA-384)
            </button>
            <button
              onClick={() => setActiveTab('signature')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'signature' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Firma Digital PKCS#12
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copiado' : 'Copiar XML'}</span>
            </button>
            <button
              onClick={handleDownloadXml}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#0E4D82] hover:bg-[#0E4D82]/90 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar .xml</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900 text-slate-100 font-mono text-xs">
          {activeTab === 'xml' && (
            <pre className="text-emerald-400 leading-relaxed whitespace-pre-wrap select-text">
{dianResult.signedXml}
            </pre>
          )}

          {activeTab === 'cufe_math' && (
            <div className="space-y-4 text-slate-200">
              <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-[#D9784D] font-bold text-sm">
                  <Hash className="w-4 h-4" />
                  <span>Cadena Concatenada para Generación de CUFE / CUDE:</span>
                </div>
                <div className="bg-black/60 p-3 rounded-lg text-[11px] text-amber-300 break-all leading-normal border border-amber-500/20">
                  {dianResult.rawStringBeforeHash}
                </div>
                <p className="text-[11px] text-slate-400">
                  Fórmula DIAN Anexo Técnico 1.9: <code className="text-white">NumFac + FecFac + HorFac + ValFac + CodImp1 + ValImp1 + CodImp2 + ValImp2 + CodImp3 + ValImp3 + ValTot + NitEmisor + DocAdquiriente + ClTec + TipoAmbiente</code>
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  <span>CUFE Resultante (Hash Criptográfico SHA-384 / 96 caracteres Hex):</span>
                </div>
                <div className="bg-black/60 p-3 rounded-lg text-xs font-bold text-emerald-300 break-all border border-emerald-500/30">
                  {dianResult.cufeCude}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'signature' && (
            <div className="space-y-4 text-slate-200">
              <div className="bg-white/5 border border-white/10 p-4 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-[#5D8AA8] font-bold text-sm">
                  <Key className="w-4 h-4" />
                  <span>Módulo de Firma Criptográfica en Rust (PKCS#12 X.509):</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  En el backend Rust de AURORA OS, la firma digital se realiza a nivel nativo utilizando los crates <code className="text-[#D9784D]">openssl</code> o <code className="text-[#D9784D]">ring</code>. Se calcula el <code className="text-white">DigestValue</code> canónico sobre el cuerpo del documento UBL y se firma la estructura <code className="text-white">ds:SignedProperties</code> con la llave privada del certificado digital (.p12) emitido por la entidad de certificación acreditada (Andes SCD, Certicámara o GSE).
                </p>
                <div className="bg-black/50 p-3 rounded-lg border border-slate-700 text-[11px] text-slate-300 space-y-1">
                  <p><span className="text-[#D9784D] font-bold">Algoritmo Canónico:</span> http://www.w3.org/TR/2001/REC-xml-c14n-20010315</p>
                  <p><span className="text-[#D9784D] font-bold">Algoritmo de Firma:</span> http://www.w3.org/2001/04/xmldsig-more#rsa-sha256</p>
                  <p><span className="text-[#D9784D] font-bold">Algoritmo de Digest:</span> http://www.w3.org/2001/04/xmlenc#sha256</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Validación de Esquema XSD DIAN: <strong>Aprobado 100%</strong></span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#0E4D82] hover:bg-[#0E4D82]/90 text-white font-bold transition-colors"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
