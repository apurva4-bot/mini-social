import { createTheme } from "@mui/material/styles";

// All colours and shapes live here, so the whole app looks the same.
const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#1d6ff2", light: "#5c9dff", contrastText: "#ffffff" },
    error: { main: "#ff5c7a" },
    background: { default: "#0a0f1c", paper: "#0f1627" },
    text: { primary: "#f4f6fb", secondary: "#9aa5bd" },
    divider: "#24304a",
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Work Sans Variable", system-ui, sans-serif',
    h1: { fontSize: "1.6rem", fontWeight: 800 },
    h2: { fontSize: "1.2rem", fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { borderRadius: 20, backgroundImage: "none" } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999 } },
    },
  },
});

export default theme;
