/**
 * Split an array into chunks of a given size.
 *
 * Example:
 * chunk([1,2,3,4,5], 2)
 * → [[1,2],[3,4],[5]]
 */
export function chunkArray(array, size) {
    if (!Array.isArray(array)) {
        throw new Error("chunkArray expects an array");
    }

    if (size <= 0) {
        throw new Error("chunk size must be greater than 0");
    }

    const result = [];

    for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
    }

    return result;
}

/**
 * Convert labels into pages of 4 (2x2 layout per page)
 *
 * This matches the print layout:
 * ┌──────┬──────┐
 * │  1   │  2   │
 * ├──────┼──────┤
 * │  3   │  4   │
 * └──────┴──────┘
 */
export function paginateLabels(labels, perPage = 4) {
    if (!Array.isArray(labels)) {
        return [];
    }

    const pages = chunkArray(labels, perPage);

    /**
     * Ensure every page always has exactly 4 slots.
     * Missing slots are filled with null so UI/layout stays stable.
     */
    return pages.map((page) => {
        const padded = [...page];

        while (padded.length < perPage) {
            padded.push(null);
        }

        return padded;
    });
}

/**
 * Get total number of pages from label list
 */
export function getPageCount(labels, perPage = 4) {
    if (!Array.isArray(labels)) return 0;

    return Math.ceil(labels.length / perPage);
}

/**
 * Flatten pages back into a single array (useful for saving order)
 */
export function flattenPages(pages) {
    if (!Array.isArray(pages)) return [];

    return pages.reduce((acc, page) => {
        if (Array.isArray(page)) {
            return acc.concat(page.filter(Boolean));
        }
        return acc;
    }, []);
}