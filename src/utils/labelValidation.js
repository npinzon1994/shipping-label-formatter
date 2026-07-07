import { LABEL_SIZE } from "./measurements";

const EXPECTED_RATIO =
    LABEL_SIZE.width / LABEL_SIZE.height;

export function validateLabelDimensions(canvas) {
    const actualRatio =
        canvas.width / canvas.height;

    const tolerance = 0.1;

    const isValid =
        Math.abs(actualRatio - EXPECTED_RATIO) <= tolerance;

    return {
        isValid,
        actualRatio,
        expectedRatio: EXPECTED_RATIO,
        width: canvas.width,
        height: canvas.height,
    };
}