// src/components/PreviewQuadrant.jsx

import { Paper } from "@mui/material";
import { useDroppable } from "@dnd-kit/core";

import useLabelStore from "../store/labelStore";
import UploadZone from "./UploadZone";
import SortablePreviewCard from "./SortablePreviewCard";

export default function PreviewQuadrant({ page, position, fileDragMode }) {
    const droppableId = `slot-${page}-${position}`;

    const { setNodeRef, isOver } = useDroppable({
        id: droppableId,
        data: {
            type: "slot",
            page,
            position,
        },
    });

    const label = useLabelStore((state) =>
        state.labels.find(
            (item) =>
                item.page === page &&
                item.position === position
        )
    );

    return (
        <Paper
            ref={setNodeRef}
            variant="outlined"
            sx={{
                width: "100%",
                height: "100%",
                border: "none",
                bgcolor: isOver ? "action.hover" : "none",
                overflow: "hidden",
            }}
        >
            {label ? (
                <SortablePreviewCard label={label} />
            ) : (
                <UploadZone
                    page={page}
                    position={position}
                    compact
                    disabled={fileDragMode === "bulk"}
                    highlightEnabled={fileDragMode === "single"}
                />
            )}
        </Paper>
    );
}