import { Grid, Skeleton } from "@mui/material";

const ReportsSkeleton = () => (
  <Grid container spacing={2}>
    {Array.from({ length: 3 }).map((_, index) => (
      <Grid size={{ xs: 12, lg: 4 }} key={index}>
        <Skeleton variant="rounded" height={320} />
      </Grid>
    ))}
  </Grid>
);

export default ReportsSkeleton;
