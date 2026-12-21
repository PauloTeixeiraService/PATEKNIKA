import React from 'react';
import { IInvoice } from '../types';
import { calculateHours, formatDateDisplay, formatTimeDisplay } from '../pdfGenerator';
import { PATEKNIKA_FOOTER_TEXT } from '../constants';
import { Edit3 } from 'lucide-react';

interface Props {
  invoice: IInvoice;
  onEditSection: (section: string) => void;
}

export const InvoiceSheet: React.FC<Props> = ({ invoice, onEditSection }) => {
  const hasCliente = Boolean(invoice.cliente.nome || invoice.cliente.NIF || invoice.cliente.email);
  const hasEquipamento = Boolean(invoice.equipamento.tipologia || invoice.equipamento.marca || invoice.equipamento.matrícula);
  const hasSolicitacao = Boolean(invoice.solicitacaoAssistencia.nomeRequerente || invoice.solicitacaoAssistencia.descricaoPedido);
  const hasServicos = Boolean(invoice.servicosEfetuados.descricaoServico);
  const hasMateriais = Boolean(invoice.materiais.materialAplicado || invoice.materiais.materialParaOrcamentar);
  const hasValidacoes = Boolean(invoice.validacoes.nomePessoa || invoice.validacoes.validadoEm);

  const totalHoras = invoice.temposServico.reduce((sum, t) => sum + calculateHours(t.inicio, t.fim), 0);
  const totalKmIda = invoice.temposServico.reduce((sum, t) => sum + (Number(t.kmIda) || 0), 0);
  const totalKmVolta = invoice.temposServico.reduce((sum, t) => sum + (Number(t.kmVolta) || 0), 0);

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 w-full max-w-4xl mx-auto p-6 md:p-10 text-gray-800 transition-all">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-gray-200 gap-4">
        <div>
          <img
            src="./PATEKNIKA_logo_fundo_branco.png"
            alt="Pateknika Logo"
            className="h-14 object-contain"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <h1 className="text-xl font-bold text-gray-800 mt-1">PATEKNIKA</h1>
          <p className="text-xs text-gray-500">Serviços Técnicos e Manutenção Industrial</p>
        </div>

        <div className="text-right self-end sm:self-auto">
          <span className="inline-block bg-pateknika-green text-white font-bold text-sm tracking-wider px-3 py-1 rounded">
            RELATÓRIO DE ASSISTÊNCIA
          </span>
          <p className="text-xs text-gray-500 mt-1.5">
            Data: <span className="font-semibold text-gray-700">{formatDateDisplay(invoice.date)}</span>
          </p>
        </div>
      </div>

      {/* Main Grid: Left (Cliente & Equipamento) | Right (Solicitação & Validações) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* CLIENTE */}
          <div
            onClick={() => onEditSection('cliente')}
            className="p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-pateknika-green hover:bg-green-50/30 transition-all cursor-pointer relative group"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green">Cliente</h3>
              <span className="text-xs text-gray-400 group-hover:text-pateknika-green flex items-center gap-1 font-medium">
                <Edit3 size={13} /> Editar
              </span>
            </div>
            {hasCliente ? (
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-gray-800">{invoice.cliente.nome || '—'}</p>
                {invoice.cliente.NIF && <p className="text-xs text-gray-600"><span className="font-medium">NIF:</span> {invoice.cliente.NIF}</p>}
                {invoice.cliente.morada && <p className="text-xs text-gray-600"><span className="font-medium">Morada:</span> {invoice.cliente.morada}</p>}
                {invoice.cliente.email && <p className="text-xs text-gray-600"><span className="font-medium">E-Mail:</span> {invoice.cliente.email}</p>}
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">Clique para preencher os dados do cliente...</p>
            )}
          </div>

          {/* EQUIPAMENTO */}
          <div
            onClick={() => onEditSection('equipamento')}
            className="p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-pateknika-green hover:bg-green-50/30 transition-all cursor-pointer relative group"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green">Equipamento</h3>
              <span className="text-xs text-gray-400 group-hover:text-pateknika-green flex items-center gap-1 font-medium">
                <Edit3 size={13} /> Editar
              </span>
            </div>
            {hasEquipamento ? (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-500 block">Tipologia:</span>
                  <span className="font-semibold text-gray-800">{invoice.equipamento.tipologia || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Marca:</span>
                  <span className="font-semibold text-gray-800">{invoice.equipamento.marca || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Modelo:</span>
                  <span className="font-semibold text-gray-800">{invoice.equipamento.modelo || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Matrícula / Série:</span>
                  <span className="font-semibold text-gray-800">{invoice.equipamento.matrícula || '—'}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">Clique para preencher os detalhes do equipamento...</p>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* SOLICITAÇÃO DE ASSISTÊNCIA */}
          <div
            onClick={() => onEditSection('solicitacao')}
            className="p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-pateknika-green hover:bg-green-50/30 transition-all cursor-pointer relative group"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green">Solicitação de Assistência</h3>
              <span className="text-xs text-gray-400 group-hover:text-pateknika-green flex items-center gap-1 font-medium">
                <Edit3 size={13} /> Editar
              </span>
            </div>
            {hasSolicitacao ? (
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Requerente:</span>
                  <span className="font-semibold text-gray-800">{invoice.solicitacaoAssistencia.nomeRequerente || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Via:</span>
                  <span className="font-medium text-gray-700">{invoice.solicitacaoAssistencia.realizadoVia || '—'}</span>
                </div>
                <div className="pt-1">
                  <span className="text-gray-500 block">Pedido:</span>
                  <p className="text-gray-700 bg-gray-50 p-1.5 rounded border border-gray-100 mt-0.5">
                    {invoice.solicitacaoAssistencia.descricaoPedido || '—'}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">Clique para preencher a solicitação de assistência...</p>
            )}
          </div>

          {/* VALIDAÇÕES */}
          <div
            onClick={() => onEditSection('validacoes')}
            className="p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-pateknika-green hover:bg-green-50/30 transition-all cursor-pointer relative group"
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green">Validações</h3>
              <span className="text-xs text-gray-400 group-hover:text-pateknika-green flex items-center gap-1 font-medium">
                <Edit3 size={13} /> Editar
              </span>
            </div>
            {hasValidacoes ? (
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-gray-500 block">Validado por:</span>
                  <span className="font-semibold text-gray-800">{invoice.validacoes.nomePessoa || '—'}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Data:</span>
                  <span className="font-semibold text-gray-800">{formatDateDisplay(invoice.validacoes.validadoEm) || '—'}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 italic">Clique para preencher quem validou o serviço...</p>
            )}
          </div>
        </div>
      </div>

      {/* Serviços Efetuados & Materiais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        {/* SERVIÇOS EFETUADOS */}
        <div
          onClick={() => onEditSection('servicos')}
          className="p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-pateknika-green hover:bg-green-50/30 transition-all cursor-pointer relative group"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green">Serviços Efetuados</h3>
            <span className="text-xs text-gray-400 group-hover:text-pateknika-green flex items-center gap-1 font-medium">
              <Edit3 size={13} /> Editar
            </span>
          </div>
          {hasServicos ? (
            <div className="space-y-2 text-xs">
              <p className="text-gray-700 bg-gray-50 p-2 rounded border border-gray-100 whitespace-pre-wrap">
                {invoice.servicosEfetuados.descricaoServico || '—'}
              </p>
              <div className="flex justify-between pt-1 border-t border-gray-100">
                <span className="text-gray-500">Máquina Operacional:</span>
                <span className={`font-semibold ${invoice.servicosEfetuados.maquinaOperacional === 'Sim' ? 'text-green-600' : 'text-amber-600'}`}>
                  {invoice.servicosEfetuados.maquinaOperacional || 'Sim'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Serviços Pendentes:</span>
                <span className="font-semibold text-gray-700">
                  {invoice.servicosEfetuados.permanecemServicosPendentes || 'Não'}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">Clique para descrever os serviços efetuados...</p>
          )}
        </div>

        {/* MATERIAIS */}
        <div
          onClick={() => onEditSection('materiais')}
          className="p-4 rounded-lg border-2 border-dashed border-gray-200 hover:border-pateknika-green hover:bg-green-50/30 transition-all cursor-pointer relative group"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green">Materiais</h3>
            <span className="text-xs text-gray-400 group-hover:text-pateknika-green flex items-center gap-1 font-medium">
              <Edit3 size={13} /> Editar
            </span>
          </div>
          {hasMateriais ? (
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-gray-500 block font-medium">Material Aplicado:</span>
                <p className="text-gray-700 bg-gray-50 p-1.5 rounded border border-gray-100 mt-0.5">
                  {invoice.materiais.materialAplicado || '—'}
                </p>
              </div>
              <div>
                <span className="text-gray-500 block font-medium">Material para Orçamentar:</span>
                <p className="text-gray-700 bg-gray-50 p-1.5 rounded border border-gray-100 mt-0.5">
                  {invoice.materiais.materialParaOrcamentar || '—'}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">Clique para apontar materiais aplicados ou a orçamentar...</p>
          )}
        </div>
      </div>

      {/* Registo de Tempos de Serviço */}
      <div className="my-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green mb-2.5">
          Horas de Serviço a Registar
        </h3>
        {/* Child table is rendered in parent App.tsx */}
      </div>

      {/* Observações Field */}
      <div className="my-6 pt-4 border-t border-gray-200">
        <h3 className="text-xs font-bold uppercase tracking-wider text-pateknika-green mb-2">
          Observações Adicionais
        </h3>
        <textarea
          rows={3}
          value={invoice.observacoes}
          onChange={(e) => onEditSection('obs:' + e.target.value)}
          placeholder="Escreva notas, observações ou recomendações adicionais para o cliente..."
          className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-pateknika-green focus:border-pateknika-green outline-none text-sm text-gray-700"
        />
      </div>

      {/* Footer Disclaimer */}
      <div className="pt-6 border-t border-gray-200 text-center text-[11px] text-gray-500 whitespace-pre-line leading-relaxed">
        {PATEKNIKA_FOOTER_TEXT}
      </div>
    </div>
  );
};
