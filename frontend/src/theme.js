import { createTheme } from "@mui/material/styles";

// All colours and shapes live here, so the whole app looks the same.
const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#f5b82e", light: "#ffcb57", dark: "#d99c12", contrastText: "#1a1608" },
    error: { main: "#ff6f59" },
    background: {
      default: "#141413",
      paper: "#1e1d1b",
      raised: "#2a2825", // comment bubbles
      photo: "#0c0c0b", // empty space around a photo
    },
    text: { primary: "#f5f2ea", secondary: "#aca79b" },
    divider: "#3a3732",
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
