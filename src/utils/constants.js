// src/utils/constants.js

import { inchesToPoints } from "./measurements";

/**
 * App identity
 */
export const APP_NAME = "Shipping Label Sheet Creator";

/**
 * Layout configuration
 * These MUST stay in sync with pagination logic and PDF generator
 */
export const LABELS_PER_PAGE = 4;
export const GRID_COLUMNS = 2;
export const GRID_ROWS = 2;

/**
 * UI layout behavior
 */
export const UI = {
    GRID_GAP: 16,
    CARD_WIDTH: 220,
    PREVIEW_SCALE: 0.8,
};

/**
 * Drag and drop behavior
 */
export const DND = {
    ACTIVATION_DISTANCE: 8,
};

/**
 * Paper sizes (in PDF points via measurement conversion)
 * These mirror US Letter format (8.5 x 11 inches)
 */
export const PAGE = {
    WIDTH: inchesToPoints(8.5),  // 612
    HEIGHT: inchesToPoints(11),  // 792
};

/**
 * Label size (must match shipping label specs exactly)
 * 4.25 x 5.5 inches
 */
export const LABEL = {
    WIDTH: inchesToPoints(4.25),  // 306
    HEIGHT: inchesToPoints(5.5),  // 396
};

/**
 * Quadrant positions for 2x2 layout
 * Origin: bottom-left (PDF coordinate system)
 */
export const QUADRANTS = [
    // Top-left
    {
        x: 0,
        y: PAGE.HEIGHT / 2,
    },

    // Top-right
    {
        x: PAGE.WIDTH / 2,
        y: PAGE.HEIGHT / 2,
    },

    // Bottom-left
    {
        x: 0,
        y: 0,
    },

    // Bottom-right
    {
        x: PAGE.WIDTH / 2,
        y: 0,
    },
];

/**
 * Rotation steps allowed (degrees)
 */
export const ROTATION = {
    STEP: 90,
    MAX: 360,
};

/**
 * File validation rules
 */
export const FILES = {
    ACCEPTED_TYPES: ["application/pdf"],
    MAX_SIZE_MB: 25,
};

/**
 * Error messages
 */
export const ERRORS = {
    INVALID_FILE_TYPE: "Only PDF files are allowed.",
    FILE_TOO_LARGE: "File exceeds maximum size limit.",
    PDF_RENDER_FAILED: "Failed to render PDF.",
    NO_LABELS: "No labels available.",
};