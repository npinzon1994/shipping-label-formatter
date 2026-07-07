import { LABEL_SIZE } from "../utils/measurements";

/**
 * Default label shape used across the entire application.
 * This ensures consistency between renderer, store, and generator.
 */
export function createBaseLabel({
    id,
    file,
    fileName,
    canvas,
    thumbnail,
    index,
}) {
    return {
        id: id || crypto.randomUUID(),

        file,
        fileName: fileName || file?.name || "unknown.pdf",

        canvas: canvas || null,

        thumbnail: thumbnail || null,

        rotation: 0,

        // Layout metadata (assigned during grid/pagination)
        page: Math.floor(index / 4),
        position: index % 4,

        // Physical metadata (used by PDF generator)
        width: LABEL_SIZE.width,
        height: LABEL_SIZE.height,

        // UI state
        selected: false,
        locked: false,
    };
}

/**
 * Normalize a single label coming from PDF renderer
 */
export function normalizeLabel(rawLabel, index = 0) {
    if (!rawLabel) {
        throw new Error("Cannot normalize undefined label");
    }

    return createBaseLabel({
        id: rawLabel.id,
        file: rawLabel.file,
        fileName: rawLabel.fileName,
        canvas: rawLabel.canvas,
        thumbnail: rawLabel.thumbnail,
        index,
    });
}

/**
 * Normalize multiple labels from upload/render pipeline
 */
export function normalizeLabels(rawLabels = []) {
    if (!Array.isArray(rawLabels)) {
        return [];
    }

    return rawLabels.map((label, index) =>
        normalizeLabel(label, index)
    );
}

/**
 * Recalculate layout metadata after reordering (critical for drag & drop)
 *
 * Ensures:
 * - page index is always correct
 * - position resets every 4 items
 */
export function reindexLabels(labels = []) {
    if (!Array.isArray(labels)) {
        return [];
    }

    return labels.map((label, index) => ({
        ...label,

        page: Math.floor(index / 4),

        position: index % 4,
    }));
}

/**
 * Prepare labels for PDF generation
 *
 * This strips UI-only fields and ensures clean output.
 */
export function prepareLabelsForExport(labels = []) {
    if (!Array.isArray(labels)) {
        return [];
    }

    return labels.map((label) => ({
        id: label.id,
        fileName: label.fileName,
        canvas: label.canvas,
        rotation: label.rotation,
        page: label.page,
        position: label.position,
        width: label.width,
        height: label.height,
    }));
}