import PropTypes from "prop-types";

import {
    Card,
    CardContent,
    CardMedia,
    Typography,
    IconButton,
    Stack,
    Tooltip,
    Chip,
} from "@mui/material";

import RotateRightIcon from "@mui/icons-material/RotateRight";
import DeleteIcon from "@mui/icons-material/Delete";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";

import useLabelStore from "../store/labelStore";

import {
    useSortable,
} from "@dnd-kit/sortable";

import {
    CSS,
} from "@dnd-kit/utilities";

export default function LabelCard({ label }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({
        id: label.id,
    });

    const removeLabel = useLabelStore((state) => state.removeLabel);
    const rotateLabel = useLabelStore((state) => state.rotateLabel);

    const handleRotate = () => {
        rotateLabel(label.id);
    };

    const handleDelete = () => {
        removeLabel(label.id);
    };

    return (
        <Tooltip title="Drag to Reorder">
            {/* <DragIndicatorIcon
                            color="action"
                            {...listeners}
                            sx={{
                                cursor: "grab",
                            }}
                        /> */}
            <Card
                ref={setNodeRef}
                {...attributes}
                {...listeners}
                elevation={3}
                sx={{
                    width: 220,
                    userSelect: "none",
                    transform: CSS.Transform.toString(transform),
                    transition,
                    cursor: "grab",
                    "&:hover": {
                        boxShadow: 8,
                    },
                }}
            >
                <CardMedia
                    component="img"
                    image={label.thumbnail}
                    alt={label.fileName}
                    sx={{
                        height: 280,
                        objectFit: "contain",
                        backgroundColor: "#fafafa",
                        transform: `rotate(${label.rotation}deg)`,
                        transition: "transform .2s ease",
                        paddingBlock: 3,
                    }}
                />

                <CardContent>
                    <Typography
                        variant="subtitle2"
                        noWrap
                        title={label.fileName}
                    >
                        {label.fileName}
                    </Typography>

                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            mt: 1,
                            mb: 2,
                        }}
                    >
                        <Chip
                            size="small"
                            color="primary"
                            label={`Page ${label.page + 1}`}
                        />

                        <Chip
                            size="small"
                            color="secondary"
                            label={`Slot ${label.position + 1}`}
                        />
                    </Stack>

                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                    >


                        <Stack direction="row" spacing={1}>
                            {/* <Tooltip title="Rotate 90°">
                            <IconButton
                                color="primary"
                                onClick={handleRotate}
                            >
                                <RotateRightIcon />
                            </IconButton>
                        </Tooltip> */}

                            <Tooltip title="Remove Label">
                                <IconButton
                                    color="error"
                                    onClick={handleDelete}
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Stack>
                </CardContent>
            </Card>
        </Tooltip>

    );
}

LabelCard.propTypes = {
    label: PropTypes.shape({
        id: PropTypes.string.isRequired,
        fileName: PropTypes.string.isRequired,
        thumbnail: PropTypes.string.isRequired,
        rotation: PropTypes.number.isRequired,
        page: PropTypes.number.isRequired,
        position: PropTypes.number.isRequired,
    }).isRequired,
};