// src/theme.js

import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        mode: "light",

        primary: {
            main: "#2563eb",
            light: "#60a5fa",
            dark: "#1d4ed8",
        },

        secondary: {
            main: "#0f766e",
        },

        background: {
            default: "#f4f7fb",
            paper: "#ffffff",
        },

        text: {
            primary: "#0f172a",
            secondary: "#64748b",
        },

        divider: "#dbe3ef",
    },

    typography: {
        fontFamily: `"Inter", system-ui, sans-serif`,

        h6: {
            fontWeight: 700,
            letterSpacing: "-0.02em",
        },

        button: {
            fontWeight: 700,
            textTransform: "none",
        },

        caption: {
            fontFamily: `"IBM Plex Mono", monospace`,
            fontSize: "0.72rem",
        },
    },

    shape: {
        borderRadius: 6,
    },

    components: {
        MuiPaper: {
            styleOverrides: {
                root: {
                    border: "1px solid #dbe3ef",
                    backgroundImage: "none",
                },
            },
        },

        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 999,
                    paddingInline: 18,
                },
                containedPrimary: {
                    boxShadow:
                        "0 8px 18px rgba(37, 99, 235, 0.22)",
                },
            },
        },

        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 700,
                    borderRadius: 999,
                },
            },
        },

        MuiAppBar: {
            styleOverrides: {
                root: {
                    background:
                        "linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #38bdf8 100%)",
                    boxShadow:
                        "0 10px 30px rgba(37, 99, 235, 0.25)",
                },
            },
        },
    },
});

export default theme;