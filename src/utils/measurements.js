/**
 * PDF uses "points" as its unit.
 * 1 inch = 72 points (standard PDF spec)
 */
export const DPI = 72;

export const PAGE_PREVIEW_WIDTH = 550;

export const PAGE_PREVIEW_HEIGHT =
    PAGE_PREVIEW_WIDTH *
    11 /
    8.5;

/**
 * Convert inches → PDF points
 */
export function inchesToPoints(inches) {
    return inches * DPI;
}

/**
 * Convert points → inches (for debugging / scaling logic)
 */
export function pointsToInches(points) {
    return points / DPI;
}

/**
 * Standard US Letter size: 8.5" x 11"
 */
export const PAGE_SIZE = {
    width: inchesToPoints(8.5),   // 612pt
    height: inchesToPoints(11),   // 792pt
};

/**
 * Shipping label size: 4.25" x 5.5"
 */
export const LABEL_SIZE = {
    width: inchesToPoints(4.25),  // 306pt
    height: inchesToPoints(5.5),  // 396pt
};

export const LABEL_PADDING = inchesToPoints(0.5);

/**
 * Quadrant layout for 4-up printing
 * (bottom-left origin system used by pdf-lib)
 */
export const QUADRANTS = [
    {
        x: 0,
        y: PAGE_SIZE.height / 2,
    },
    {
        x: PAGE_SIZE.width / 2,
        y: PAGE_SIZE.height / 2,
    },
    {
        x: 0,
        y: 0,
    },
    {
        x: PAGE_SIZE.width / 2,
        y: 0,
    },
];

/**
 * Safe margins (optional padding if printer needs buffer)
 */
export const MARGINS = {
    top: inchesToPoints(0.25),
    right: inchesToPoints(0.25),
    bottom: inchesToPoints(0.25),
    left: inchesToPoints(0.25),
};