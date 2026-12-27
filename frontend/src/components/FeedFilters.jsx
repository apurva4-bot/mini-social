import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";

const filters = [
  { value: "latest", label: "All Post" },
  { value: "liked", label: "Most Liked" },
  { value: "commented", label: "Most Commented" },
];

export default function FeedFilters({ value, onChange }) {
  return (
    <Box role="group" aria-label="Sort posts" sx={{ display: "flex", gap: 1, overflowX: "auto", py: 0.5 }}>
      {filters.map((filter) => {
        const isActive = filter.value === value;
        return (
          <Chip
            key={filter.value}
            label={filter.label}
            variant="outlined"
            aria-pressed={isActive}
            onClick={() => onChange(filter.value)}
            sx={{
              height: 38,
              px: 0.5,
              borderRadius: 999,
              fontWeight: 600,
              color: isActive ? "primary.light" : "text.secondary",
              borderColor: isActive ? "primary.main" : "divider",
            }}
          />
        );
      })}
    </Box>
  );
}
