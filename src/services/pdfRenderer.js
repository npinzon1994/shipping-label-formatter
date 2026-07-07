// // src/services/pdfRenderer.js

// import * as pdfjsLib from "pdfjs-dist";

// /**
//  * Configure PDF.js worker (required for Vite)
//  * This prevents silent rendering failures.
//  */
// pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
//     "pdfjs-dist/build/pdf.worker.min.mjs",
//     import.meta.url
// ).toString();

// /**
//  * Default render scale for label extraction
//  * Higher = better quality thumbnails, slower render
//  */
// const DEFAULT_SCALE = 2.0;

// /**
//  * Load a PDF document from a File object
//  */
// export async function loadPdf(file) {
//     if (!file) {
//         throw new Error("No file provided to loadPdf");
//     }

//     const arrayBuffer = await file.arrayBuffer();

//     const pdf = await pdfjsLib.getDocument({
//         data: arrayBuffer,
//         useSystemFonts: true,
//     }).promise;

//     return pdf;
// }

// /**
//  * Get a specific page from a loaded PDF
//  */
// export async function getPdfPage(pdfDoc, pageNumber = 1) {
//     if (!pdfDoc) {
//         throw new Error("PDF document is required");
//     }

//     return await pdfDoc.getPage(pageNumber);
// }

// /**
//  * Render a PDF page into a canvas element
//  *
//  * This is the core rendering function used by the app.
//  */
// export async function renderPageToCanvas(page, scale = DEFAULT_SCALE) {
//     if (!page) {
//         throw new Error("PDF page is required for rendering");
//     }

//     const viewport = page.getViewport({ scale });

//     const canvas = document.createElement("canvas");
//     const ctx = canvas.getContext("2d");

//     canvas.width = viewport.width;
//     canvas.height = viewport.height;

//     //CROP HERE
//     console.log("CROPPING...");
//     // const croppedCanvas = autoCropLabel(canvas);
    

//     await page.render({
//         canvasContext: ctx,
//         viewport,
//     }).promise;

//     return canvas;
// }

// function getGrayscaleData(canvas) {
//     const ctx = canvas.getContext("2d", { willReadFrequently: true });

//     const imageData = ctx.getImageData(
//         0,
//         0,
//         canvas.width,
//         canvas.height
//     );

//     const { data } = imageData;

//     const gray = new Uint8ClampedArray(canvas.width * canvas.height);

//     for (let i = 0; i < data.length; i += 4) {
//         const r = data[i];
//         const g = data[i + 1];
//         const b = data[i + 2];

//         // luminance formula
//         gray[i / 4] =
//             0.299 * r + 0.587 * g + 0.114 * b;
//     }

//     return {
//         gray,
//         width: canvas.width,
//         height: canvas.height,
//     };
// }

// function sobelEdgeDetect(grayData) {
//     const { gray, width, height } = grayData;

//     const output = new Uint8ClampedArray(gray.length);

//     const gxKernel = [
//         -1, 0, 1,
//         -2, 0, 2,
//         -1, 0, 1,
//     ];

//     const gyKernel = [
//         -1, -2, -1,
//          0,  0,  0,
//          1,  2,  1,
//     ];

//     const getPixel = (x, y) =>
//         gray[y * width + x] || 0;

//     for (let y = 1; y < height - 1; y++) {
//         for (let x = 1; x < width - 1; x++) {
//             let gx = 0;
//             let gy = 0;

//             let i = 0;

//             for (let ky = -1; ky <= 1; ky++) {
//                 for (let kx = -1; kx <= 1; kx++) {
//                     const pixel = getPixel(x + kx, y + ky);

//                     gx += pixel * gxKernel[i];
//                     gy += pixel * gyKernel[i];

//                     i++;
//                 }
//             }

//             const magnitude = Math.sqrt(
//                 gx * gx + gy * gy
//             );

//             output[y * width + x] =
//                 magnitude > 50 ? 255 : 0;
//         }
//     }

//     return {
//         edges: output,
//         width,
//         height,
//     };
// }

// function findBoundingBox(edgeData) {
//     const { edges, width, height } = edgeData;

//     let minX = width;
//     let minY = height;
//     let maxX = 0;
//     let maxY = 0;

//     let found = false;

//     for (let y = 0; y < height; y++) {
//         for (let x = 0; x < width; x++) {
//             const i = y * width + x;

//             if (edges[i] === 255) {
//                 found = true;

//                 if (x < minX) minX = x;
//                 if (y < minY) minY = y;
//                 if (x > maxX) maxX = x;
//                 if (y > maxY) maxY = y;
//             }
//         }
//     }

//     if (!found) {
//         return null;
//     }

//     return {
//         x: minX,
//         y: minY,
//         width: maxX - minX,
//         height: maxY - minY,
//     };
// }

// function cropCanvas(canvas, box) {
//     const cropped = document.createElement("canvas");
//     const ctx = cropped.getContext("2d");

//     cropped.width = box.width;
//     cropped.height = box.height;

//     ctx.drawImage(
//         canvas,
//         box.x,
//         box.y,
//         box.width,
//         box.height,
//         0,
//         0,
//         box.width,
//         box.height
//     );

//     return cropped;
// }

// function autoCropLabel(canvas) {
//     const gray = getGrayscaleData(canvas);

//     const edges = sobelEdgeDetect(gray);

//     const box = findBoundingBox(edges);

//     if (!box) {
//         return canvas; // fallback: return full image
//     }

//     return cropCanvas(canvas, box);
// }

// /**
//  * Render first page of a PDF file (one label per file assumption)
//  */
// export async function renderPdfFileToCanvas(file, scale = DEFAULT_SCALE) {
//     const pdf = await loadPdf(file);

//     const page = await getPdfPage(pdf, 1);

//     const canvas = await renderPageToCanvas(page, scale);


//     return canvas;
// }

// /**
//  * Convert canvas → optimized thumbnail
//  */
// export function canvasToThumbnail(canvas) {
//     if (!canvas) return null;

//     return canvas.toDataURL("image/png");
// }

// /**
//  * Full pipeline:
//  * PDF file → canvas → thumbnail object
//  */
// export async function renderPdfToLabel(file, index = 0) {
//     const canvas = await renderPdfFileToCanvas(file);

//     const thumbnail = canvasToThumbnail(canvas);

//     return {
//         file,
//         fileName: file.name,
//         canvas,
//         thumbnail,
//         index,
//     };
// }

// /**
//  * Batch process multiple PDFs
//  */
// export async function renderMultiplePdfs(files = []) {
//     if (!Array.isArray(files)) {
//         return [];
//     }

//     const results = [];

//     for (let i = 0; i < files.length; i++) {
//         const file = files[i];

//         if (file.type !== "application/pdf") {
//             throw new Error(
//                 `Invalid file type: ${file.name}`
//             );
//         }

//         const label = await renderPdfToLabel(file, i);

//         results.push(label);
//     }

//     return results;
// }