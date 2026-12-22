import { useState, useEffect } from 'react';
import { IInvoice, IEmailSettings } from './types';
import { initialInvoiceData, defaultEmailSettings } from './constants';
import { createInvoicePDF, generateInvoiceNumber } from './pdfGenerator';
import { InvoiceSheet } from './components/InvoiceSheet';
import { TemposServicoTable } from './components/TemposServicoTable';
import { DialogCliente } from './components/DialogCliente';
import { DialogEquipamento } from './components/DialogEquipamento';
import { DialogSolicitacaoAssistencia } from './components/DialogSolicitacaoAssistencia';
import { DialogServicosEfetuados } from './components/DialogServicosEfetuados';
import { DialogMateriais } from './components/DialogMateriais';
import { DialogValidacoes } from './components/DialogValidacoes';
import { DialogEmailSettings } from './components/DialogEmailSettings';
import {
  Trash2,
  Save,
  FolderOpen,
  Download,
  Send,
  Settings,
  Eye,
  CheckCircle,
  AlertCircle,
  X
} from 'lucide-react';

export function App() {
  const [invoice, setInvoice] = useState<IInvoice>(() => {
    const saved = localStorage.getItem('pateknika_current_invoice');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Failed to parse current invoice', e);
      }
    }
    return initialInvoiceData;
  });

  const [emailSettings, setEmailSettings] = useState<IEmailSettings>(() => {
    const saved = localStorage.getItem('pateknika_email_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...defaultEmailSettings,
          ...parsed,
          // Always ensure the default URL is used if empty or undefined
          googleScriptUrl: parsed.googleScriptUrl || defaultEmailSettings.googleScriptUrl,
        };
      } catch (e) {
        console.warn('Failed to parse email settings', e);
      }
    }
    return defaultEmailSettings;
  });

  // Modal Dialogs state
  const [openModal, setOpenModal] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null);

  // Auto-save current invoice draft
  useEffect(() => {
    localStorage.setItem('pateknika_current_invoice', JSON.stringify(invoice));
  }, [invoice]);

  const showAlert = (text: string, type: 'success' | 'error' = 'success') => {
    setAlertMsg({ text, type });
    setTimeout(() => {
      setAlertMsg(null);
    }, 4000);
  };

  // Actions
  const handleReset = () => {
    if (window.confirm('Tem a certeza que deseja limpar todo o relatório?')) {
      setInvoice(initialInvoiceData);
      localStorage.removeItem('pateknika_current_invoice');
      showAlert('Relatório limpo com sucesso!');
    }
  };

  const handleGuardarRascunho = () => {
    localStorage.setItem('rascunho', JSON.stringify(invoice));
    showAlert('Rascunho guardado com sucesso!');
  };

  const handleCarregarRascunho = () => {
    const saved = localStorage.getItem('rascunho');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setInvoice(parsed);
        showAlert('Rascunho carregado com sucesso!');
      } catch (e) {
        showAlert('Erro ao ler rascunho.', 'error');
      }
    } else {
      showAlert('Nenhum rascunho encontrado.', 'error');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const invNum = generateInvoiceNumber();
      const doc = await createInvoicePDF(invoice, invNum);
      const fileName = `relatorio_Nr_${invNum}.pdf`;
      doc.save(fileName);
      showAlert(`PDF descarregado: ${fileName}`);
    } catch (e: any) {
      console.error(e);
      showAlert('Erro ao gerar PDF: ' + e.message, 'error');
    }
  };

  const handlePreviewPDF = async () => {
    try {
      const invNum = generateInvoiceNumber();
      const doc = await createInvoicePDF(invoice, invNum);
      const blob = doc.output('blob');
      const url = URL.createObjectURL(blob);

      // Mobile detection checking userAgent, maxTouchPoints, and viewport width
      // (Handles mobile devices even when "Desktop site" / "Request desktop website" is toggled!)
      const isTouchOrMobile =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints && navigator.maxTouchPoints > 1) ||
        window.innerWidth < 1024;

      if (isTouchOrMobile) {
        window.open(url, '_blank');
        return;
      }

      setPreviewPdfUrl(url);
    } catch (e: any) {
      console.error(e);
      showAlert('Erro ao gerar pré-visualização do PDF', 'error');
    }
  };

  const handleSendEmail = async () => {
    if (!invoice.cliente.email) {
      showAlert('Por favor, indique o e-mail do cliente na secção Cliente antes de enviar!', 'error');
      setOpenModal('cliente');
      return;
    }

    setIsSending(true);
    try {
      const invNum = generateInvoiceNumber();
      const doc = await createInvoicePDF(invoice, invNum);
      const fileName = `relatorio_Nr_${invNum}.pdf`;
      const pdfBlob = doc.output('blob');
      const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });

      // 1. Send via Google Apps Script (100% Free, directly through Paulo Teixeira's Gmail!)
      if (emailSettings.googleScriptUrl && emailSettings.googleScriptUrl.trim() !== '') {
        const base64Data = doc.output('datauristring').split(',')[1];

        const payload = {
          to: invoice.cliente.email,
          clientName: invoice.cliente.nome || 'Estimado(a) Cliente',
          reportNumber: invNum,
          cc: emailSettings.defaultEmail || 'pauloteixeira.servicos99@gmail.com',
          fileName: fileName,
          pdfBase64: base64Data,
        };

        // Note: Google Apps Script Web Apps require mode: 'no-cors' or following redirects
        await fetch(emailSettings.googleScriptUrl.trim(), {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8',
          },
          body: JSON.stringify(payload),
          mode: 'no-cors',
        });

        showAlert(`Relatório enviado com sucesso via Gmail para ${invoice.cliente.email}!`);
        return;
      }

      // 2. Web Share API (Works natively on Mobile phones, Tablets, and Safari/macOS - attaches actual PDF file directly!)
      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        try {
          await navigator.share({
            files: [pdfFile],
            title: `Paulo Teixeira Serviços - Relatório ${invNum}`,
            text: `Saudações. Em anexo encontra-se o relatório de assistência técnica N.º ${invNum}.\nPara: ${invoice.cliente.email}`,
          });
          showAlert('Partilhado com sucesso!');
          return;
        } catch (shareErr: any) {
          // User aborted dialog or sharing failed, fall through to download + mailto
          if (shareErr.name === 'AbortError') {
            return;
          }
        }
      }

      // 3. Fallback for Desktop Browsers: Download the PDF immediately and open mailto
      doc.save(fileName);

      const subject = encodeURIComponent(`Paulo Teixeira Serviços - Relatório de Assistência N.º ${invNum}`);
      const body = encodeURIComponent(
        `Saudações.\n\nEm anexo encontra-se o seu relatório de assistência técnica (ficheiro ${fileName} descarregado).\n\nPaulo Teixeira Serviços / PATEKNIKA`
      );
      const to = encodeURIComponent(invoice.cliente.email);
      const cc = emailSettings.defaultEmail ? `&cc=${encodeURIComponent(emailSettings.defaultEmail)}` : '';

      window.location.href = `mailto:${to}?subject=${subject}&body=${body}${cc}`;

      showAlert('O PDF foi descarregado e o seu e-mail foi aberto com destinatário e assunto prontos a enviar!');
    } catch (err: any) {
      console.error('Send error:', err);
      showAlert(`Erro: ${err?.message || 'Falha no envio'}`, 'error');
    } finally {
      setIsSending(false);
    }
  };

  const handleEditSection = (section: string) => {
    if (section.startsWith('obs:')) {
      setInvoice({ ...invoice, observacoes: section.substring(4) });
      return;
    }
    setOpenModal(section);
  };

  return (
    <div className="min-h-screen bg-[#7683A3] relative flex flex-col justify-between">
      {/* Original Background Header Image Banner */}
      <div
        className="fixed top-0 left-0 right-0 h-[380px] z-0 pointer-events-none"
        style={{
          backgroundImage: 'url(./background_header.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Subtle overlay */}
        <div className="absolute inset-0 bg-blue-900/10"></div>
      </div>

      {/* Top Application Bar Header */}
      <header className="relative z-10 w-full pt-8 pb-4">
        <div className="container mx-auto px-4 max-w-6xl flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">
              Relatório de Assistência
            </h1>
            <p className="text-blue-100 text-sm font-medium mt-0.5 drop-shadow">
              Paulo Teixeira Service
            </p>
          </div>
          <div className="hidden sm:block">
            <img
              src="./PATEKNIKA_logo_vertical_fundo_branco.png"
              alt="Pateknika"
              className="h-14 bg-white/95 p-1 rounded-md shadow-md"
            />
          </div>
        </div>
      </header>

      {/* Toast Alert Notification */}
      {alertMsg && (
        <div
          className="fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-xl text-white font-medium text-sm transition-all animate-in fade-in slide-in-from-top-4"
          style={{ backgroundColor: alertMsg.type === 'success' ? '#2563eb' : '#a91b38' }}
        >
          {alertMsg.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
          <span>{alertMsg.text}</span>
          <button onClick={() => setAlertMsg(null)} className="ml-2 hover:opacity-75">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main Container */}
      <main className="relative z-10 container mx-auto px-4 py-6 max-w-6xl flex-1">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Main Document Preview / Form Sheet */}
          <div className="flex-1 w-full space-y-6">
            <InvoiceSheet invoice={invoice} onEditSection={handleEditSection} />

            {/* In-page Tempos Table Container */}
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-6 md:p-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-blue-700 mb-4 flex items-center justify-between">
                <span>Registo de Tempos & Deslocações</span>
                <span className="text-xs font-normal text-gray-500 lowercase">
                  ({invoice.temposServico.length} {invoice.temposServico.length === 1 ? 'registo' : 'registos'})
                </span>
              </h2>
              <TemposServicoTable
                tempos={invoice.temposServico}
                onChange={(temposServico) => setInvoice({ ...invoice, temposServico })}
              />
            </div>
          </div>

          {/* Floating Actions Sidebar - Responsive tray for mobile and sticky column for desktop */}
          <div className="w-full lg:w-auto lg:sticky lg:top-8 flex flex-row lg:flex-col items-center justify-between sm:justify-center gap-1.5 sm:gap-3 lg:gap-4 bg-white/95 backdrop-blur px-2.5 py-3 sm:p-4 rounded-2xl shadow-xl border border-gray-200">
            {/* Limpar (Slate) */}
            <div className="relative group flex flex-col items-center flex-1 sm:flex-initial">
              <button
                onClick={handleReset}
                title="Limpar formulário"
                className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-[#778899] text-white flex items-center justify-center shadow-md lg:shadow-lg border-2 border-white hover:scale-105 active:scale-95 transition-all"
              >
                <Trash2 className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
              </button>
              <span className="text-[10px] sm:text-[11px] font-semibold text-gray-700 mt-1">Limpar</span>
            </div>

            {/* Guardar Rascunho (Primary Blue) */}
            <div className="relative group flex flex-col items-center flex-1 sm:flex-initial">
              <button
                onClick={handleGuardarRascunho}
                title="Guardar Rascunho"
                className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md lg:shadow-lg border-2 border-white hover:scale-105 active:scale-95 transition-all"
              >
                <Save className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
              </button>
              <span className="text-[10px] sm:text-[11px] font-semibold text-gray-700 mt-1">Guardar</span>
            </div>

            {/* Carregar Rascunho (Yellow #ffcb2f) */}
            <div className="relative group flex flex-col items-center flex-1 sm:flex-initial">
              <button
                onClick={handleCarregarRascunho}
                title="Carregar Rascunho"
                className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-[#ffcb2f] text-gray-900 flex items-center justify-center shadow-md lg:shadow-lg border-2 border-white hover:scale-105 active:scale-95 transition-all"
              >
                <FolderOpen className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
              </button>
              <span className="text-[10px] sm:text-[11px] font-semibold text-gray-700 mt-1">Carregar</span>
            </div>

            {/* Pré-visualizar PDF (Sky/Indigo Blue) */}
            <div className="relative group flex flex-col items-center flex-1 sm:flex-initial">
              <button
                onClick={handlePreviewPDF}
                title="Pré-visualizar PDF"
                className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md lg:shadow-lg border-2 border-white hover:scale-105 active:scale-95 transition-all"
              >
                <Eye className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
              </button>
              <span className="text-[10px] sm:text-[11px] font-semibold text-gray-700 mt-1">Pré-ver</span>
            </div>

            {/* Download PDF (Slate #475569) */}
            <div className="relative group flex flex-col items-center flex-1 sm:flex-initial">
              <button
                onClick={handleDownloadPDF}
                title="Download PDF"
                className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-[#475569] text-white flex items-center justify-center shadow-md lg:shadow-lg border-2 border-white hover:scale-105 active:scale-95 transition-all"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
              </button>
              <span className="text-[10px] sm:text-[11px] font-semibold text-gray-700 mt-1">PDF</span>
            </div>

            {/* Enviar Registo (Crimson Red #a91b38) */}
            <div className="relative group flex flex-col items-center flex-1 sm:flex-initial">
              <button
                onClick={handleSendEmail}
                disabled={isSending}
                title="Enviar por E-mail"
                className={`w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-full bg-[#a91b38] text-white flex items-center justify-center shadow-md lg:shadow-lg border-2 border-white hover:scale-105 active:scale-95 transition-all ${
                  isSending ? 'opacity-50 cursor-not-allowed animate-pulse' : ''
                }`}
              >
                <Send className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
              </button>
              <span className="text-[10px] sm:text-[11px] font-semibold text-gray-700 mt-1">
                {isSending ? 'Envio...' : 'Enviar'}
              </span>
            </div>

            <div className="w-8 h-px bg-gray-200 my-1 hidden lg:block"></div>

            {/* Configurar E-mail */}
            <div className="relative group flex flex-col items-center flex-1 sm:flex-initial">
              <button
                onClick={() => setOpenModal('emailSettings')}
                title="Configurações de E-mail"
                className="w-8 h-8 sm:w-9 sm:h-9 lg:w-11 lg:h-11 rounded-full bg-gray-100 text-gray-600 hover:text-blue-600 hover:bg-gray-200 flex items-center justify-center shadow border border-gray-200 transition-all"
              >
                <Settings className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
              <span className="text-[9px] sm:text-[10px] text-gray-500 mt-0.5">Defin.</span>
            </div>
          </div>
        </div>
      </main>

      {/* PDF Preview Modal */}
      {previewPdfUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-gray-200 bg-gray-50 shrink-0">
              <h3 className="font-bold text-gray-800 text-xs sm:text-sm">Pré-visualização do Relatório (PDF)</h3>
              <div className="flex items-center gap-2">
                <a
                  href={previewPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 px-2.5 py-1 rounded border border-blue-200 hover:bg-blue-50 transition-colors"
                >
                  Abrir noutra aba
                </a>
                <button
                  onClick={() => {
                    URL.revokeObjectURL(previewPdfUrl);
                    setPreviewPdfUrl(null);
                  }}
                  className="text-gray-500 hover:text-gray-800 p-1"
                >
                  <X size={22} />
                </button>
              </div>
            </div>
            <div className="w-full flex-1 relative bg-gray-200">
              <object
                data={previewPdfUrl}
                type="application/pdf"
                className="w-full h-full"
              >
                <iframe
                  src={previewPdfUrl}
                  className="w-full h-full border-none"
                  title="PDF Preview"
                >
                  <div className="p-6 text-center">
                    <p className="text-gray-600 mb-3">O seu dispositivo não suporta pré-visualização integrada de PDF.</p>
                    <a
                      href={previewPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block px-4 py-2 bg-blue-600 text-white rounded font-medium text-sm"
                    >
                      Abrir PDF diretamente
                    </a>
                  </div>
                </iframe>
              </object>
            </div>
          </div>
        </div>
      )}

      {/* Modal Dialogs */}
      <DialogCliente
        open={openModal === 'cliente'}
        cliente={invoice.cliente}
        onClose={() => setOpenModal(null)}
        onSave={(cliente) => setInvoice({ ...invoice, cliente })}
      />

      <DialogEquipamento
        open={openModal === 'equipamento'}
        equipamento={invoice.equipamento}
        onClose={() => setOpenModal(null)}
        onSave={(equipamento) => setInvoice({ ...invoice, equipamento })}
      />

      <DialogSolicitacaoAssistencia
        open={openModal === 'solicitacao'}
        solicitacao={invoice.solicitacaoAssistencia}
        onClose={() => setOpenModal(null)}
        onSave={(solicitacaoAssistencia) => setInvoice({ ...invoice, solicitacaoAssistencia })}
      />

      <DialogServicosEfetuados
        open={openModal === 'servicos'}
        servicos={invoice.servicosEfetuados}
        onClose={() => setOpenModal(null)}
        onSave={(servicosEfetuados) => setInvoice({ ...invoice, servicosEfetuados })}
      />

      <DialogMateriais
        open={openModal === 'materiais'}
        materiais={invoice.materiais}
        onClose={() => setOpenModal(null)}
        onSave={(materiais) => setInvoice({ ...invoice, materiais })}
      />

      <DialogValidacoes
        open={openModal === 'validacoes'}
        validacoes={invoice.validacoes}
        onClose={() => setOpenModal(null)}
        onSave={(validacoes) => setInvoice({ ...invoice, validacoes })}
      />

      <DialogEmailSettings
        open={openModal === 'emailSettings'}
        settings={emailSettings}
        onClose={() => setOpenModal(null)}
        onSave={(settings) => {
          setEmailSettings(settings);
          localStorage.setItem('pateknika_email_settings', JSON.stringify(settings));
          showAlert('Definições de e-mail guardadas!');
        }}
      />
    </div>
  );
}

export default App;
