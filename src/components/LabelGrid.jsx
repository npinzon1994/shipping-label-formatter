import {
    DndContext,
    closestCenter,
    PointerSensor,
    useSensor,
    useSensors,
} from "@dnd-kit/core";

import {
    SortableContext,
    rectSortingStrategy,
    arrayMove,
} from "@dnd-kit/sortable";

import {
    Grid,
    Paper,
    Typography,
    Box,
} from "@mui/material";

import LabelCard from "./LabelCard";

import useLabelStore from "../store/labelStore";

export default function LabelGrid() {
    const labels = useLabelStore((state) => state.labels);
    const setLabels = useLabelStore((state) => state.setLabels);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    function handleDragEnd(event) {
        const { active, over } = event;

        if (!over) return;

        if (active.id === over.id) return;

        const oldIndex = labels.findIndex(
            (label) => label.id === active.id
        );

        const newIndex = labels.findIndex(
            (label) => label.id === over.id
        );

        const reordered = arrayMove(
            labels,
            oldIndex,
            newIndex
        );

        const updated = reordered.map((label, index) => ({
            ...label,
            page: Math.floor(index / 4),
            position: index % 4,
        }));

        setLabels(updated);
    }

    if (!labels.length) {
        return (
            <Paper
                elevation={2}
                sx={{
                    p: 5,
                    textAlign: "center",
                }}
            >
                <Typography variant="h6">
                    No Labels Uploaded
                </Typography>

                <Typography
                    color="text.secondary"
                    sx={{ mt: 1 }}
                >
                    Upload one or more shipping labels
                    to begin.
                </Typography>
            </Paper>
        );
    }

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
            <SortableContext
                items={labels.map((label) => label.id)}
                strategy={rectSortingStrategy}
            >
                <Grid container spacing={2}>
                    {labels.map((label) => (
                        <Grid
                            item
                            xs={12}
                            sm={6}
                            md={4}
                            lg={3}
                            key={label.id}
                        >
                            <Box>
                                <LabelCard label={label} />
                            </Box>
                        </Grid>
                    ))}
                </Grid>
            </SortableContext>
        </DndContext>
    );
}