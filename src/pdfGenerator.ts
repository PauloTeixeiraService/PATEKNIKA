import { jsPDF } from 'jspdf';
import { IInvoice } from './types';
import { PATEKNIKA_FOOTER_TEXT } from './constants';

export function generateInvoiceNumber(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

export function calculateHours(inicioStr: string, fimStr: string): number {
  if (!inicioStr || !fimStr) return 0;
  try {
    let startD = new Date(inicioStr);
    let endD = new Date(fimStr);
    
    // Handle time-only format e.g. "09:00"
    if (isNaN(startD.getTime()) && inicioStr.includes(':')) {
      const [sh, sm] = inicioStr.split(':').map(Number);
      startD = new Date(2000, 0, 1, sh, sm, 0);
    }
    if (isNaN(endD.getTime()) && fimStr.includes(':')) {
      const [eh, em] = fimStr.split(':').map(Number);
      endD = new Date(2000, 0, 1, eh, em, 0);
    }
    
    const diffMs = endD.getTime() - startD.getTime();
    if (diffMs <= 0 || isNaN(diffMs)) return 0;
    const hours = diffMs / (1000 * 60 * 60);
    return Math.round(hours * 2) / 2;
  } catch {
    return 0;
  }
}

export function formatTimeDisplay(dateOrTimeStr: string): string {
  if (!dateOrTimeStr) return '';
  if (/^\d{2}:\d{2}/.test(dateOrTimeStr)) {
    return dateOrTimeStr.substring(0, 5);
  }
  try {
    const d = new Date(dateOrTimeStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
  } catch {
    // fallback
  }
  return dateOrTimeStr;
}

export function formatDateDisplay(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('pt-PT');
    }
  } catch {
    // fallback
  }
  return dateStr;
}

/**
 * Builds the official PATEKNIKA PDF document matching the original layout faithfully:
 * - Original typography and section titles
 * - Original blue footer banner (#4790FF with white text)
 * - Original table headers (#EEF6FE with alternating row backgrounds)
 */
