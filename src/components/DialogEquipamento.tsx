import React, { useState } from 'react';
import { IEquipamento } from '../types';
import { X, Check } from 'lucide-react';

interface Props {
  open: boolean;
  equipamento: IEquipamento;
  onClose: () => void;
  onSave: (equipamento: IEquipamento) => void;
}

export const DialogEquipamento: React.FC<Props> = ({ open, equipamento: initial, onClose, onSave }) => {
  const [data, setData] = useState<IEquipamento>(initial);

  React.useEffect(() => {
    setData(initial);
  }, [initial, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-800">Equipamento</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
              Tipologia (CNC / Lixadora / Seccionadora / Outro)
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.tipologia || ''}
              onChange={(e) => setData({ ...data, tipologia: e.target.value })}
              placeholder="Ex: CNC Centro de Maquinação"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Marca</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.marca || ''}
              onChange={(e) => setData({ ...data, marca: e.target.value })}
              placeholder="Ex: Biesse"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Modelo</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.modelo || ''}
              onChange={(e) => setData({ ...data, modelo: e.target.value })}
              placeholder="Ex: Rover A"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Matrícula / N.º Série</label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm"
              value={data.matrícula || ''}
              onChange={(e) => setData({ ...data, matrícula: e.target.value })}
              placeholder="Ex: SN-2023-9988"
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
            <Check size={16} /> Guardar Equipamento
          </button>
        </div>
      </div>
    </div>
  );
};
