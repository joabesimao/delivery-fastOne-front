import { Switch, type SwitchProps } from "@mui/material";
import { styled } from "@mui/material/styles";

const WIDTH = 72;
const HEIGHT = 36;
const GAP = 3;
const THUMB = HEIGHT - GAP * 2;

const StyledSwitch = styled(Switch)(({ theme }) => {
  const isDark = theme.palette.mode === "dark";
  const trackStyles = {
    opacity: 1,
    backgroundColor: isDark ? "#0A101D" : "#D3D9E5",
  };

  return {
    width: WIDTH,
    height: HEIGHT,
    padding: 0,
    overflow: "visible",
    "& .MuiSwitch-switchBase": {
      padding: GAP,
      transitionDuration: "250ms",
      "&:hover": { backgroundColor: "transparent" },
      "&.Mui-checked": {
        transform: `translateX(${WIDTH - HEIGHT}px)`,
        "&:hover": { backgroundColor: "transparent" },
        "& + .MuiSwitch-track": trackStyles,
      },
      "&.Mui-focusVisible + .MuiSwitch-track": {
        outline: `2px solid ${theme.palette.primary.main}`,
        outlineOffset: 2,
      },
      "&.Mui-disabled + .MuiSwitch-track": { opacity: 0.5 },
    },
    "& .MuiSwitch-thumb": {
      width: THUMB,
      height: THUMB,
      background: isDark
        ? "linear-gradient(180deg, #8792AA, #6B768E)"
        : "linear-gradient(180deg, #FFFFFF, #F1F3F7)",
      boxShadow: isDark
        ? "0 2px 5px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.2)"
        : "0 2px 5px rgba(16,24,40,0.3), inset 0 1px 0 #FFFFFF",
    },
    "& .MuiSwitch-track": {
      ...trackStyles,
      boxSizing: "border-box",
      borderRadius: HEIGHT / 2,
      border: `1px solid ${isDark ? "rgba(148,163,184,0.35)" : "#B4BCCB"}`,
      boxShadow: isDark
        ? "inset 0 2px 5px rgba(0,0,0,0.6)"
        : "inset 0 2px 4px rgba(16,24,40,0.18)",
    },
    "@media (prefers-reduced-motion: reduce)": {
      "& .MuiSwitch-switchBase": { transition: "none" },
    },
  };
});

interface PillSwitchProps extends Pick<SwitchProps, "checked" | "disabled"> {
  onChange: (checked: boolean) => void;
  labelledBy: string;
  describedBy?: string;
}

const PillSwitch = ({
  checked,
  disabled,
  onChange,
  labelledBy,
  describedBy,
}: PillSwitchProps) => (
  <StyledSwitch
    disableRipple
    checked={checked}
    disabled={disabled}
    onChange={(_, next) => onChange(next)}
    slotProps={{
      input: {
        role: "switch",
        "aria-labelledby": labelledBy,
        "aria-describedby": describedBy,
      },
    }}
  />
);

export default PillSwitch;
