// src/services/pdfGenerator.js

import { PDFDocument } from "pdf-lib";

import {
    PAGE_SIZE,
    LABEL_SIZE,
    QUADRANTS,
    LABEL_PADDING,
} from "../utils/measurements";

function getPageCount(labels) {
    if (!labels.length) return 0;

    return (
        Math.max(...labels.map((label) => label.page)) + 1
    );
}

async function drawLabel(pdfPage, label, pdfDoc) {
    if (!label || !label.canvas) return;

    const quadrant = QUADRANTS[label.position];

    if (!quadrant) return;

    const pngDataUrl = label.canvas.toDataURL("image/png");

    const pngBytes = await fetch(pngDataUrl).then((res) =>
        res.arrayBuffer()
    );

    const image = await pdfDoc.embedPng(pngBytes);

    const padding = LABEL_PADDING || 0;

    pdfPage.drawImage(image, {
        x: quadrant.x + padding,
        y: quadrant.y + padding,
        width: LABEL_SIZE.width - padding * 2,
        height: LABEL_SIZE.height - padding * 2,
    });
}

export async function printPdf(labels) {
    const pdfBytes = await generatePdf(labels);

    const blob = new Blob([pdfBytes], {
        type: "application/pdf",
    });

    const url = URL.createObjectURL(blob);

    const iframe = document.createElement("iframe");

    iframe.style.display = "none";
    iframe.src = url;

    document.body.appendChild(iframe);

    iframe.onload = () => {
        iframe.contentWindow.print();

        setTimeout(() => {
            document.body.removeChild(iframe);
            URL.revokeObjectURL(url);
        }, 1000);
    };
}

export async function generatePdf(labels = []) {
    if (!Array.isArray(labels) || labels.length === 0) {
        throw new Error("No labels provided for PDF generation");
    }

    const pdfDoc = await PDFDocument.create();

    const pageCount = getPageCount(labels);

    for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
        const pdfPage = pdfDoc.addPage([
            PAGE_SIZE.width,
            PAGE_SIZE.height,
        ]);

        const pageLabels = labels.filter(
            (label) => label.page === pageIndex
        );

        for (const label of pageLabels) {
            await drawLabel(pdfPage, label, pdfDoc);
        }
    }

    return await pdfDoc.save();
}