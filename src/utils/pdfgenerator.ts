import _ from 'lodash';
import { PDFDocument, PDFPage, PageSizes, PrintScaling, rgb } from 'pdf-lib';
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
  const gap = 1;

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

  if (cropLines) {
    drawCropLines(page, cardWidth, cardHeight, gap);
  }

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
}

function drawCropLines(page: PDFPage, cardWidth: number, cardHeight: number, gap: number) {
  const artBox = page.getArtBox();
  const mediaBox = page.getMediaBox();
  const bottomEnd = mediaBox.y;
  const topEnd = mediaBox.y + mediaBox.height;
  const leftEnd = mediaBox.x;
  const rightEnd = mediaBox.x + mediaBox.width;

  for (let i = 0; i < 4; i++) {
    const xPos = artBox.x + (cardWidth + gap) * i - gap / 2;
    page.drawLine({
      start: { x: xPos, y: topEnd },
      end: { x: xPos, y: bottomEnd },
      thickness: 1,
      color: rgb(0, 0, 0),
      opacity: 0.5,
    });

    const yPos = artBox.y + (cardHeight + gap) * i - gap / 2;
    page.drawLine({
      start: { x: leftEnd, y: yPos },
      end: { x: rightEnd, y: yPos },
      thickness: 1,
      color: rgb(0, 0, 0),
      opacity: 0.5,
    });
  }
}
