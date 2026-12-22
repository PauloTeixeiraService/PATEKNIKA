export interface ICliente {
  nome: string;
  morada: string;
  NIF: string;
  email: string;
}

export interface IEquipamento {
  tipologia?: string;
  marca?: string;
  modelo?: string;
  matrícula: string;
}

export interface ISolicitacaoAssistencia {
  realizadoVia?: string;
  nomeRequerente?: string;
  descricaoPedido: string;
}

export interface IServicosEfetuados {
  descricaoServico?: string;
  permanecemServicosPendentes?: string;
  maquinaOperacional: string;
}

export interface IMateriais {
  materialAplicado?: string;
  materialParaOrcamentar?: string;
}

export interface ITempo {
  data: string;
  inicio: string;
  fim: string;
  kmIda: number;
  kmVolta: number;
}

export interface IValidacoes {
  nomePessoa: string;
  validadoEm: string;
}

export interface IInvoice {
  fileName?: string;
  date: string;
  prestador: ICliente;
  cliente: ICliente;
  equipamento: IEquipamento;
  solicitacaoAssistencia: ISolicitacaoAssistencia;
  servicosEfetuados: IServicosEfetuados;
  materiais: IMateriais;
  temposServico: ITempo[];
  observacoes: string;
  validacoes: IValidacoes;
}

export interface IEmailSettings {
  serviceId: string;
  templateId: string;
  publicKey: string;
  defaultEmail: string;
  customApiUrl?: string;
}
