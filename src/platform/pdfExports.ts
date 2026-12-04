import { isNativeApp, saveAndShareFile } from './native';

/** Save a jsPDF document: normal download in a browser, Save/Share sheet in the mobile app. */
export async function savePdfDocument(doc: any, filename: string): Promise<void> {
  if (!isNativeApp()) {
    doc.save(filename);
    return;
  }
  const dataUri: string = doc.output('datauristring');
  await saveAndShareFile(filename, dataUri.substring(dataUri.indexOf('base64,') + 7), filename);
}

/**
 * Mobile-app replacement for window.print(): photographs the on-screen element exactly as it
 * looks (so the PDF matches the design) and saves/shares it as a multi-page A4 PDF.
 */
export async function shareElementAsPdf(elementId: string, filename: string): Promise<boolean> {
  const el = document.getElementById(elementId);
  if (!el) return false;
  const html2canvas = (await import('html2canvas')).default;
  const { jsPDF } = await import('jspdf');
  const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgW = pageW;
  const imgH = (canvas.height * imgW) / canvas.width;
  const img = canvas.toDataURL('image/jpeg', 0.92);
  let y = 0;
  pdf.addImage(img, 'JPEG', 0, y, imgW, imgH);
  while (imgH + y > pageH) {
    y -= pageH;
    pdf.addPage();
    pdf.addImage(img, 'JPEG', 0, y, imgW, imgH);
    if (y < -imgH) break;
  }
  await savePdfDocument(pdf, filename);
  return true;
}
