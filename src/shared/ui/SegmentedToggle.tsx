import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
}

interface SegmentedToggleProps<T extends string> {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
}

const SegmentedToggle = <T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentedToggleProps<T>) => {
  const colors = useSurfaceColors();

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      aria-label={label}
      value={value}
      onChange={(_, next: T | null) => next && onChange(next)}
      sx={{
        bgcolor: colors.cardBg,
        "& .MuiToggleButton-root": {
          px: 1.5,
          gap: 0.75,
          fontSize: 13,
          fontWeight: 600,
          textTransform: "none",
          color: colors.textSecondary,
          borderColor: colors.border,
        },
        "& .MuiToggleButton-root.Mui-selected": {
          color: colors.isDark ? "#C7D2FE" : COLORS.brand,
          bgcolor: colors.isDark ? "rgba(67,97,238,0.24)" : COLORS.brandSoft,
        },
      }}
    >
      {options.map((option) => (
        <ToggleButton key={option.value} value={option.value}>
          {option.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export default SegmentedToggle;
