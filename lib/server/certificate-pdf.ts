import "server-only";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

type CertificateData = {
  certificate_number: string;
  recipient_name: string;
  score: number;
  issued_at: Date | string;
};

export async function createCertificatePdf(
  certificate: CertificateData,
  template?: Uint8Array,
) {
  const root = process.cwd();
  const [templateBytes, regularFontBytes, boldFontBytes] = await Promise.all([
    template ?? readFile(join(root, "public", "certificates", "template.png")),
    readFile(join(root, "public", "fonts", "ccs-certificates", "DejaVuSerif.ttf")),
    readFile(join(root, "public", "fonts", "ccs-certificates", "DejaVuSerif-Bold.ttf")),
  ]);
  const document = await PDFDocument.create();
  document.registerFontkit(fontkit);
  document.setTitle(`CCS Edu Certificate ${certificate.certificate_number}`);
  document.setAuthor("CCS Edu");
  document.setSubject("CCS knowledge assessment completion");
  document.setCreator("CCS Edu");

  const background = await document.embedPng(templateBytes);
  const scale = 842 / Math.max(background.width, background.height);
  const pageWidth = background.width * scale;
  const pageHeight = background.height * scale;
  const page = document.addPage([pageWidth, pageHeight]);
  page.drawImage(background, { x: 0, y: 0, width: pageWidth, height: pageHeight });

  const regularFont = await document.embedFont(regularFontBytes, { subset: true });
  const boldFont = await document.embedFont(boldFontBytes, { subset: true });

  function drawCenteredText(
    text: string,
    font: typeof regularFont,
    maxSize: number,
    maxWidth: number,
    y: number,
    color: ReturnType<typeof rgb>,
  ) {
    const size = Math.min(maxSize, maxWidth / font.widthOfTextAtSize(text, 1));
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (pageWidth - textWidth) / 2,
      y,
      size,
      font,
      color,
    });
  }

  drawCenteredText(
    "CERTIFICATE OF COMPLETION",
    boldFont,
    17,
    pageWidth * 0.72,
    pageHeight * 0.72,
    rgb(0.06, 0.16, 0.28),
  );
  const nameMaxWidth = pageWidth * 0.68;
  drawCenteredText(
    certificate.recipient_name,
    boldFont,
    31,
    nameMaxWidth,
    pageHeight * 0.54,
    rgb(0.06, 0.16, 0.28),
  );
  drawCenteredText(
    "has successfully completed the CCS knowledge assessment",
    regularFont,
    13,
    pageWidth * 0.72,
    pageHeight * 0.38,
    rgb(0.18, 0.23, 0.29),
  );
  drawCenteredText(
    `with a score of ${certificate.score}%.`,
    regularFont,
    13,
    pageWidth * 0.72,
    pageHeight * 0.33,
    rgb(0.18, 0.23, 0.29),
  );

  const issuedAt = certificate.issued_at instanceof Date
    ? certificate.issued_at
    : new Date(certificate.issued_at);
  if (Number.isNaN(issuedAt.getTime())) {
    throw new Error("Certificate issue date is invalid.");
  }
  const issuedDate = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(issuedAt);
  drawCenteredText(
    `Certificate No. ${certificate.certificate_number}  |  Issued ${issuedDate}`,
    regularFont,
    9,
    pageWidth * 0.88,
    pageHeight * 0.055,
    rgb(0.25, 0.29, 0.33),
  );

  return document.save();
}