export async function createInvoicePDF(invoice: IInvoice, invoiceNumber?: string): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const invNum = invoiceNumber || generateInvoiceNumber();
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 18;
  const contentWidth = pageWidth - (margin * 2);

  // Original blue footer color (#4790FF)
  const drawOriginalFooter = () => {
    const footerHeight = 16;
    const footerY = pageHeight - footerHeight;

    doc.setFillColor(71, 144, 255); // #4790FF
    doc.rect(0, footerY, pageWidth, footerHeight, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(255, 255, 255);

    const footerLines = PATEKNIKA_FOOTER_TEXT.split('\n');
    let textY = footerY + 5.5;
    footerLines.forEach((fl) => {
      doc.text(fl, pageWidth / 2, textY, { align: 'center' });
      textY += 4.5;
    });
  };

  // Helper to load logo image
  let logoImgData: string | null = null;
  try {
    const resp = await fetch('./PATEKNIKA_logo_fundo_branco.png');
    if (resp.ok) {
      const blob = await resp.blob();
      logoImgData = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(blob);
      });
    }
  } catch (e) {
    console.warn('Could not load logo image for PDF:', e);
  }

  // === PAGE 1 ===
  let y = 16;

  // Header Logo
  if (logoImgData) {
    try {
      doc.addImage(logoImgData, 'PNG', margin, y, 95, 17);
    } catch {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text('PATEKNIKA', margin, y + 12);
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text('PATEKNIKA', margin, y + 12);
  }
  y += 24;

  // Title: "RELATÓRIO"
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(30, 30, 30);
  doc.text('RELATÓRIO', margin + 5, y+5);
  y += 6;

  // Identification Box (matches original #F7FBFF box with Nº de identificação)
  doc.setFillColor(247, 251, 255); // #F7FBFF
  doc.roundedRect(margin, y, contentWidth, 9, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 70, 90);
  doc.text(`Nº de identificação do comprovativo: ${invNum}`, margin + 5, y + 6);
  y += 14;

  // Section title helper (matching original section titles: uppercase, disabled grey color, bold)
  const drawSectionTitle = (title: string, top: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(130, 140, 155); // Original text.disabled uppercase
    doc.text(title.toUpperCase(), margin, top);
    return top + 5.5;
  };

  // Bold data field helper (matching PDFDataBold: letterSpacing, bold)
  const drawDataField = (label: string, value: string | undefined, top: number, maxW: number = contentWidth) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(40, 45, 55);
    const lineText = `${label}: ${value || ''}`;
    const splitText = doc.splitTextToSize(lineText, maxW);
    doc.text(splitText, margin + 4, top);
    return top + (splitText.length * 4.6) + 1;
  };

  // Cliente
  y = drawSectionTitle('Cliente', y);
  y = drawDataField('Nome', invoice.cliente.nome, y);
  y = drawDataField('NIF', invoice.cliente.NIF, y);
  y = drawDataField('Morada', invoice.cliente.morada, y);
  y = drawDataField('E-Mail', invoice.cliente.email, y);
  y += 3;

  // Equipamento
  y = drawSectionTitle('Equipamento', y);
  y = drawDataField('Tipologia', invoice.equipamento.tipologia, y);
  y = drawDataField('Marca', invoice.equipamento.marca, y);
  y = drawDataField('Modelo', invoice.equipamento.modelo, y);
  y = drawDataField('Matrícula', invoice.equipamento.matrícula, y);
  y += 3;

  // Solicitação de Assistência
  y = drawSectionTitle('Solicitação de Assistência', y);
  y = drawDataField('Pedido realizado por via', invoice.solicitacaoAssistencia.realizadoVia, y);
  y = drawDataField('Nome do Requerente', invoice.solicitacaoAssistencia.nomeRequerente, y);
  y = drawDataField('Descrição do Pedido', invoice.solicitacaoAssistencia.descricaoPedido, y);
  y += 3;

  // Serviços Efetuados (if short enough to fit on page 1, else it goes to page 2 like original)
  const servicosDesc = invoice.servicosEfetuados.descricaoServico || '';
  const descLinesEstimate = servicosDesc.split('\n').length;

  if (descLinesEstimate < 9) {
    y = drawSectionTitle('Serviços Efetuados', y);
    y = drawDataField('Descrição do Serviço', invoice.servicosEfetuados.descricaoServico, y);
    y = drawDataField('Permanecem Serviços Pendentes', invoice.servicosEfetuados.permanecemServicosPendentes, y);
    y = drawDataField('Máquina Operacional', invoice.servicosEfetuados.maquinaOperacional, y);
  }

  drawOriginalFooter();

  // === Optional Overflow Page if description is long ===
  if (descLinesEstimate >= 9) {
    doc.addPage();
    let ovY = 20;
    ovY = drawSectionTitle('Serviços Efetuados', ovY);
    ovY = drawDataField('Descrição do Serviço', invoice.servicosEfetuados.descricaoServico, ovY);
    ovY = drawDataField('Permanecem Serviços Pendentes', invoice.servicosEfetuados.permanecemServicosPendentes, ovY);
    ovY = drawDataField('Máquina Operacional', invoice.servicosEfetuados.maquinaOperacional, ovY);
    drawOriginalFooter();
  }

  // === LAST PAGE (Materiais, Validações, Horas de Serviço, Observações) ===
  doc.addPage();
  let p2Y = 20;

  // Materiais
  p2Y = drawSectionTitle('Materiais', p2Y);
  p2Y = drawDataField('Material Aplicado', invoice.materiais.materialAplicado, p2Y);
  p2Y = drawDataField('Material para orçamentar', invoice.materiais.materialParaOrcamentar, p2Y);
  p2Y += 4;

  // Validações
  p2Y = drawSectionTitle('Validações', p2Y);
  p2Y = drawDataField('Validado por', invoice.validacoes.nomePessoa, p2Y);
  p2Y = drawDataField('Em', formatDateDisplay(invoice.validacoes.validadoEm), p2Y);
  p2Y += 5;

  // Horas de Serviço a Registar:
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(130, 140, 155);
  doc.text('HORAS DE SERVIÇO A REGISTAR:', margin, p2Y);
  p2Y += 5;

  // Table Columns (Data: 21%, Início: 14%, Fim: 14%, Horas: 16%, Km Ida: 17%, Km Volta: 18%)
  const cols = [
    { label: 'Data', width: contentWidth * 0.21, align: 'left' },
    { label: 'Início', width: contentWidth * 0.14, align: 'left' },
    { label: 'Fim', width: contentWidth * 0.14, align: 'left' },
    { label: 'Horas', width: contentWidth * 0.16, align: 'left' },
    { label: 'Km Ida', width: contentWidth * 0.17, align: 'left' },
    { label: 'Km Volta', width: contentWidth * 0.18, align: 'left' },
  ];

  // Table Header Box (Original #EEF6FE background with vertical dividers)
  const headerHeight = 8;
  doc.setFillColor(238, 246, 254); // #EEF6FE
  doc.roundedRect(margin, p2Y, contentWidth, headerHeight, 1.5, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(40, 50, 70);

  let curX = margin;
  cols.forEach((col) => {
    // vertical divider #dfe5ec
    doc.setDrawColor(223, 229, 236);
    doc.setLineWidth(0.4);
    doc.line(curX, p2Y + 1.5, curX, p2Y + headerHeight - 1.5);

    doc.text(col.label, curX + 3.5, p2Y + 5.2);
    curX += col.width;
  });
  p2Y += headerHeight;

  // Table Rows (Alternating #FFFFFF and #F6F9FC with vertical dividers)
  const tempos = invoice.temposServico || [];
  tempos.forEach((tempo, idx) => {
    const isEven = idx % 2 === 0;
    const rowBg = isEven ? [255, 255, 255] : [246, 249, 252]; // #F6F9FC
    const rowH = 7.5;

    doc.setFillColor(rowBg[0], rowBg[1], rowBg[2]);
    doc.rect(margin, p2Y, contentWidth, rowH, 'F');

    const h = calculateHours(tempo.inicio, tempo.fim);
    const rowValues = [
      formatDateDisplay(tempo.data),
      formatTimeDisplay(tempo.inicio),
      formatTimeDisplay(tempo.fim),
      h ? String(h) : '0',
      String(tempo.kmIda ?? 0),
      String(tempo.kmVolta ?? 0),
    ];

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(40, 45, 55);

    let cellX = margin;
    cols.forEach((col, cIdx) => {
      // vertical divider
      doc.setDrawColor(223, 229, 236);
      doc.setLineWidth(0.3);
      doc.line(cellX, p2Y + 1.5, cellX, p2Y + rowH - 1.5);

      doc.text(rowValues[cIdx], cellX + 3.5, p2Y + 5);
      cellX += col.width;
    });

    p2Y += rowH;
  });

  p2Y += 7;

  // Divider line before Observações
  doc.setDrawColor(220, 225, 230);
  doc.setLineWidth(0.3);
  doc.line(margin, p2Y, margin + contentWidth, p2Y);
  p2Y += 6;

  // Observações
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(130, 140, 155);
  doc.text('OBSERVAÇÕES:', margin, p2Y);
  p2Y += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(40, 45, 55);
  const obsLines = doc.splitTextToSize(invoice.observacoes || '', contentWidth - 8);
  doc.text(obsLines, margin + 4, p2Y);

  drawOriginalFooter();

  return doc;
}
