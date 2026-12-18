import { useState, type FormEvent } from "react";
import {
  Button,
  CircularProgress,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceInputSx } from "@/shared/theme/useSurfaceColors";
import SettingRow from "./SettingRow";

interface OilChangeIntervalFormProps {
  initialIntervalKm: string;
  saving: boolean;
  onSave: (intervalKm: string) => void;
}

const OilChangeIntervalForm = ({
  initialIntervalKm,
  saving,
  onSave,
}: OilChangeIntervalFormProps) => {
  const [intervalKm, setIntervalKm] = useState(initialIntervalKm);
  const inputSx = useSurfaceInputSx();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave(intervalKm);
  };

  return (
    <SettingRow
      icon={<BuildOutlinedIcon sx={{ color: COLORS.brand }} />}
      title="Intervalo de troca de óleo"
      description="Km utilizado para calcular a próxima troca. Vale apenas para trocas lançadas a partir de agora; as já lançadas mantêm o km calculado."
      action={({ titleId, descriptionId }) => (
        <Stack
          component="form"
          noValidate
          onSubmit={handleSubmit}
          direction="row"
          spacing={1.5}
          alignItems="center"
        >
          <TextField
            size="small"
            type="number"
            value={intervalKm}
            onChange={(event) => setIntervalKm(event.target.value)}
            sx={{ ...inputSx, width: 150 }}
            slotProps={{
              htmlInput: {
                min: 1,
                "aria-labelledby": titleId,
                "aria-describedby": descriptionId,
              },
              input: {
                endAdornment: (
                  <InputAdornment position="end">km</InputAdornment>
                ),
              },
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            aria-label={saving ? "Salvando" : undefined}
            sx={{ minWidth: 88 }}
          >
            {saving ? (
              <CircularProgress size={20} aria-hidden color="inherit" />
            ) : (
              "Salvar"
            )}
          </Button>
        </Stack>
      )}
    />
  );
};

export default OilChangeIntervalForm;
