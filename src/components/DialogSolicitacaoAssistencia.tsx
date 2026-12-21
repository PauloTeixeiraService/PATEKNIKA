import React, { useState } from 'react';
import { ISolicitacaoAssistencia } from '../types';
import { X, Check } from 'lucide-react';

interface Props {
  open: boolean;
  solicitacao: ISolicitacaoAssistencia;
  onClose: () => void;
  onSave: (solicitacao: ISolicitacaoAssistencia) => void;
}

export const DialogSolicitacaoAssistencia: React.FC<Props> = ({ open, solicitacao: initial, onClose, onSave }) => {
  const [data, setData] = useState<ISolicitacaoAssistencia>(initial);

  React.useEffect(() => {
    setData(initial);
  }, [initial, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">Solicitação de Assistência</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Nome do Requerente</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.nomeRequerente || ''}
              onChange={(e) => setData({ ...data, nomeRequerente: e.target.value })}
              placeholder="Ex: Engenheiro Carlos Silva"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Realizado por Via</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm bg-white"
              value={data.realizadoVia || 'Telefone'}
              onChange={(e) => setData({ ...data, realizadoVia: e.target.value })}
            >
              <option value="Telefone">Telefone</option>
              <option value="E-Mail">E-Mail</option>
              <option value="Pessoalmente">Pessoalmente</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Descrição do Pedido</label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.descricaoPedido || ''}
              onChange={(e) => setData({ ...data, descricaoPedido: e.target.value })}
              placeholder="Descreva a avaria ou serviço solicitado..."
            />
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
            <Check size={16} /> Guardar Solicitação
          </button>
        </div>
      </div>
    </div>
  );
};
