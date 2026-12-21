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
 * Builds the official PATEKNIKA PDF document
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
  const margin = 16;
  const contentWidth = pageWidth - (margin * 2);

  // Helper for adding footer to current page
  const addFooter = (currentPage: number, totalPages?: number) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(110, 110, 110);
    
    // Draw footer line
    doc.setDrawColor(210, 215, 220);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 16, pageWidth - margin, pageHeight - 16);

    const footerLines = PATEKNIKA_FOOTER_TEXT.split('\n');
    let fy = pageHeight - 12;
    footerLines.forEach((fl) => {
      doc.text(fl, pageWidth / 2, fy, { align: 'center' });
      fy += 3.5;
    });

    if (totalPages) {
      doc.text(`Pág. ${currentPage}/${totalPages}`, pageWidth - margin, pageHeight - 6, { align: 'right' });
    }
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
  let y = 14;

  // Header Logo
  if (logoImgData) {
    try {
      doc.addImage(logoImgData, 'PNG', margin, y, 48, 14);
    } catch {
      // fallback text
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(50, 50, 50);
      doc.text('PATEKNIKA', margin, y + 10);
    }
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(50, 50, 50);
    doc.text('PATEKNIKA', margin, y + 10);
  }

  // Document Title & Number
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(40, 40, 40);
  doc.text('RELATÓRIO', pageWidth - margin, y + 6, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`N.º ${invNum}`, pageWidth - margin, y + 12, { align: 'right' });
  doc.text(`Data: ${formatDateDisplay(invoice.date)}`, pageWidth - margin, y + 17, { align: 'right' });

  y += 24;

  // Divider line
  doc.setDrawColor(220, 225, 230);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Section Header Helper
  const drawSectionHeader = (title: string, top: number) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(127, 169, 27); // Pateknika Green #7fa91b
    doc.text(title.toUpperCase(), margin, top);
    
    doc.setDrawColor(127, 169, 27);
    doc.setLineWidth(0.5);
    doc.line(margin, top + 1.5, margin + 45, top + 1.5);
    return top + 6;
  };

  const drawField = (label: string, value: string | undefined, x: number, currY: number, maxW: number = 85) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    doc.text(`${label}: `, x, currY);
    
    const labelW = doc.getTextWidth(`${label}: `);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 30, 30);
    const textVal = value || '—';
    const splitText = doc.splitTextToSize(textVal, maxW - labelW);
    doc.text(splitText, x + labelW, currY);
    return Math.max(splitText.length * 4.2, 5);
  };

  // Two Column Layout:
  // Column 1: Cliente & Equipamento
  // Column 2: Solicitação & Validações
  const col1X = margin;
  const col2X = margin + 92;
  const colW = 86;

  let yCol1 = y;
  let yCol2 = y;

  // --- Col 1: Cliente ---
  yCol1 = drawSectionHeader('Cliente', yCol1);
  yCol1 += drawField('Nome', invoice.cliente.nome, col1X, yCol1, colW);
  yCol1 += drawField('NIF', invoice.cliente.NIF, col1X, yCol1, colW);
  yCol1 += drawField('Morada', invoice.cliente.morada, col1X, yCol1, colW);
  yCol1 += drawField('E-Mail', invoice.cliente.email, col1X, yCol1, colW);
  yCol1 += 4;

  // --- Col 1: Equipamento ---
  yCol1 = drawSectionHeader('Equipamento', yCol1);
  yCol1 += drawField('Tipologia', invoice.equipamento.tipologia, col1X, yCol1, colW);
  yCol1 += drawField('Marca', invoice.equipamento.marca, col1X, yCol1, colW);
  yCol1 += drawField('Modelo', invoice.equipamento.modelo, col1X, yCol1, colW);
  yCol1 += drawField('Matrícula', invoice.equipamento.matrícula, col1X, yCol1, colW);

  // --- Col 2: Solicitação de Assistência ---
  yCol2 = drawSectionHeader('Solicitação de Assistência', yCol2);
  yCol2 += drawField('Via', invoice.solicitacaoAssistencia.realizadoVia, col2X, yCol2, colW);
  yCol2 += drawField('Requerente', invoice.solicitacaoAssistencia.nomeRequerente, col2X, yCol2, colW);
  yCol2 += drawField('Descrição', invoice.solicitacaoAssistencia.descricaoPedido, col2X, yCol2, colW);
  yCol2 += 4;

  // --- Col 2: Validações ---
  yCol2 = drawSectionHeader('Validações', yCol2);
  yCol2 += drawField('Validado por', invoice.validacoes.nomePessoa, col2X, yCol2, colW);
  yCol2 += drawField('Validado em', formatDateDisplay(invoice.validacoes.validadoEm), col2X, yCol2, colW);

  y = Math.max(yCol1, yCol2) + 6;

  // --- Serviços Efetuados ---
  y = drawSectionHeader('Serviços Efetuados', y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text('Descrição do Serviço:', margin, y);
  y += 4.5;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  const descLines = doc.splitTextToSize(invoice.servicosEfetuados.descricaoServico || '—', contentWidth);
  doc.text(descLines, margin, y);
  y += (descLines.length * 4.2) + 3;

  const f1 = drawField('Permanecem Serviços Pendentes', invoice.servicosEfetuados.permanecemServicosPendentes, margin, y, 90);
  const f2 = drawField('Máquina Operacional', invoice.servicosEfetuados.maquinaOperacional, margin + 92, y, 86);
  y += Math.max(f1, f2) + 4;

  // --- Materiais ---
  y = drawSectionHeader('Materiais', y);
  y += drawField('Material Aplicado', invoice.materiais.materialAplicado, margin, y, contentWidth);
  y += drawField('Material p/ Orçamentar', invoice.materiais.materialParaOrcamentar, margin, y, contentWidth);
  y += 3;

  addFooter(1);

  // === PAGE 2: Tempos de Serviço & Observações ===
  doc.addPage();
  let p2Y = 16;

  // Header of Page 2
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(40, 40, 40);
  doc.text('RELATÓRIO DE ASSISTÊNCIA — REGISTO DE TEMPOS', margin, p2Y);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`N.º ${invNum}`, pageWidth - margin, p2Y, { align: 'right' });
  p2Y += 7;

  // Tempos Table
  p2Y = drawSectionHeader('Horas de Serviço a Registar', p2Y);

  // Table Header
  const cols = [
    { label: 'Data', width: 30, align: 'left' },
    { label: 'Início', width: 25, align: 'center' },
    { label: 'Fim', width: 25, align: 'center' },
    { label: 'Horas', width: 26, align: 'center' },
    { label: 'Km Ida', width: 36, align: 'right' },
    { label: 'Km Volta', width: 36, align: 'right' },
  ];

  doc.setFillColor(238, 246, 254); // #EEF6FE
  doc.rect(margin, p2Y, contentWidth, 8, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(40, 60, 90);

  let currentX = margin;
  cols.forEach((col) => {
    let textX = currentX + 3;
    if (col.align === 'center') textX = currentX + (col.width / 2);
    if (col.align === 'right') textX = currentX + col.width - 3;
    doc.text(col.label, textX, p2Y + 5.2, { align: col.align as any });
    currentX += col.width;
  });
  p2Y += 8;

  // Table Rows
  const tempos = invoice.temposServico || [];
  let totalHoras = 0;
  let totalKmIda = 0;
  let totalKmVolta = 0;

  if (tempos.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.text('Nenhum registo de tempo adicionado.', margin + 4, p2Y + 6);
    p2Y += 10;
  } else {
    tempos.forEach((t, idx) => {
      const isEven = idx % 2 === 0;
      if (isEven) {
        doc.setFillColor(255, 255, 255);
      } else {
        doc.setFillColor(246, 249, 252); // #F6F9FC
      }
      doc.rect(margin, p2Y, contentWidth, 7, 'F');

      const h = calculateHours(t.inicio, t.fim);
      totalHoras += h;
      totalKmIda += Number(t.kmIda) || 0;
      totalKmVolta += Number(t.kmVolta) || 0;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(40, 40, 40);

      const rowValues = [
        formatDateDisplay(t.data),
        formatTimeDisplay(t.inicio),
        formatTimeDisplay(t.fim),
        h ? h.toString() : '0',
        t.kmIda?.toString() || '0',
        t.kmVolta?.toString() || '0',
      ];

      let rowX = margin;
      cols.forEach((col, cIdx) => {
        let valX = rowX + 3;
        if (col.align === 'center') valX = rowX + (col.width / 2);
        if (col.align === 'right') valX = rowX + col.width - 3;
        doc.text(rowValues[cIdx], valX, p2Y + 4.8, { align: col.align as any });
        rowX += col.width;
      });

      p2Y += 7;
    });

    // Totals Row
    doc.setDrawColor(200, 210, 220);
    doc.setLineWidth(0.3);
    doc.line(margin, p2Y, margin + contentWidth, p2Y);

    doc.setFillColor(240, 245, 250);
    doc.rect(margin, p2Y, contentWidth, 7.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(40, 50, 70);
    doc.text('TOTAL:', margin + 3, p2Y + 5);
    
    // Total Horas
    doc.text(`${totalHoras} h`, margin + cols[0].width + cols[1].width + cols[2].width + (cols[3].width / 2), p2Y + 5, { align: 'center' });
    // Total Km Ida
    doc.text(`${totalKmIda}`, margin + cols[0].width + cols[1].width + cols[2].width + cols[3].width + cols[4].width - 3, p2Y + 5, { align: 'right' });
    // Total Km Volta
    doc.text(`${totalKmVolta}`, margin + contentWidth - 3, p2Y + 5, { align: 'right' });

    p2Y += 12;
  }

  // --- Observações ---
  p2Y = drawSectionHeader('Observações', p2Y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 30, 30);
  const obsLines = doc.splitTextToSize(invoice.observacoes || 'Sem observações adicionais.', contentWidth);
  doc.text(obsLines, margin, p2Y);
  p2Y += (obsLines.length * 4.2) + 10;

  // Signatures Area
  if (p2Y > pageHeight - 50) {
    p2Y = pageHeight - 48;
  }
  const sigBoxW = (contentWidth - 16) / 2;
  
  // Signature 1: Técnico
  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.4);
  doc.line(margin, p2Y + 16, margin + sigBoxW, p2Y + 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  doc.text('Assinatura do Técnico Responsável', margin + (sigBoxW / 2), p2Y + 20, { align: 'center' });

  // Signature 2: Cliente
  doc.line(margin + sigBoxW + 16, p2Y + 16, pageWidth - margin, p2Y + 16);
  doc.text('Assinatura do Cliente / Requerente', margin + sigBoxW + 16 + (sigBoxW / 2), p2Y + 20, { align: 'center' });

  addFooter(2, 2);

  return doc;
}
