import React, { useState } from 'react';
import { IEmailSettings } from '../types';
import { X, Check, Mail, Info } from 'lucide-react';

interface Props {
  open: boolean;
  settings: IEmailSettings;
  onClose: () => void;
  onSave: (settings: IEmailSettings) => void;
}

export const DialogEmailSettings: React.FC<Props> = ({ open, settings: initial, onClose, onSave }) => {
  const [data, setData] = useState<IEmailSettings>(initial);

  React.useEffect(() => {
    setData(initial);
  }, [initial, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Mail className="text-pateknika-green" size={22} />
            <h3 className="text-lg font-bold text-gray-800">Configuração de Envio por E-mail</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-800 flex items-start gap-2">
            <Info size={18} className="shrink-0 mt-0.5" />
            <div>
              Para envio automático direto no GitHub Pages sem servidor próprio, o app utiliza o <strong>EmailJS</strong> (gratuito).
              Se não configurado, o botão de envio abre seu cliente de e-mail (Outlook / Gmail) com o e-mail e assunto prontos e o PDF descarregado para anexar com 1 clique!
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">E-mail de Notificação (CC / Técnico)</label>
            <input
              type="email"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.defaultEmail}
              onChange={(e) => setData({ ...data, defaultEmail: e.target.value })}
              placeholder="pauloteixeira.servicos99@gmail.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">EmailJS Service ID</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm font-mono"
                value={data.serviceId}
                onChange={(e) => setData({ ...data, serviceId: e.target.value })}
                placeholder="service_xxx"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">EmailJS Template ID</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm font-mono"
                value={data.templateId}
                onChange={(e) => setData({ ...data, templateId: e.target.value })}
                placeholder="template_xxx"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">EmailJS Public Key</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm font-mono"
              value={data.publicKey}
              onChange={(e) => setData({ ...data, publicKey: e.target.value })}
              placeholder="pk_xxx..."
            />
            <p className="text-[11px] text-gray-500 mt-1">Configurado uma vez e guardado com segurança no navegador.</p>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancelar
          </button>
          <button
            onClick={() => {
              onSave(data);
              onClose();
            }}
            className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-pateknika-green rounded hover:bg-pateknika-green-dark"
          >
            <Check size={16} /> Guardar Configuração
          </button>
        </div>
      </div>
    </div>
  );
};
