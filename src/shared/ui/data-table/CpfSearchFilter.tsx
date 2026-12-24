import { useId } from "react";
import { cpfMask } from "@/shared/lib/masks";
import { useSurfaceInputSx } from "@/shared/theme/useSurfaceColors";
import SearchField from "@/shared/ui/form/SearchField";
import SurfaceFilter from "./SurfaceFilter";

interface CpfSearchFilterProps {
  value: string;
  onChange: (cpf: string) => void;
}

const CpfSearchFilter = ({ value, onChange }: CpfSearchFilterProps) => {
  const id = useId();
  const inputSx = useSurfaceInputSx();

  return (
    <SurfaceFilter label="Buscar por CPF" minWidth={180} htmlFor={id}>
      <SearchField
        id={id}
        placeholder="Digite o CPF"
        inputMode="numeric"
        value={value}
        onChange={(cpf) => onChange(cpfMask(cpf))}
        clearable
        sx={inputSx}
      />
    </SurfaceFilter>
  );
};

export default CpfSearchFilter;
