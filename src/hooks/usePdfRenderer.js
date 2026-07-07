import { useCallback } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { degrees } from "pdf-lib";

// Required worker setup for Vite + PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
).toString();

/**
 * Converts a PDF file into a canvas (first page only)
 */
async function renderPdfToCanvas(file) {
    const arrayBuffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer,
    }).promise;

    const page = await pdf.getPage(1);

    const viewport = page.getViewport({ scale: 2.0 });

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({
        canvasContext: ctx,
        viewport,
    }).promise;

    const croppedCanvas = autoCropLabel(canvas);
    const normalizedCanvas = ensurePortrait(croppedCanvas);

    console.log(
        normalizedCanvas.width,
        normalizedCanvas.height
    );

    console.log(
        normalizedCanvas.width /
        normalizedCanvas.height
    );

    return normalizedCanvas;
}

function ensurePortrait(canvas) {
    if (canvas.height >= canvas.width) {
        return canvas;
    }

    const rotated = document.createElement("canvas");
    const ctx = rotated.getContext("2d");

    rotated.width = canvas.height;
    rotated.height = canvas.width;

    ctx.translate(rotated.width, 0);
    ctx.rotate(Math.PI / 2);

    ctx.drawImage(canvas, 0, 0);

    return rotated;
}

function rotateCanvas90(canvas) {
    const rotated = document.createElement("canvas");
    const ctx = rotated.getContext("2d");

    rotated.width = canvas.height;
    rotated.height = canvas.width;

    ctx.translate(rotated.width, 0);
    ctx.rotate(Math.PI / 2);

    ctx.drawImage(canvas, 0, 0);

    return rotated;
}

function getGrayscaleData(canvas) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const imageData = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
    );

    const { data } = imageData;

    const gray = new Uint8ClampedArray(canvas.width * canvas.height);

    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // luminance formula
        gray[i / 4] =
            0.299 * r + 0.587 * g + 0.114 * b;
    }

    return {
        gray,
        width: canvas.width,
        height: canvas.height,
    };
}

function sobelEdgeDetect(grayData) {
    const { gray, width, height } = grayData;

    const output = new Uint8ClampedArray(gray.length);

    const gxKernel = [
        -1, 0, 1,
        -2, 0, 2,
        -1, 0, 1,
    ];

    const gyKernel = [
        -1, -2, -1,
        0, 0, 0,
        1, 2, 1,
    ];

    const getPixel = (x, y) =>
        gray[y * width + x] || 0;

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            let gx = 0;
            let gy = 0;

            let i = 0;

            for (let ky = -1; ky <= 1; ky++) {
                for (let kx = -1; kx <= 1; kx++) {
                    const pixel = getPixel(x + kx, y + ky);

                    gx += pixel * gxKernel[i];
                    gy += pixel * gyKernel[i];

                    i++;
                }
            }

            const magnitude = Math.sqrt(
                gx * gx + gy * gy
            );

            output[y * width + x] =
                magnitude > 50 ? 255 : 0;
        }
    }

    return {
        edges: output,
        width,
        height,
    };
}

function findBoundingBox(edgeData) {
    const { edges, width, height } = edgeData;

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;

    let found = false;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = y * width + x;

            if (edges[i] === 255) {
                found = true;

                if (x < minX) minX = x;
                if (y < minY) minY = y;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
            }
        }
    }

    if (!found) {
        return null;
    }

    const padding = 12;

    return {
        x: Math.max(0, minX - padding),
        y: Math.max(0, minY - padding),

        width: Math.min(
            width,
            maxX - minX + padding * 2
        ),

        height: Math.min(
            height,
            maxY - minY + padding * 2
        ),
    };
}

function cropCanvas(canvas, box) {
    const cropped = document.createElement("canvas");
    const ctx = cropped.getContext("2d");

    cropped.width = box.width;
    cropped.height = box.height;

    ctx.drawImage(
        canvas,
        box.x,
        box.y,
        box.width,
        box.height,
        0,
        0,
        box.width,
        box.height
    );

    return cropped;
}

function autoCropLabel(canvas) {
    const gray = getGrayscaleData(canvas);

    const edges = sobelEdgeDetect(gray);

    const box = findBoundingBox(edges);

    if (!box) {
        return canvas; // fallback: return full image
    }

    return cropCanvas(canvas, box);
}

/**
 * Converts canvas into a lightweight thumbnail (data URL)
 */
function canvasToThumbnail(canvas) {
    return canvas.toDataURL("image/png"); //converts canvas to PNG image
}

/**
 * Normalize a label object for the app store
 */
function createLabelObject(file, canvas, index) {
    return {
        id: crypto.randomUUID(),

        file,
        fileName: file.name,

        aspectRatio: canvas.width / canvas.height,

        canvas,

        thumbnail: canvasToThumbnail(canvas),

        rotation: 0,

        // Layout metadata (set later by grid / pagination)
        page: Math.floor(index / 4),
        position: index % 4,
    };
}

/**
 * Hook: usePdfRenderer
 *
 * Exposes:
 * - renderFiles(files): converts PDFs → label objects
 */
export default function usePdfRenderer() {
    /**
     * Main entry point: batch process PDFs
     */
    const renderFiles = useCallback(async (files) => {
        if (!files || !files.length) return [];

        const results = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            // Basic validation
            if (file.type !== "application/pdf") {
                throw new Error(
                    `Invalid file type: ${file.name}`
                );
            }

            // Render PDF → canvas
            const canvas = await renderPdfToCanvas(file);

            // Normalize into label object
            const label = createLabelObject(file, canvas, i);

            results.push(label);
        }

        return results;
    }, []);

    return {
        renderFiles,
    };
}