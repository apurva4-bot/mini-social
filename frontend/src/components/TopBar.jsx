import LogoutIcon from "@mui/icons-material/Logout";
import AppBar from "@mui/material/AppBar";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import UserAvatar from "./UserAvatar";

export default function TopBar() {
  const { user, logout } = useAuth();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "background.default",
        backgroundImage: "none",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Container maxWidth="sm" sx={{ display: "flex", alignItems: "center", gap: 1, py: 1.25 }}>
        <Typography variant="h1" sx={{ flexGrow: 1 }}>
          Social
        </Typography>

        {user ? (
          <>
            <Typography noWrap sx={{ color: "text.secondary", fontWeight: 600, maxWidth: 160 }}>
              @{user.username}
            </Typography>
            <UserAvatar username={user.username} size={38} />
            <Tooltip title="Log out">
              <IconButton onClick={logout} aria-label="Log out">
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </>
        ) : (
          <>
            <Button component={Link} to="/login" sx={{ color: "primary.light" }}>
              Log in
            </Button>
            <Button component={Link} to="/signup" variant="contained">
              Sign up
            </Button>
          </>
        )}
      </Container>
    </AppBar>
  );
}
