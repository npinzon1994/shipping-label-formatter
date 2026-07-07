import PropTypes from "prop-types";

import {
    AppBar,
    Toolbar as MuiToolbar,
    Typography,
    Button,
    Chip,
    Stack,
} from "@mui/material";

import UploadFileIcon from "@mui/icons-material/UploadFile";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import PrintIcon from "@mui/icons-material/Print";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";

import useLabelStore from "../store/labelStore";

export default function Toolbar({
    onUpload,
    onGeneratePdf,
    onPrint,
    onClear
}) {
    const labels = useLabelStore((state) => state.labels);
    const clearLabels = useLabelStore((state) => state.clearLabels);

    const hasLabels = labels.length > 0;

    return (
        <AppBar position="static" elevation={2}>
            <MuiToolbar
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                    flexWrap: "wrap",
                }}
            >
                <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                >
                    <Typography variant="h6">
                        Shipping Label Printer
                    </Typography>

                    <Chip
                        color="secondary"
                        label={`${labels.length} Label${labels.length === 1 ? "" : "s"
                            }`}
                    />
                </Stack>

                <Stack
                    direction="row"
                    spacing={2}
                    flexWrap="wrap"
                >
                    <Button
                        variant="contained"
                        startIcon={<UploadFileIcon />}
                        onClick={onUpload}
                    >
                        Upload
                    </Button>

                    {/* <Button
                        variant="contained"
                        color="success"
                        startIcon={<PictureAsPdfIcon />}
                        onClick={onGeneratePdf}
                        disabled={!hasLabels}
                    >
                        Generate PDF
                    </Button> */}

                    <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<PrintIcon />}
                        onClick={onPrint}
                        disabled={!hasLabels}
                    >
                        Print
                    </Button>

                    <Button
                        variant="contained"
                        color="error"
                        startIcon={<DeleteSweepIcon />}
                        onClick={onClear}
                        disabled={!hasLabels}
                    >
                        Clear
                    </Button>
                </Stack>
            </MuiToolbar>
        </AppBar>
    );
}

Toolbar.propTypes = {
    onUpload: PropTypes.func.isRequired,
    onGeneratePdf: PropTypes.func.isRequired,
    onPrint: PropTypes.func.isRequired,
    onClear: PropTypes.func.isRequired,
};