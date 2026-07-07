// src/App.jsx

import { useRef, useState } from "react";

import {
    Container,
    Box,
    Divider,
} from "@mui/material";

import Toolbar from "./components/Toolbar";
import UploadZone from "./components/UploadZone";
import LabelGrid from "./components/LabelGrid";
import PagePreview from "./components/PagePreview";
import PrintDialog from "./components/PrintDialog";

import useLabelStore from "./store/labelStore";
import usePdfRenderer from "./hooks/usePdfRenderer";

import { generatePdf } from "./services/pdfGenerator";
import PagesPreview from "./components/PagesPreview";
import { Typography } from "@mui/material";
import { printPdf } from "./services/pdfGenerator";

export default function App() {
    const fileInputRef = useRef(null);

    const [activePage, setActivePage] = useState(0);

    const labels = useLabelStore((state) => state.labels);

    const pageCount = labels.length
        ? Math.max(...labels.map((label) => label.page)) + 1
        : 1;

    const addLabels = useLabelStore(
        (state) => state.addLabels
    );

    const clearLabels = useLabelStore(
        (state) => state.clearLabels
    );

    function handleClear() {
        clearLabels();
        setActivePage(0);
    }

    async function handlePrint() {
        await printPdf(labels);
    }

    const { renderFiles } = usePdfRenderer();

    /**
     * Trigger hidden file input
     */
    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    /**
     * Handle file selection
     */
    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files || []);

        if (!files.length) return;

        const labels = await renderFiles(files);

        addLabels(labels);

        // reset input so same file can be uploaded again
        e.target.value = "";
    };

    /**
     * Generate PDF (quick action, no dialog)
     */
    const handleGeneratePdf = async () => {
        const labels = useLabelStore.getState().labels;

        await generatePdf(labels);
    };

    return (
        <Box sx={{
            minHeight: "100vh",
            bgcolor: "background.default",
        }}>
            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                multiple
                hidden
                onChange={handleFileChange}
            />

            {/* Top Toolbar */}
            <Toolbar
                onUpload={handleUploadClick}
                onGeneratePdf={handleGeneratePdf}
                onPrint={handlePrint}
                onClear={handleClear}
            />

            <Box
                sx={{
                    height: "calc(100vh - 64px)",
                    display: "grid",
                    gridTemplateColumns: "1fr minmax(420px, 550px) 180px 1fr",
                    gridTemplateRows: "auto minmax(0, 1fr)",
                    columnGap: 3,
                    px: 3,
                    py: 3,
                    boxSizing: "border-box",
                    overflow: "hidden",
                }}
            >
                <Box />

                <Typography variant="h6">
                    Page {activePage + 1}
                </Typography>

                <Typography variant="h6">
                    Pages Used: {pageCount}
                </Typography>

                <Box />

                <Box />

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "flex-start",
                        minHeight: 0,
                        overflow: "hidden",
                    }}
                >
                    <PagePreview pageNumber={activePage} onSelectPage={setActivePage} />
                </Box>

                <Box
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        overflowY: "auto",
                        pr: 1,
                    }}
                >
                    <PagesPreview
                        activePage={activePage}
                        onSelectPage={setActivePage}
                        hideHeader
                    />
                </Box>

                <Box />
            </Box>
        </Box>
    );
}