import { Paper } from "@mui/material";

import { useSortable } from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

export default function SortablePreviewCard({
    label,
    isOverlay = false,
}) {
    const sortable = useSortable({
        id: label.id,
        disabled: isOverlay,
    });

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = sortable

    return (
        <Paper
            ref={isOverlay ? null : setNodeRef}
            {...(!isOverlay ? attributes : {})}
            {...(!isOverlay ? listeners : {})}
            elevation={isDragging || isOverlay ? 12 : 2}
            sx={(theme) => ({
                width: "100%",
                height: "100%",
                overflow: "hidden",
                borderRadius: `${theme.shape.borderRadius * 2}px`,
                justifyContent: "center",
                cursor: isOverlay ? "grabbing" : "grab",
                userSelect: "none",
                touchAction: "none",
                opacity: isDragging ? 0.35 : 1,
                bgcolor: isDragging || isOverlay ? "#E3F2FD" : "white",
                transform: isOverlay
                    ? undefined
                    : CSS.Transform.toString(transform),
                transition,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                p: 1.25,
                boxSizing: "border-box",
            })}
        >
            <img
                src={label.thumbnail}
                alt={label.fileName}
                draggable={false}
                style={{
                    display: "block",
                    maxWidth: "100%",
                    maxHeight: "100%",
                    width: "auto",
                    height: "auto",
                    objectFit: "contain",
                    pointerEvents: "none",
                }}
            />
        </Paper>
    );
}