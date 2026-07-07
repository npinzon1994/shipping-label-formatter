import { useState } from "react";
import PropTypes from "prop-types";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    CircularProgress,
    Alert,
    Stack,
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import CancelIcon from "@mui/icons-material/Cancel";

import useLabelStore from "../store/labelStore";
import { generatePdf } from "../services/pdfGenerator";

export default function PrintDialog({
    open,
    onClose,
}) {
    const labels = useLabelStore((state) => state.labels);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handlePrint = async () => {
        setLoading(true);
        setError("");

        try {
            if (!labels.length) {
                throw new Error("No labels available to print.");
            }

            // Generate final printable PDF
            const pdfBytes = await generatePdf(labels);

            // Create blob
            const blob = new Blob([pdfBytes], {
                type: "application/pdf",
            });

            const url = URL.createObjectURL(blob);

            // Open PDF in new tab
            const printWindow = window.open(url);

            if (!printWindow) {
                throw new Error(
                    "Popup blocked. Please allow popups for printing."
                );
            }

            // Give browser time to load PDF before printing
            printWindow.onload = () => {
                printWindow.focus();
                printWindow.print();
            };
        } catch (err) {
            console.error(err);
            setError(
                err.message ||
                    "Failed to generate printable PDF."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            setError("");
            onClose();
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>
                Print Shipping Labels
            </DialogTitle>

            <DialogContent dividers>
                <Stack spacing={2}>
                    <Typography>
                        You are about to generate a printable
                        PDF containing:
                    </Typography>

                    <Typography variant="h6">
                        {labels.length} Label
                        {labels.length === 1 ? "" : "s"}
                    </Typography>

                    <Typography color="text.secondary">
                        Each page will contain 4 labels
                        arranged in a 2×2 grid (8.5" × 11").
                    </Typography>

                    {loading && (
                        <Stack
                            direction="row"
                            spacing={2}
                            alignItems="center"
                        >
                            <CircularProgress size={20} />
                            <Typography>
                                Generating PDF...
                            </Typography>
                        </Stack>
                    )}

                    {error && (
                        <Alert severity="error">
                            {error}
                        </Alert>
                    )}
                </Stack>
            </DialogContent>

            <DialogActions>
                <Button
                    startIcon={<CancelIcon />}
                    onClick={handleClose}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<PrintIcon />}
                    onClick={handlePrint}
                    disabled={loading || !labels.length}
                >
                    Print
                </Button>
            </DialogActions>
        </Dialog>
    );
}

PrintDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};