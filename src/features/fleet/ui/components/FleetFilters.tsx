import { Button, MenuItem, TextField } from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import { useSurfaceInputSx } from "@/shared/theme/useSurfaceColors";
import SurfaceFilter from "@/shared/ui/data-table/SurfaceFilter";
import type { SelectOption } from "@/shared/ui/form/FormSelectField";

interface FleetFiltersProps {
  vehicleOptions: SelectOption[];
  deliverymanOptions: SelectOption[];
  vehicleId: string;
  deliverymanId: string;
  onVehicleChange: (value: string) => void;
  onDeliverymanChange: (value: string) => void;
  onClear: () => void;
}

interface FilterSelectProps {
  label: string;
  allLabel: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

const FilterSelect = ({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps) => {
  const inputSx = useSurfaceInputSx();

  return (
    <SurfaceFilter label={label} minWidth={200}>
      <TextField
        select
        fullWidth
        size="small"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{ select: { displayEmpty: true } }}
        sx={inputSx}
      >
        <MenuItem value="">{allLabel}</MenuItem>
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    </SurfaceFilter>
  );
};

const FleetFilters = ({
  vehicleOptions,
  deliverymanOptions,
  vehicleId,
  deliverymanId,
  onVehicleChange,
  onDeliverymanChange,
  onClear,
}: FleetFiltersProps) => (
  <>
    <FilterSelect
      label="Veículo"
      allLabel="Todos os veículos"
      value={vehicleId}
      options={vehicleOptions}
      onChange={onVehicleChange}
    />
    <FilterSelect
      label="Entregador"
      allLabel="Todos os entregadores"
      value={deliverymanId}
      options={deliverymanOptions}
      onChange={onDeliverymanChange}
    />
    <Button
      variant="outlined"
      startIcon={<ClearIcon />}
      disabled={!vehicleId && !deliverymanId}
      onClick={onClear}
      sx={{ alignSelf: "flex-end", height: 40 }}
    >
      Limpar filtros
    </Button>
  </>
);

export default FleetFilters;
