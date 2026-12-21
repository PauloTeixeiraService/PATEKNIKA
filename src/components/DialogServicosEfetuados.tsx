import React, { useState } from 'react';
import { IServicosEfetuados } from '../types';
import { X, Check } from 'lucide-react';

interface Props {
  open: boolean;
  servicos: IServicosEfetuados;
  onClose: () => void;
  onSave: (servicos: IServicosEfetuados) => void;
}

export const DialogServicosEfetuados: React.FC<Props> = ({ open, servicos: initial, onClose, onSave }) => {
  const [data, setData] = useState<IServicosEfetuados>(initial);

  React.useEffect(() => {
    setData(initial);
  }, [initial, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">Serviços Efetuados</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Descrição do Serviço</label>
            <textarea
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.descricaoServico || ''}
              onChange={(e) => setData({ ...data, descricaoServico: e.target.value })}
              placeholder="Descreva as operações efetuadas, reparações, afinações..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Máquina Operacional?</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm bg-white"
                value={data.maquinaOperacional || 'Sim'}
                onChange={(e) => setData({ ...data, maquinaOperacional: e.target.value })}
              >
                <option value="Sim">Sim</option>
                <option value="Não">Não</option>
                <option value="Condicionalmente">Condicionalmente</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Permanecem Serviços Pendentes?</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm bg-white"
                value={data.permanecemServicosPendentes || 'Não'}
                onChange={(e) => setData({ ...data, permanecemServicosPendentes: e.target.value })}
              >
                <option value="Não">Não</option>
                <option value="Sim">Sim</option>
                <option value="Outro">Outro</option>
              </select>
            </div>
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
            <Check size={16} /> Guardar Serviços
          </button>
        </div>
      </div>
    </div>
  );
};
