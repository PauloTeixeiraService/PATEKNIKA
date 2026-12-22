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
            <Mail className="text-blue-600" size={22} />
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
              <strong>Envio com Anexo 100% Gratuito:</strong>
              <p className="mt-1">
                Ao clicar em <strong>Enviar</strong>:
              </p>
              <ul className="list-disc list-inside mt-0.5 space-y-0.5">
                <li>Em telemóveis e tablets: anexa diretamente o ficheiro PDF à app de correio ou WhatsApp (via Web Share).</li>
                <li>No computador: descarrega o PDF gerado e abre a sua aplicação de correio preenchida.</li>
                <li>Opcional: se desejar envio 100% em background, configure um endpoint próprio gratuito abaixo (Vercel ou Cloudflare Worker).</li>
              </ul>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">E-mail Técnico / CC</label>
            <input
              type="email"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              value={data.defaultEmail}
              onChange={(e) => setData({ ...data, defaultEmail: e.target.value })}
              placeholder="pauloteixeira.servicos99@gmail.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Endpoint de API (Opcional - Ex: Vercel)</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none text-sm font-mono text-xs"
              value={data.customApiUrl || ''}
              onChange={(e) => setData({ ...data, customApiUrl: e.target.value })}
              placeholder="https://mailsender-tau.vercel.app/sendPdf"
            />
            <p className="text-[11px] text-gray-500 mt-1">Se preenchido, envia o FormData com o ficheiro PDF e o e-mail diretamente via POST.</p>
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
            className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Check size={16} /> Guardar Configuração
          </button>
        </div>
      </div>
    </div>
  );
};
