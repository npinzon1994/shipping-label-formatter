// src/components/PagesPreview.jsx

import { Box, Paper, Typography } from "@mui/material";
import useLabelStore from "../store/labelStore";
import { PAGE_PREVIEW_HEIGHT } from "../utils/measurements";

function getPageCount(labels) {
    if (!labels.length) return 1;

    const maxPage = Math.max(
        ...labels.map((label) => label.page)
    );

    const labelsOnLastPage = labels.filter(
        (label) => label.page === maxPage
    ).length;

    const isLastPageFull = labelsOnLastPage === 4;

    return isLastPageFull
        ? maxPage + 2
        : maxPage + 1;
}

export default function PagesPreview({
    activePage,
    onSelectPage,
}) {
    const labels = useLabelStore((state) => state.labels);

    const pageCount = getPageCount(labels);

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                height: PAGE_PREVIEW_HEIGHT,
            }}
        >
            {Array.from(
                { length: pageCount },
                (_, pageIndex) => {
                    const pageLabels = labels.filter(
                        (label) =>
                            label.page === pageIndex
                    );

                    return (
                        <Paper
                            key={pageIndex}
                            onClick={() =>
                                onSelectPage(pageIndex)
                            }
                            elevation={
                                activePage === pageIndex
                                    ? 6
                                    : 2
                            }
                            sx={{
                                width: "60%",
                                mx: "auto",
                                p: 1,
                                cursor: "pointer",
                                border: "2px solid",
                                borderColor:
                                    activePage === pageIndex
                                        ? "primary.main"
                                        : "transparent",
                            }}
                        >
                            <Typography
                                variant="body2"
                                sx={{ mb: 1 }}
                            >
                                Page {pageIndex + 1}
                            </Typography>

                            <Box
                                sx={{
                                    aspectRatio: "8.5 / 11",
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(2, 1fr)",
                                    gridTemplateRows:
                                        "repeat(2, 1fr)",
                                    gap: 0.5,
                                    bgcolor: "#eee",
                                    p: 0.5,
                                }}
                            >
                                {[0, 1, 2, 3].map(
                                    (position) => {
                                        const label =
                                            pageLabels.find(
                                                (l) =>
                                                    l.position ===
                                                    position
                                            );

                                        return (
                                            <Box
                                                key={position}
                                                sx={{
                                                    bgcolor:
                                                        "white",
                                                    overflow:
                                                        "hidden",
                                                }}
                                            >
                                                {label && (
                                                    <Box
                                                        component="img"
                                                        src={
                                                            label.thumbnail
                                                        }
                                                        alt={
                                                            label.fileName
                                                        }
                                                        sx={{
                                                            width:
                                                                "100%",
                                                            height:
                                                                "100%",
                                                            objectFit:
                                                                "contain",
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                        );
                                    }
                                )}
                            </Box>
                        </Paper>
                    );
                }
            )}
        </Box>
    );
}