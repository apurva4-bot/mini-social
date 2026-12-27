import Avatar from "@mui/material/Avatar";

const colors = ["#b4532a", "#4d7a3a", "#1f7a6c", "#a8405a", "#8a6a1f", "#7a5a48"];

// Shows the first letter of the name. The same user always gets the same colour.
export default function UserAvatar({ username, size = 44 }) {
  const total = [...username].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);

  return (
    <Avatar
      aria-hidden
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        fontWeight: 700,
        color: "#fff",
        bgcolor: colors[total % colors.length],
      }}
    >
      {username[0].toUpperCase()}
    </Avatar>
  );
}
