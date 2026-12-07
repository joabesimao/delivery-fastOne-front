import { useState, type FocusEvent, type KeyboardEvent } from "react";
import {
  Badge,
  Box,
  Collapse,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import { COLORS } from "@/shared/theme/colors";
import {
  findActiveGroup,
  formatNavBadge,
  isNavItemActive,
  type NavItem,
} from "./navigation/navItems";

export const SIDENAV_COLLAPSED_WIDTH = 72;
export const SIDENAV_EXPANDED_WIDTH = 264;

interface SideNavProps {
  items: NavItem[];
  pathname: string;
  onNavigate: (path: string) => void;
  variant?: "rail" | "drawer";
}

interface RowProps {
  item: NavItem;
  pathname: string;
  expanded: boolean;
  depth?: number;
  onNavigate: (path: string) => void;
}

const rowSx = (active: boolean, expanded: boolean, depth: number) => ({
  height: 44,
  mb: 0.5,
  color: active ? COLORS.white : COLORS.sidebarText,
  borderRadius: expanded ? "4px" : "6px",
  ...(expanded
    ? { px: 1.5, pl: 1.5 + depth * 2 }
    : { width: 44, px: 0, mx: "auto", justifyContent: "center" }),
  bgcolor: active ? COLORS.brand : "transparent",
  "&:hover": { bgcolor: active ? COLORS.brand : COLORS.sidebarHover },
  "&.Mui-focusVisible": { outline: `2px solid ${COLORS.white}` },
});

const iconSx = (expanded: boolean) => ({
  minWidth: expanded ? 40 : 0,
  color: "inherit",
  justifyContent: "center",
});

const NavRow = ({
  item,
  pathname,
  expanded,
  depth = 0,
  onNavigate,
}: RowProps) => {
  const active = isNavItemActive(item, pathname);
  const badge = item.badge ? formatNavBadge(item.badge) : null;

  return (
    <ListItemButton
      onClick={() => item.path && onNavigate(item.path)}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      sx={rowSx(active, expanded, depth)}
    >
      <ListItemIcon sx={iconSx(expanded)}>
        {badge && !expanded ? (
          <Badge
            badgeContent={badge}
            color="error"
            sx={{ "& .MuiBadge-badge": { fontSize: 10, fontWeight: 800 } }}
          >
            {item.icon}
          </Badge>
        ) : (
          item.icon
        )}
      </ListItemIcon>
      {expanded ? (
        <ListItemText
          primary={item.label}
          primaryTypographyProps={{
            fontWeight: 600,
            fontSize: 14,
            noWrap: true,
          }}
        />
      ) : null}
      {badge && expanded ? (
        <Box
          sx={{
            minWidth: 20,
            height: 20,
            px: 0.6,
            borderRadius: 999,
            display: "grid",
            placeItems: "center",
            fontSize: 11,
            fontWeight: 800,
            bgcolor: COLORS.danger,
            color: COLORS.white,
          }}
        >
          {badge}
        </Box>
      ) : null}
    </ListItemButton>
  );
};

interface GroupRowProps extends RowProps {
  open: boolean;
  onToggle: (label: string, expandNav: boolean) => void;
}

const GroupRow = ({
  item,
  pathname,
  expanded,
  open,
  onToggle,
  onNavigate,
}: GroupRowProps) => {
  const active = isNavItemActive(item, pathname);
  const regionId = `nav-group-${item.label}`;

  return (
    <>
      <ListItemButton
        onClick={() => onToggle(item.label, !expanded)}
        aria-label={item.label}
        aria-expanded={open}
        aria-controls={regionId}
        sx={rowSx(active && !expanded, expanded, 0)}
      >
        <ListItemIcon sx={iconSx(expanded)}>{item.icon}</ListItemIcon>
        {expanded ? (
          <>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{
                fontWeight: 600,
                fontSize: 14,
                noWrap: true,
                color: active ? COLORS.white : "inherit",
              }}
            />
            <ExpandMoreRoundedIcon
              fontSize="small"
              sx={{
                transition: "transform 150ms",
                transform: open ? "rotate(180deg)" : "none",
              }}
            />
          </>
        ) : null}
      </ListItemButton>
      <Collapse in={open && expanded} id={regionId} timeout={150}>
        <List disablePadding>
          {item.children?.map((child) => (
            <NavRow
              key={child.label}
              item={child}
              pathname={pathname}
              expanded={expanded}
              depth={1}
              onNavigate={onNavigate}
            />
          ))}
        </List>
      </Collapse>
    </>
  );
};

