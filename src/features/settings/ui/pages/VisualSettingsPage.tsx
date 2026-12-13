import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import useThemeMode from "@/shared/theme/useThemeMode";
import type { ThemeMode } from "@/shared/theme/ThemeModeContext";
import SegmentedToggle, {
  type SegmentedOption,
} from "@/shared/ui/SegmentedToggle";
import SettingRow from "../components/SettingRow";
import SettingsPanel from "../components/SettingsPanel";
import ThemeModeIcon from "../components/ThemeModeIcon";

const THEME_OPTIONS: SegmentedOption<ThemeMode>[] = [
  {
    value: "light",
    label: (
      <>
        <LightModeOutlinedIcon sx={{ fontSize: 18 }} />
        Claro
      </>
    ),
  },
  {
    value: "dark",
    label: (
      <>
        <DarkModeOutlinedIcon sx={{ fontSize: 18 }} />
        Escuro
      </>
    ),
  },
];

const VisualSettingsPage = () => {
  const { mode, toggleMode } = useThemeMode();
  const dark = mode === "dark";

  const handleChange = (next: ThemeMode) => {
    if (next !== mode) toggleMode();
  };

  return (
    <SettingsPanel
      title="Configurações visuais"
      description="A preferência é salva automaticamente neste navegador."
    >
      <SettingRow
        icon={<ThemeModeIcon dark={dark} size={24} />}
        title="Tema do sistema"
        description={dark ? "Modo escuro ativado" : "Modo claro ativado"}
        action={() => (
          <SegmentedToggle
            label="Tema do sistema"
            value={mode}
            options={THEME_OPTIONS}
            onChange={handleChange}
          />
        )}
      />
    </SettingsPanel>
  );
};

export default VisualSettingsPage;
