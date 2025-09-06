import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { PayrollResult, EmployeeData, CompanyData } from "./payrollCalculator";

export interface PayrollPDFData {
  empresa: CompanyData;
  empleado: EmployeeData;
  periodo: { inicio: string; fin: string };
  recibo: PayrollResult;
}

export function generarReciboPDF(datos: PayrollPDFData[]): jsPDF {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  // Función auxiliar para formatear números
  const formatBs = (value: number): string => {
    return value.toFixed(2).replace('.', ',');
  };

  // Función auxiliar para formatear fechas de YYYY-MM-DD a DD-MM-YYYY
  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateString;
  };

  // Configuración para layout de media página A4 landscape
  const pageWidth = 842; // Ancho total de página A4 landscape
  const halfWidth = pageWidth / 2; // 421pt para cada recibo
  const leftMargin = 20;

  datos.forEach((data, idx) => {
    if (idx > 0) doc.addPage();
    
    const { empresa, empleado, periodo, recibo } = data;
    const xOffset = leftMargin; // Solo usar lado izquierdo
    const maxWidth = halfWidth - 40; // Ancho máximo para texto
    
    // Título centrado
    doc.setFontSize(16);
    doc.text("RECIBO DE PAGO", xOffset + 200, 30, { align: "center" });
    
    // Línea separadora
    doc.setLineWidth(0.5);
    doc.line(xOffset, 45, xOffset + 380, 45);
    
    // Información de empresa y empleado organizados mejor
    doc.setFontSize(10);
    
    // Fila 1: Empresa y RIF
    doc.text(`EMPRESA: ${empresa.nombre}`, xOffset, 65);
    doc.text(`RIF: ${empresa.rif}`, xOffset + 250, 65);
    
    // Fila 2: Empleado y C.I.
    doc.text(`EMPLEADO: ${empleado.nombre}`, xOffset, 85);
    doc.text(`C.I.: ${empleado.cedula}`, xOffset + 250, 85);
    
    // Fila 3: Cargo
    doc.text(`CARGO: ${empleado.cargo}`, xOffset, 105);
    
    // Fila 4: Fechas
    doc.text(`PERIODO DE PAGO: ${formatDate(periodo.inicio)} AL ${formatDate(periodo.fin)}`, xOffset, 125);
    doc.text(`FECHA DE INGRESO: ${formatDate(empleado.fechaIngreso)}`, xOffset, 145);
    
    // Información salarial en recuadro
    doc.setLineWidth(0.3);
    doc.rect(xOffset + 250, 100, 130, 50);
    doc.setFontSize(9);
    doc.text(`Salario Base: ${formatBs(empleado.salarioBase)} Bs.`, xOffset + 255, 115);
    doc.text(`Bono Nocturno: ${formatBs(empleado.bonoNocturno)} Bs.`, xOffset + 255, 130);
    const salarioMensual = empleado.salarioBase + empleado.bonoNocturno;
    doc.text(`Salario Mensual: ${formatBs(salarioMensual)} Bs.`, xOffset + 255, 145);
    // Tabla devengado
    const DIAS_PERIODO = 30;
    // Redondear el valor por día ANTES de usarlo en los cálculos
    const valorDiaLaborado = Math.round(((empleado.salarioBase + empleado.bonoNocturno) / DIAS_PERIODO) * 100) / 100;
    // Línea separadora antes de la tabla
    doc.line(xOffset, 165, xOffset + 380, 165);
    
    autoTable(doc, {
      startY: 175,
      head: [[
        "DEVENGADO", "ASIGNACIONES BS.", "TOTAL BS."
      ]],
      body: [
        [
          `${recibo.diasLaborados.toString().padStart(2, "0")} DIAS LABORADOS`,
          recibo.diasLaborados > 0 ? formatBs(valorDiaLaborado) : formatBs(0),
          formatBs(recibo.montoDiasLaborados)
        ],
        [
          `${recibo.domingosTrabajados.toString().padStart(2, "0")} DOMINGOS TRABAJADOS`,
          recibo.domingosTrabajados > 0 ? formatBs(valorDiaLaborado * 2.5) : formatBs(0),
          formatBs(recibo.montoDomingosTrabajados)
        ],
        [
          `${recibo.diasDescansoNoTrabajados.toString().padStart(2, "0")} DIAS DE DESCANSO NO TRAB.`,
          recibo.diasDescansoNoTrabajados > 0 ? formatBs(valorDiaLaborado) : formatBs(0),
          formatBs(recibo.montoDiasDescansoNoTrabajados)
        ],
        [
          `${recibo.diasDescansoTrabajados.toString().padStart(2, "0")} DIAS DE DESCANSO TRAB.`,
          recibo.diasDescansoTrabajados > 0 ? formatBs(valorDiaLaborado * 2.5) : formatBs(0),
          formatBs(recibo.montoDiasDescansoTrabajados)
        ],
        [
          `${recibo.diasFeriadoTrabajados.toString().padStart(2, "0")} DIAS FERIADO TRAB.`,
          recibo.diasFeriadoTrabajados > 0 ? formatBs(valorDiaLaborado * 2.5) : formatBs(0),
          formatBs(recibo.montoDiasFeriadoTrabajados)
        ],
        [
          `${recibo.diasFeriadoNoTrabajados.toString().padStart(2, "0")} DIAS FERIADO NO TRAB.`,
          recibo.diasFeriadoNoTrabajados > 0 ? formatBs(valorDiaLaborado) : formatBs(0),
          formatBs(recibo.montoDiasFeriadoNoTrabajados)
        ],
      ],
      foot: [
        [{ content: "SUB TOTAL", colSpan: 2, styles: { halign: 'center' } }, { content: formatBs(recibo.subtotal) + " Bs.", styles: { halign: 'right' } }]
      ],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 4, halign: 'left' },
      headStyles: { fillColor: [30, 41, 59], fontSize: 9, halign: 'center' },
      footStyles: { fillColor: [30, 41, 59], fontSize: 9, halign: 'center' },
      columnStyles: {
        0: { cellWidth: 200 },
        1: { cellWidth: 90, halign: 'center' },
        2: { cellWidth: 90, halign: 'right' }
      },
      margin: { left: xOffset, right: pageWidth - (xOffset + 380) },
      tableWidth: 380,
    });
    // Obtener la última tabla generada
    const lastTable = (window as any).jspdf?.autotable?.last || (doc as any).lastAutoTable;
    const lastY = lastTable ? lastTable.finalY : 320;
    
    // Tabla deducciones con TOTAL DEDUCIDO como footer
    autoTable(doc, {
      startY: lastY + 15,
      head: [["DEDUCCIONES", "MONTO BS."]],
      body: [
        ["FAOV", formatBs(recibo.faov)],
        ["IVSS", formatBs(recibo.ivss)],
        ["INCES", formatBs(recibo.inces)]
      ],
      foot: [
        [{ content: "TOTAL DEDUCIDO", styles: { halign: 'center' } }, { content: formatBs(recibo.totalDeducciones) + " Bs.", styles: { halign: 'right' } }]
      ],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 5, halign: 'left' },
      headStyles: { fillColor: [30, 41, 59], fontSize: 9, halign: 'center' },
      footStyles: { fillColor: [30, 41, 59], fontSize: 9, halign: 'center' },
      columnStyles: {
        0: { cellWidth: 250 },
        1: { cellWidth: 130, halign: 'right' }
      },
      margin: { left: xOffset, right: pageWidth - (xOffset + 380) },
      tableWidth: 380,
    });

    // Obtener posición final de la tabla de deducciones
    const deduccionTable = (window as any).jspdf?.autotable?.last || (doc as any).lastAutoTable;
    const deduccionY = deduccionTable ? deduccionTable.finalY : lastY + 100;
    
    // Total a pagar en un cuadro destacado centrado en la página
    const boxWidth = 280;
    const boxHeight = 40;
    const boxX = xOffset + (380 - boxWidth) / 2; // Centrar en el ancho disponible
    const boxY = deduccionY + 25;
    
    doc.setLineWidth(1);
    doc.rect(boxX, boxY, boxWidth, boxHeight);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    
    // Centrar perfectamente el texto dentro del cuadro
    const boxCenterX = boxX + boxWidth / 2;
    const textY = boxY + boxHeight / 2 + 5; // Centrado vertical mejorado
    
    // Usar align: 'center' para centrado perfecto
    doc.text(`TOTAL A PAGAR`, boxCenterX, textY - 8, { align: 'center' });
    doc.text(`${formatBs(recibo.totalPagar)} Bs.`, boxCenterX, textY + 8, { align: 'center' });
    
    // Sección de firma más abajo y centrada
    const firmaY = deduccionY + 90;
    
    // RECIBI CONFORME centrado
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`RECIBI CONFORME: ${empleado.nombre}`, xOffset + 190, firmaY, { align: 'center' });
    
    // Línea para firma separada y centrada
    doc.setLineWidth(0.5);
    doc.line(xOffset + 120, firmaY + 30, xOffset + 260, firmaY + 30);
    doc.setFontSize(8);
    doc.text(`Firma del Empleado`, xOffset + 190, firmaY + 45, { align: 'center' });

    // SEGUNDO RECIBO - BONIFICACION CON INSIDENCIA NO SALARIAL (mismo lado derecho)
    const rightSideX = pageWidth / 2 + 10; // Posición X para el lado derecho
    const rightSideWidth = (pageWidth / 2) - 20; // Ancho disponible para el lado derecho (más amplio)
    
    // Título del segundo recibo
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('RECIBO DE BONIFICACION CON INSIDENCIA NO SALARIAL', rightSideX + (rightSideWidth / 2), 30, { align: 'center' });
    
    // Línea separadora bajo el título (igual que recibo de pago)
    doc.setLineWidth(0.5);
    doc.line(rightSideX, 45, rightSideX + rightSideWidth, 45);
    
    // Información de la empresa y empleado con estilo profesional
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    let bonusY = 65;
    
    // Datos de empresa y empleado en formato estructurado (exactamente igual que recibo de pago)
    // Fila 1: Empresa y RIF
    doc.text(`EMPRESA: ${empresa.nombre}`, rightSideX, bonusY);
    doc.text(`RIF: ${empresa.rif}`, rightSideX + (rightSideWidth * 0.65), bonusY);
    bonusY += 20;
    
    // Fila 2: Empleado y C.I.
    doc.text(`EMPLEADO: ${empleado.nombre}`, rightSideX, bonusY);
    doc.text(`C.I.: ${empleado.cedula}`, rightSideX + (rightSideWidth * 0.65), bonusY);
    bonusY += 20;
    
    // Fila 3: Cargo
    doc.text(`CARGO: ${empleado.cargo}`, rightSideX, bonusY);
    bonusY += 20;
    
    // Fila 4: Fechas (igual que recibo de pago)
    doc.text(`PERIODO DE PAGO: ${formatDate(periodo.inicio)} AL ${formatDate(periodo.fin)}`, rightSideX, bonusY);
    bonusY += 20;
    doc.text(`FECHA DE INGRESO: ${formatDate(empleado.fechaIngreso)}`, rightSideX, bonusY);
    bonusY += 20;

    // Línea separadora antes de la tabla (igual que recibo de pago)
    doc.setLineWidth(0.5);
    doc.line(rightSideX, bonusY, rightSideX + rightSideWidth, bonusY);
    bonusY += 10;

    // Tabla de bonificaciones con estilo profesional
    const bonusTableY = bonusY;
    const foodBonusUSD = parseFloat(empleado.bonoAlimentacion?.toString().replace(',', '.') || '0');
    
    // Obtener la tasa de conversión del campo Tasa de la colección Rate
    const tasaConversion = parseFloat(recibo.tasa?.toString().replace(',', '.') || '1');
    
    const foodBonusBs = (foodBonusUSD * tasaConversion).toFixed(2).replace('.', ',');
    
    // Calcular Ayuda Social: socialAssistance - (totalPagarUSD + bonoAlimentacionUSD)
    const totalPagarBs = parseFloat(recibo.totalPagar?.toString().replace(',', '.') || '0');
    const totalPagarUSD = totalPagarBs / tasaConversion; // Convertir Total a Pagar de Bs a USD
    const socialAssistanceUSD = parseFloat(recibo.ayudaSocial?.toString().replace(',', '.') || '0');
    
    // Fórmula: socialAssistance - (totalPagarUSD + bonoAlimentacionUSD)
    const ayudaSocialUSD = socialAssistanceUSD - (totalPagarUSD + foodBonusUSD);
    const ayudaSocialBs = (ayudaSocialUSD * tasaConversion).toFixed(2).replace('.', ',');
    
    // Calcular total bonificación
    const totalBonusUSD = foodBonusUSD + ayudaSocialUSD;
    const totalBonusBs = (totalBonusUSD * tasaConversion).toFixed(2).replace('.', ',');

    // Crear tabla de bonificaciones usando autoTable
    autoTable(doc, {
      startY: bonusTableY,
      head: [["BONIFICACIONES", "MONTO $", "MONTO BS."]],
      body: [
        [
          { content: "Bono de Alimentación\n(Bono de alimentación para los trabajadores y trabajadoras)", styles: { fontSize: 9 } },
          formatBs(foodBonusUSD) + " $",
          formatBs(parseFloat(foodBonusBs.replace(',', '.'))) + " Bs."
        ],
        [
          { content: "Ayuda Social\n(Art. 105 LOTTT)", styles: { fontSize: 9 } },
          formatBs(ayudaSocialUSD) + " $", 
          formatBs(parseFloat(ayudaSocialBs.replace(',', '.'))) + " Bs."
        ]
      ],
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 4, halign: 'left' },
      headStyles: { fillColor: [30, 41, 59], fontSize: 9, halign: 'center' },
      columnStyles: {
        0: { cellWidth: rightSideWidth * 0.6 },
        1: { cellWidth: rightSideWidth * 0.2, halign: 'right' },
        2: { cellWidth: rightSideWidth * 0.2, halign: 'right' }
      },
      margin: { left: rightSideX, right: pageWidth - (rightSideX + rightSideWidth) },
      tableWidth: rightSideWidth,
    });

    // Obtener posición final de la tabla de bonificaciones
    const bonusTable = (window as any).jspdf?.autotable?.last || (doc as any).lastAutoTable;
    const bonusTableEndY = bonusTable ? bonusTable.finalY : bonusTableY + 80;
    
    // Total bonificación no salarial en un cuadro destacado centrado (como TOTAL A PAGAR)
    const bonusBoxWidth = rightSideWidth * 0.8;
    const bonusBoxHeight = 40;
    const bonusBoxX = rightSideX + (rightSideWidth - bonusBoxWidth) / 2; // Centrar en el lado derecho
    const bonusBoxY = bonusTableEndY + 30;
    
    // Dibujar rectángulo para total bonificación
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(1);
    doc.rect(bonusBoxX, bonusBoxY, bonusBoxWidth, bonusBoxHeight);
    
    // Texto del total bonificación
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('TOTAL BONIFICACIÓN NO SALARIAL', bonusBoxX + (bonusBoxWidth / 2), bonusBoxY + 15, { align: 'center' });
    doc.setFontSize(14);
    doc.text(`${formatBs(totalBonusUSD)} $ = ${formatBs(parseFloat(totalBonusBs.replace(',', '.')))} Bs.`, bonusBoxX + (bonusBoxWidth / 2), bonusBoxY + 30, { align: 'center' });
    
    // Sección de firma con estilo profesional (igual que recibo de pago)
    const firmaYBonus = bonusBoxY + bonusBoxHeight + 30;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`RECIBI CONFORME: ${empleado.nombre}`, rightSideX + (rightSideWidth / 2), firmaYBonus, { align: 'center' });
    
    // Línea para firma separada y centrada
    doc.setLineWidth(0.5);
    doc.line(rightSideX + (rightSideWidth * 0.2), firmaYBonus + 30, rightSideX + (rightSideWidth * 0.8), firmaYBonus + 30);
    doc.setFontSize(8);
    doc.text(`Firma del Empleado`, rightSideX + (rightSideWidth / 2), firmaYBonus + 45, { align: 'center' });
  });
  return doc;
}