const SideNav = ({
  items,
  pathname,
  onNavigate,
  variant = "rail",
}: SideNavProps) => {
  const isRail = variant === "rail";
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const expanded = !isRail || hovered || focused;
  const activeGroup = findActiveGroup(items, pathname);
  const [openGroups, setOpenGroups] = useState<string[]>(
    activeGroup ? [activeGroup] : [],
  );
  const [syncedGroup, setSyncedGroup] = useState(activeGroup);

  if (activeGroup !== syncedGroup) {
    setSyncedGroup(activeGroup);
    if (activeGroup && !openGroups.includes(activeGroup)) {
      setOpenGroups([...openGroups, activeGroup]);
    }
  }

  const toggleGroup = (label: string, expandNav: boolean) => {
    if (expandNav) setFocused(true);
    setOpenGroups((current) =>
      expandNav
        ? current.includes(label)
          ? current
          : [...current, label]
        : current.includes(label)
          ? current.filter((name) => name !== label)
          : [...current, label],
    );
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      setHovered(false);
      setFocused(false);
    }
  };

  return (
    <>
      {isRail ? (
        <Box
          aria-hidden
          sx={{ width: SIDENAV_COLLAPSED_WIDTH, flexShrink: 0 }}
        />
      ) : null}
      <Box
        component="nav"
        aria-label="Menu principal"
        data-expanded={expanded}
        onMouseEnter={isRail ? () => setHovered(true) : undefined}
        onMouseLeave={isRail ? () => setHovered(false) : undefined}
        onFocus={isRail ? () => setFocused(true) : undefined}
        onBlur={isRail ? handleBlur : undefined}
        onKeyDown={isRail ? handleKeyDown : undefined}
        sx={(theme) => ({
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          bgcolor:
            theme.palette.mode === "dark"
              ? COLORS.sidebarBgDark
              : COLORS.sidebarBg,
          ...(isRail
            ? {
                position: "fixed",
                top: 0,
                left: 0,
                bottom: 0,
                zIndex: theme.zIndex.drawer + 2,
                width: expanded
                  ? SIDENAV_EXPANDED_WIDTH
                  : SIDENAV_COLLAPSED_WIDTH,
                transition: "width 150ms ease",
                boxShadow: expanded ? "4px 0 16px rgba(0,0,0,0.25)" : "none",
              }
            : { height: "100%", width: SIDENAV_EXPANDED_WIDTH }),
        })}
      >
        <Box
          sx={{
            height: 72,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: 2,
            borderBottom: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              borderRadius: "6px",
              display: "grid",
              placeItems: "center",
              bgcolor: COLORS.brand,
              color: COLORS.white,
            }}
          >
            <LocalShippingRoundedIcon fontSize="small" />
          </Box>
          <Box sx={{ minWidth: 0, display: expanded ? "block" : "none" }}>
            <Typography
              sx={{
                lineHeight: 1.15,
                fontWeight: 800,
                fontSize: 18,
                color: COLORS.white,
              }}
              noWrap
            >
              fastOne
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: COLORS.sidebarText }}
              noWrap
            >
              Gestão Multi-Filial
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            px: expanded ? 1.5 : 1,
            py: 1.5,
            flex: 1,
            overflowY: expanded ? "auto" : "hidden",
          }}
        >
          <List disablePadding>
            {items.map((item) =>
              item.children ? (
                <GroupRow
                  key={item.label}
                  item={item}
                  pathname={pathname}
                  expanded={expanded}
                  open={openGroups.includes(item.label)}
                  onToggle={toggleGroup}
                  onNavigate={onNavigate}
                />
              ) : (
                <NavRow
                  key={item.label}
                  item={item}
                  pathname={pathname}
                  expanded={expanded}
                  onNavigate={onNavigate}
                />
              ),
            )}
          </List>
        </Box>
      </Box>
    </>
  );
};

export default SideNav;
