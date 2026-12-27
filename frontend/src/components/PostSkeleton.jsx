import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Skeleton from "@mui/material/Skeleton";

// Grey placeholder shown while posts are loading.
export default function PostSkeleton() {
  return (
    <Card sx={{ p: 2 }}>
      <Box sx={{ display: "flex", gap: 1.5, mb: 1.5 }}>
        <Skeleton variant="circular" width={44} height={44} />
        <Box>
          <Skeleton width={120} />
          <Skeleton width={80} />
        </Box>
      </Box>
      <Skeleton variant="rounded" height={90} />
    </Card>
  );
}
