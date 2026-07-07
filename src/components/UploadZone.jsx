// src/components/UploadZone.jsx

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";

import {
    Box,
    Typography,
    CircularProgress,
    Alert,
} from "@mui/material";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";

import usePdfRenderer from "../hooks/usePdfRenderer";
import useLabelStore from "../store/labelStore";

export default function UploadZone({
    page = null,
    position = null,
    pageOnly = false,
    compact = false,
    disabled = false,
    highlightEnabled = true,
}) {
    const { renderFiles } = usePdfRenderer();

    const addLabels = useLabelStore((state) => state.addLabels);
    const addLabelToSlot = useLabelStore((state) => state.addLabelToSlot);
    const addLabelsToPage = useLabelStore((state) => state.addLabelsToPage);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const onDrop = useCallback(
        async (acceptedFiles) => {
            setError("");

            if (!acceptedFiles.length) return;

            setLoading(true);

            try {
                const labels = await renderFiles(acceptedFiles);

                const isSlotUpload =
                    page !== null &&
                    position !== null &&
                    !pageOnly;

                const isPageUpload =
                    page !== null &&
                    pageOnly;

                if (isPageUpload) {
                    addLabelsToPage(labels, page);
                } else if (isSlotUpload) {
                    addLabelToSlot(labels[0], page, position);
                } else {
                    addLabels(labels);
                }
            } catch (err) {
                console.error(err);
                setError(
                    err.message ||
                    "Failed to process PDF."
                );
            } finally {
                setLoading(false);
            }
        },
        [
            renderFiles,
            addLabels,
            addLabelToSlot,
            addLabelsToPage,
            page,
            position,
            pageOnly,
        ]
    );

    const { getRootProps, getInputProps, isDragActive } =
        useDropzone({
            onDrop,
            disabled,
            multiple: pageOnly || page === null,
            accept: {
                "application/pdf": [".pdf"],
            },
        });

    const shouldHighlight =
        highlightEnabled && isDragActive;



    return (
        <Box
            {...getRootProps()}
            sx={{
                width: "100%",
                height: "100%",
                minHeight: compact ? 120 : 240,
                border: "2px dashed",
                borderColor: shouldHighlight
                    ? "primary.main"
                    : "divider",
                borderRadius: 2,
                bgcolor: shouldHighlight
                    ? "action.hover"
                    : "background.default",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                p: compact ? 1.5 : 4,
                cursor: "pointer",
                boxSizing: "border-box",
            }}
        >
            <input {...getInputProps()} />

            <CloudUploadIcon
                color="primary"
                sx={{
                    fontSize: compact ? 32 : 56,
                    mb: 1,
                }}
            />

            <Typography variant={compact ? "body2" : "h6"}>
                {compact
                    ? "Drop PDF here"
                    : pageOnly
                        ? "Drop PDFs onto this page"
                        : "Upload Shipping Labels"}
            </Typography>

            {!compact && (
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                >
                    {pageOnly
                        ? "Multiple PDFs will fill empty quadrants in order."
                        : "Upload one PDF per shipping label."}
                </Typography>
            )}

            {loading && (
                <CircularProgress
                    size={compact ? 18 : 24}
                    sx={{ mt: 2 }}
                />
            )}

            {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                </Alert>
            )}
        </Box>
    );
}