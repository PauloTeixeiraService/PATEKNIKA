import { IInvoice, IEmailSettings } from './types';

export const initialInvoiceData: IInvoice = {
  fileName: '',
  date: new Date().toISOString(),
  prestador: {
    nome: 'Paulo Teixeira',
    morada: 'Rua Chaimite 360 4435-025 Rio Tinto',
    NIF: '518074633',
    email: 'pateknika@outlook.pt'
  },
  cliente: {
    nome: '',
    morada: '',
    NIF: '',
    email: ''
  },
  equipamento: {
    tipologia: '',
    marca: '',
    modelo: '',
    matrícula: ''
  },
  solicitacaoAssistencia: {
    realizadoVia: 'Telefone',
    nomeRequerente: '',
    descricaoPedido: ''
  },
  servicosEfetuados: {
    descricaoServico: '',
    permanecemServicosPendentes: 'Não',
    maquinaOperacional: 'Sim'
  },
  materiais: {
    materialAplicado: '',
    materialParaOrcamentar: ''
  },
  temposServico: [],
  observacoes: '',
  validacoes: {
    nomePessoa: '',
    validadoEm: new Date().toISOString().split('T')[0]
  }
};

export const defaultEmailSettings: IEmailSettings = {
  serviceId: '',
  templateId: '',
  publicKey: '',
  defaultEmail: 'pauloteixeira.servicos99@gmail.com',
  customApiUrl: ''
};

export const PATEKNIKA_FOOTER_TEXT = 
  "Pateknika Unipessoal Lda | Rua Chaimite 360 4435-025 Rio Tinto | NIF: 518074633\nMóvel: 964007744 (Rede Móvel Nacional) | pateknika@outlook.pt | www.Pateknika.pt";
