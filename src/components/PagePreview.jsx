// src/components/PagePreview.jsx

import { Box, Paper, Typography, CircularProgress } from "@mui/material";
import { useCallback, useState } from "react";

import {
    DndContext,
    DragOverlay,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from "@dnd-kit/core";

import {
    SortableContext,
    rectSortingStrategy,
} from "@dnd-kit/sortable";

import useLabelStore from "../store/labelStore";
import PreviewQuadrant from "./PreviewQuadrant";
import SortablePreviewCard from "./SortablePreviewCard";
import usePdfRenderer from "../hooks/usePdfRenderer";
import { PAGE_PREVIEW_HEIGHT, PAGE_PREVIEW_WIDTH } from "../utils/measurements";

function getDraggedFileCount(event) {
    const items = event.dataTransfer?.items;

    if (items?.length) {
        return Array.from(items).filter(
            (item) => item.kind === "file"
        ).length;
    }

    return event.dataTransfer?.files?.length || 0;
}

export default function PagePreview({ pageNumber = 0, onSelectPage }) {
    const labels = useLabelStore((state) => state.labels);
    const swapLabels = useLabelStore((state) => state.swapLabels);
    const moveLabelToSlot = useLabelStore((state) => state.moveLabelToSlot);
    const addLabelsToPage = useLabelStore((state) => state.addLabelsToPage);

    const { renderFiles } = usePdfRenderer();

    const [activeId, setActiveId] = useState(null);
    const [bulkUploading, setBulkUploading] = useState(false);

    const pageLabels = labels.filter(
        (label) => label.page === pageNumber
    );

    const activeLabel = labels.find(
        (label) => label.id === activeId
    );

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    const [fileDragMode, setFileDragMode] = useState(null);

    function getDraggedFileCount(event) {
        const items = event.dataTransfer?.items;

        if (items?.length) {
            return Array.from(items).filter(
                (item) => item.kind === "file"
            ).length;
        }

        return event.dataTransfer?.files?.length || 0;
    }

    function handlePageDragOverCapture(event) {
        const fileCount = getDraggedFileCount(event);

        if (fileCount > 1) {
            event.preventDefault();
            event.stopPropagation();
            setFileDragMode("bulk");
            return;
        }

        if (fileCount === 1) {
            setFileDragMode("single");
            return;
        }

        setFileDragMode(null);
    }

    function handleDragStart({ active }) {
        setActiveId(active.id);
    }

    function handleDragEnd({ active, over }) {
        setActiveId(null);

        if (!over) return;
        if (active.id === over.id) return;

        const overData = over.data.current;

        if (overData?.type === "slot") {
            const targetLabel = labels.find(
                (label) =>
                    label.page === overData.page &&
                    label.position === overData.position
            );

            if (targetLabel) {
                swapLabels(active.id, targetLabel.id);
            } else {
                moveLabelToSlot(
                    active.id,
                    overData.page,
                    overData.position
                );
            }

            return;
        }

        swapLabels(active.id, over.id);
    }

    function handleDragCancel() {
        setActiveId(null);
    }

    async function handlePageDropCapture(event) {
        const fileCount = getDraggedFileCount(event);

        if (fileCount <= 1) {
            setFileDragMode(null);
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const files = Array.from(event.dataTransfer.files).filter(
            (file) => file.type === "application/pdf"
        );

        if (!files.length) {
            setFileDragMode(null);
            return;
        }

        setBulkUploading(true);

        try {
            const existingOnPage = labels.filter(
                (label) => label.page === pageNumber
            ).length;

            const newLabels = await renderFiles(files);

            addLabelsToPage(newLabels, pageNumber);

            const totalAfterUpload =
                existingOnPage + newLabels.length;

            const lastUsedPage =
                pageNumber +
                Math.floor((totalAfterUpload - 1) / 4);

            const nextPage =
                totalAfterUpload % 4 === 0
                    ? lastUsedPage + 1
                    : lastUsedPage;

            onSelectPage(nextPage);
        } finally {
            setBulkUploading(false);
            setFileDragMode(null);
        }
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
        >
            <SortableContext
                items={pageLabels.map((label) => label.id)}
                strategy={rectSortingStrategy}
            >
                <Box>

                    <Box
                        sx={{ position: "relative", width: PAGE_PREVIEW_WIDTH, height: PAGE_PREVIEW_HEIGHT }}
                        onDragOverCapture={handlePageDragOverCapture}
                        onDropCapture={handlePageDropCapture}
                        onDragLeaveCapture={() => setFileDragMode(null)}
                    >
                        <Paper
                            elevation={5}
                            sx={{
                                width: "100%",
                                aspectRatio: "8.5 / 11",
                                p: 1.5,
                                boxSizing: "border-box",
                                bgcolor: "white",
                                border: "1px solid",
                                borderColor: "divider",
                                boxShadow:
                                    "0 18px 45px rgba(15, 23, 42, 0.12)",
                            }}
                        >
                            <Box
                                sx={{
                                    width: "100%",
                                    height: "100%",
                                    display: "grid",
                                    gridTemplateColumns: "repeat(2, 1fr)",
                                    gridTemplateRows: "repeat(2, 1fr)",
                                    gap: 1.5,
                                }}
                            >
                                {[0, 1, 2, 3].map((position) => (
                                    <PreviewQuadrant
                                        key={position}
                                        page={pageNumber}
                                        position={position}
                                        fileDragMode={fileDragMode}
                                    />
                                ))}
                            </Box>
                        </Paper>

                        {(fileDragMode === "bulk" || bulkUploading) && (
                            <Box
                                sx={{
                                    position: "absolute",
                                    inset: 0,
                                    zIndex: 20,
                                    border: "3px dashed",
                                    borderColor: "primary.main",
                                    borderRadius: 1,
                                    bgcolor: "rgba(25, 118, 210, 0.12)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    pointerEvents: "none",
                                }}
                            >
                                {bulkUploading ? (
                                    <CircularProgress />
                                ) : (
                                    <Typography
                                        variant="h6"
                                        color="primary"
                                        sx={{
                                            bgcolor: "background.paper",
                                            px: 2,
                                            py: 1,
                                            borderRadius: 1,
                                        }}
                                    >
                                        Drop PDFs to fill this page
                                    </Typography>
                                )}
                            </Box>
                        )}
                    </Box>
                </Box>
            </SortableContext>

            <DragOverlay>
                {activeLabel ? (
                    <Box
                        sx={{
                            width: 240,
                            aspectRatio:
                                activeLabel.aspectRatio || "4.25 / 5.5",
                        }}
                    >
                        <SortablePreviewCard
                            label={activeLabel}
                            isOverlay
                        />
                    </Box>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}