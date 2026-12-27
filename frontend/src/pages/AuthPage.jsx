import HideIcon from "@mui/icons-material/VisibilityOff";
import ShowIcon from "@mui/icons-material/Visibility";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { login, signup } from "../api";
import { useAuth } from "../context/AuthContext";

// One page for both login and signup, because they are almost the same.
export default function AuthPage({ isSignup = false }) {
  const { user, startSession } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  // Already logged in, so go to the feed.
  if (user) return <Navigate to="/" replace />;

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSending(true);
    try {
      startSession(await (isSignup ? signup(form) : login(form)));
    } catch (err) {
      setError(err.message);
      setIsSending(false);
    }
  };

  const buttonText = isSignup ? "Sign up" : "Log in";

  return (
    <Box component="main" sx={{ minHeight: "100dvh", display: "grid", placeItems: "center", p: 2 }}>
      <Card component="form" onSubmit={submit} sx={{ width: "100%", maxWidth: 420, p: { xs: 2.5, sm: 4 } }}>
        <Stack spacing={2}>
          <div>
            <Typography variant="h1">{isSignup ? "Create your account" : "Welcome back"}</Typography>
            <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
              {isSignup ? "Share posts, photos and comments." : "Log in to post, like and comment."}
            </Typography>
          </div>

          {error && <Alert severity="error">{error}</Alert>}

          {isSignup && (
            <TextField
              label="Username"
              name="username"
              value={form.username}
              onChange={updateField}
              helperText="3 to 20 letters, numbers or _"
              autoComplete="username"
              required
            />
          )}
          <TextField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={updateField}
            autoComplete="email"
            required
          />
          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={updateField}
            helperText={isSignup ? "At least 6 characters" : ""}
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <HideIcon /> : <ShowIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button type="submit" variant="contained" size="large" disabled={isSending}>
            {isSending ? "Please wait..." : buttonText}
          </Button>

          <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary" }}>
            {isSignup ? "Already have an account? " : "New here? "}
            <MuiLink component={Link} to={isSignup ? "/login" : "/signup"} sx={{ color: "primary.light" }}>
              {isSignup ? "Log in" : "Create an account"}
            </MuiLink>
          </Typography>
          <MuiLink component={Link} to="/" variant="body2" sx={{ textAlign: "center", color: "text.secondary" }}>
            Just look at the feed
          </MuiLink>
        </Stack>
      </Card>
    </Box>
  );
}
