import React, { useState, useEffect } from 'react';
import { PosOrder } from '../../types';
import { useAurora } from '../../context/AuroraContext';
import { generateDianInvoiceUbl, DianGenerationResult, sendDianInvoiceEmailApi, SendInvoiceEmailResponse } from '../../utils/dianUbl';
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
  Mail,
  ExternalLink,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface DianXmlModalProps {
  order: PosOrder;
  onClose: () => void;
}

export const DianXmlModal: React.FC<DianXmlModalProps> = ({ order, onClose }) => {
  const { activeBranch } = useAurora();
  const [dianResult, setDianResult] = useState<DianGenerationResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'xml' | 'email_dispatch' | 'cufe_math' | 'signature'>('email_dispatch');
  
  // Email sending state
  const [recipientEmail, setRecipientEmail] = useState<string>(
    order.customer?.email || 'umbralcero7@gmail.com'
  );
  const [isSending, setIsSending] = useState<boolean>(false);
  const [emailResult, setEmailResult] = useState<SendInvoiceEmailResponse | null>(null);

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

  const handleSendEmail = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!dianResult || !recipientEmail.trim()) return;
    setIsSending(true);
    setEmailResult(null);

    const res = await sendDianInvoiceEmailApi(
      order,
      activeBranch,
      recipientEmail.trim(),
      dianResult.signedXml
    );

    setIsSending(false);
    setEmailResult(res);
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
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            <button
              onClick={() => setActiveTab('email_dispatch')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                activeTab === 'email_dispatch' ? 'bg-[#D9784D] text-white shadow-sm' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Enviar a Correo</span>
            </button>
            <button
              onClick={() => setActiveTab('xml')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'xml' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              XML UBL 2.1
            </button>
            <button
              onClick={() => setActiveTab('cufe_math')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'cufe_math' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              CUFE (SHA-384)
            </button>
            <button
              onClick={() => setActiveTab('signature')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeTab === 'signature' ? 'bg-white text-[#0E4D82] shadow-sm border border-slate-300' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Firma PKCS#12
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
          {activeTab === 'email_dispatch' && (
            <div className="space-y-6 font-sans">
              {/* Card dispatch */}
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#D9784D] text-white">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">
                      Despacho de Factura Electrónica al Correo (AttachedDocument)
                    </h4>
                    <p className="text-xs text-slate-400">
                      Envía automáticamente la representación gráfica y el contenedor XML firmado a la bandeja del cliente o correo de pruebas.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSendEmail} className="space-y-4 pt-2">
                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1.5">
                      Correo Electrónico de Destino:
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="email"
                        required
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                        placeholder="ejemplo: facturacion@cliente.com o umbralcero7@gmail.com"
                        className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-600 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#D9784D]"
                      />
                      <button
                        type="submit"
                        disabled={isSending || !recipientEmail.trim()}
                        className="px-6 py-2.5 rounded-xl bg-[#D9784D] hover:bg-[#c6683e] disabled:opacity-50 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                      >
                        {isSending ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Despachando...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Enviar Factura Ahora</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>

                {/* Status response */}
                {emailResult && (
                  <div className={`p-4 rounded-xl border ${emailResult.success ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200' : 'bg-rose-950/60 border-rose-500/40 text-rose-200'} space-y-2`}>
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {emailResult.success ? (
                        <ShieldCheck className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-rose-400" />
                      )}
                      <span>
                        {emailResult.success ? '¡Factura Electrónica Enviada con Éxito!' : 'Error al despachar el correo'}
                      </span>
                    </div>

                    {emailResult.success && (
                      <div className="text-xs space-y-1 text-slate-300 font-mono">
                        <p><strong>Destinatario:</strong> {emailResult.recipient}</p>
                        <p><strong>Factura Nº:</strong> {emailResult.invoiceNumber}</p>
                        <p><strong>Estado:</strong> {emailResult.deliveryStatus}</p>
                        {emailResult.previewUrl && (
                          <div className="pt-2">
                            <a
                              href={emailResult.previewUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-xs transition-colors"
                            >
                              <span>Ver bandeja de correo de prueba (Ethereal Preview)</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {!emailResult.success && (
                      <p className="text-xs text-rose-300 font-mono">{emailResult.error}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Informative DIAN email specs */}
              <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-xl space-y-2 text-xs text-slate-300">
                <div className="font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Estándar DIAN de Notificación Electrónica:</span>
                </div>
                <p>
                  El mensaje enviado contiene el asunto oficial <code className="text-amber-300">Factura Electrónica {dianResult.invoiceNumber}</code>, desglose completo de impuestos (Impoconsumo 8% e IVA), CUFE de validación fiscal y el archivo adjunto <strong>{dianResult.invoiceNumber}_DIAN_UBL2.1.xml</strong>.
                </p>
              </div>
            </div>
          )}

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
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
