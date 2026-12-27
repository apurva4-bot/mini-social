import Avatar from "@mui/material/Avatar";

const colors = ["#c2410c", "#7c3aed", "#0f766e", "#be185d", "#1d4ed8", "#a16207"];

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
