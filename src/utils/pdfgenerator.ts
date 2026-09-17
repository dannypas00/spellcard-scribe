import _ from 'lodash';
import { PDFDocument, PageSizes, PrintScaling } from 'pdf-lib';
import download from 'downloadjs';

export async function createPdf(cardImages: string[]) {
  const pdfDoc = await PDFDocument.create({});
  pdfDoc.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);

  console.log(pdfDoc.catalog.getOrCreateViewerPreferences().getPrintScaling());

  for (const images of _.chunk(cardImages, 9)) {
    await createImagesPage(pdfDoc, images);
  }

  const blob = await pdfDoc.save();

  download(blob, 'spellcards.pdf', 'application/octet-stream');
}

async function createImagesPage(pdfDoc: PDFDocument, cardImages: string[]) {
  const page = pdfDoc.addPage(PageSizes.A4);
  // In mm
  const a4Width = 210;
  const cardWidthMm = 63;
  const cardHeightMm = 90;
  // In px
  const pxPerMm = page.getWidth() / a4Width;
  const cardWidth = pxPerMm * cardWidthMm;
  const cardHeight = pxPerMm * cardHeightMm;
  const margin = 5 * pxPerMm;
  const gap = 0.2 * pxPerMm;

  let artBox = page.getArtBox();
  console.log(artBox, pxPerMm, margin);
  page.setArtBox(margin, margin, artBox.width - margin * 2, artBox.height - margin * 2);
  artBox = page.getArtBox();

  console.log('Page!');

  let i = 0;

  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      console.log(cardImages[i]);

      if (!cardImages[i]) break;

      const jpg = await pdfDoc.embedPng(cardImages[i]);

      const xPos = artBox.x + (cardWidth + gap) * x;
      const yPos = artBox.y + (cardHeight + gap) * y;

      page.drawImage(jpg, {
        x: xPos,
        y: yPos,
        width: cardWidth,
        height: cardHeight,
      });

      i++;
    }
  }
}
