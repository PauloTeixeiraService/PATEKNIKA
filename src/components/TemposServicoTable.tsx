import React from 'react';
import { ITempo } from '../types';
import { calculateHours } from '../pdfGenerator';
import { Plus, Trash2, Clock } from 'lucide-react';

interface Props {
  tempos: ITempo[];
  onChange: (tempos: ITempo[]) => void;
}

export const TemposServicoTable: React.FC<Props> = ({ tempos, onChange }) => {
  const addTempo = () => {
    const today = new Date().toISOString().split('T')[0];
    const newEntry: ITempo = {
      data: today,
      inicio: '09:00',
      fim: '13:00',
      kmIda: 0,
      kmVolta: 0
    };
    onChange([...tempos, newEntry]);
  };

  const removeTempo = (index: number) => {
    onChange(tempos.filter((_, i) => i !== index));
  };

  const updateTempo = (index: number, field: keyof ITempo, val: any) => {
    const updated = tempos.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: val };
      }
      return item;
    });
    onChange(updated);
  };

  const totalHoras = tempos.reduce((sum, t) => sum + calculateHours(t.inicio, t.fim), 0);
  const totalKmIda = tempos.reduce((sum, t) => sum + (Number(t.kmIda) || 0), 0);
  const totalKmVolta = tempos.reduce((sum, t) => sum + (Number(t.kmVolta) || 0), 0);

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#EEF6FE] text-[#1E3A8A] font-semibold text-xs border-b border-gray-200">
            <tr>
              <th className="py-2.5 px-3">Data</th>
              <th className="py-2.5 px-3 text-center">Início</th>
              <th className="py-2.5 px-3 text-center">Fim</th>
              <th className="py-2.5 px-3 text-center">Horas</th>
              <th className="py-2.5 px-3 text-right">Km Ida</th>
              <th className="py-2.5 px-3 text-right">Km Volta</th>
              <th className="py-2.5 px-2 text-center w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tempos.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-gray-400 text-sm italic">
                  Nenhum tempo adicionado. Clique em "Adicionar Registo" abaixo.
                </td>
              </tr>
            ) : (
              tempos.map((tempo, index) => {
                const horas = calculateHours(tempo.inicio, tempo.fim);
                return (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-[#F6F9FC]'}>
                    <td className="py-2 px-3">
                      <input
                        type="date"
                        className="w-full bg-transparent border border-gray-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-pateknika-green outline-none"
                        value={tempo.data}
                        onChange={(e) => updateTempo(index, 'data', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-3 text-center">
                      <input
                        type="time"
                        className="bg-transparent border border-gray-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-pateknika-green outline-none text-center"
                        value={tempo.inicio}
                        onChange={(e) => updateTempo(index, 'inicio', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-3 text-center">
                      <input
                        type="time"
                        className="bg-transparent border border-gray-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-pateknika-green outline-none text-center"
                        value={tempo.fim}
                        onChange={(e) => updateTempo(index, 'fim', e.target.value)}
                      />
                    </td>
                    <td className="py-2 px-3 text-center font-medium text-gray-700">
                      {horas} h
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        min="0"
                        className="w-20 bg-transparent border border-gray-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-pateknika-green outline-none text-right"
                        value={tempo.kmIda}
                        onChange={(e) => updateTempo(index, 'kmIda', Number(e.target.value))}
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        min="0"
                        className="w-20 bg-transparent border border-gray-200 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-pateknika-green outline-none text-right"
                        value={tempo.kmVolta}
                        onChange={(e) => updateTempo(index, 'kmVolta', Number(e.target.value))}
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        onClick={() => removeTempo(index)}
                        className="text-red-400 hover:text-red-600 transition-colors p-1"
                        title="Remover tempo"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {tempos.length > 0 && (
            <tfoot className="bg-gray-50 border-t-2 border-gray-200 font-semibold text-xs text-gray-800">
              <tr>
                <td colSpan={3} className="py-2.5 px-3">Total:</td>
                <td className="py-2.5 px-3 text-center text-pateknika-green-dark">{totalHoras} h</td>
                <td className="py-2.5 px-3 text-right">{totalKmIda} km</td>
                <td className="py-2.5 px-3 text-right">{totalKmVolta} km</td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <div className="mt-2.5 flex justify-end">
        <button
          onClick={addTempo}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-pateknika-green-dark bg-green-50 border border-green-200 rounded hover:bg-green-100 transition-colors"
        >
          <Plus size={15} /> Adicionar Registo de Tempo
        </button>
      </div>
    </div>
  );
};
