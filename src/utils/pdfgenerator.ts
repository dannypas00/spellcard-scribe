import _ from 'lodash';
import { PDFDocument, PageSizes, PrintScaling, rgb } from 'pdf-lib';
import download from 'downloadjs';

export async function createPdf(cardImages: string[], cropLines: boolean) {
  const pdfDoc = await PDFDocument.create({});
  pdfDoc.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);

  for (const images of _.chunk(cardImages, 9)) {
    await createImagesPage(pdfDoc, images, cropLines);
  }

  const blob = await pdfDoc.save();

  download(blob, 'spellcards.pdf', 'application/octet-stream');
}

async function createImagesPage(pdfDoc: PDFDocument, cardImages: string[], cropLines: boolean) {
  const page = pdfDoc.addPage(PageSizes.A4);
  // In mm
  const a4Width = 210;
  const cardWidthMm = 63;
  const cardHeightMm = 90;
  // In px
  const pxPerMm = page.getWidth() / a4Width;
  const cardWidth = pxPerMm * cardWidthMm;
  const cardHeight = pxPerMm * cardHeightMm;
  const gap = 0.2 * pxPerMm;

  let artBox = page.getArtBox();
  const artBoxWidth = cardWidth * 3 + gap * 2;
  const artBoxHeight = cardHeight * 3 + gap * 2;
  page.setArtBox(
    (artBox.width - artBoxWidth) / 2,
    (artBox.height - artBoxHeight) / 2,
    artBoxWidth,
    artBoxHeight,
  );
  artBox = page.getArtBox();

  let i = 0;

  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      if (!cardImages[i]) break;

      const jpg = await pdfDoc.embedPng(cardImages[i] as string);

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

  if (!cropLines) {
    return;
  }

  const mediaBox = page.getMediaBox();
  const bottomEnd = mediaBox.y;
  const topEnd = mediaBox.y + mediaBox.height;
  const leftEnd = mediaBox.x;
  const rightEnd = mediaBox.x + mediaBox.width;

  // Top & bottom lines
  for (let x = 0; x < 4; x++) {
    const xPos = artBox.x + (cardWidth + gap) * x;
    // Bottom
    page.drawLine({
      start: { x: xPos, y: artBox.y },
      end: { x: xPos, y: bottomEnd },
      thickness: 1,
      color: rgb(0, 0, 0),
      opacity: 1,
    });
    // Top
    page.drawLine({
      start: { x: xPos, y: artBox.y + artBox.height },
      end: { x: xPos, y: topEnd },
      thickness: 1,
      color: rgb(0, 0, 0),
      opacity: 1,
    });
  }

  // Left & right lines
  for (let y = 0; y < 4; y++) {
    const yPos = artBox.y + (cardHeight + gap) * y;
    // Left
    page.drawLine({
      start: { x: artBox.x, y: yPos },
      end: { x: leftEnd, y: yPos },
      thickness: 1,
      color: rgb(0, 0, 0),
      opacity: 1,
    });
    // Right
    page.drawLine({
      start: { x: artBox.x + artBox.width, y: yPos },
      end: { x: rightEnd, y: yPos },
      thickness: 1,
      color: rgb(0, 0, 0),
      opacity: 0.5,
    });
  }
}
