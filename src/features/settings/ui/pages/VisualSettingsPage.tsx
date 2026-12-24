import { Stack, Typography } from "@mui/material";
import useThemeMode from "@/shared/theme/useThemeMode";
import PillSwitch from "@/shared/ui/PillSwitch";
import SettingRow from "../components/SettingRow";
import SettingsPanel from "../components/SettingsPanel";
import ThemeModeIcon from "../components/ThemeModeIcon";

const ModeLabel = ({ text, active }: { text: string; active: boolean }) => (
  <Typography
    aria-hidden
    sx={{
      fontSize: 13,
      fontWeight: 700,
      whiteSpace: "nowrap",
      color: active ? "text.primary" : "text.secondary",
    }}
  >
    {text}
  </Typography>
);

const VisualSettingsPage = () => {
  const { mode, toggleMode } = useThemeMode();
  const dark = mode === "dark";

  return (
    <SettingsPanel
      title="Configurações visuais"
      description="A preferência é salva automaticamente neste navegador."
    >
      <SettingRow
        icon={<ThemeModeIcon dark={dark} size={24} />}
        title="Modo escuro"
        description={dark ? "Ativado" : "Desativado"}
        action={({ titleId, descriptionId }) => (
          <Stack direction="row" spacing={1.5} alignItems="center">
            <ModeLabel text="Claro" active={!dark} />
            <PillSwitch
              checked={dark}
              onChange={toggleMode}
              labelledBy={titleId}
              describedBy={descriptionId}
            />
            <ModeLabel text="Escuro" active={dark} />
          </Stack>
        )}
      />
    </SettingsPanel>
  );
};

export default VisualSettingsPage;
