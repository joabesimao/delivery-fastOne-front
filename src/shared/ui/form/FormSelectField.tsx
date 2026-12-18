import { MenuItem } from "@mui/material";
import FormTextField, { type FormTextFieldProps } from "./FormTextField";

export interface SelectOption {
  value: string;
  label: string;
}

type FormSelectFieldProps = Omit<FormTextFieldProps, "select" | "children"> & {
  options: SelectOption[];
  placeholder?: string;
};

const FormSelectField = ({
  options,
  placeholder,
  slotProps,
  ...props
}: FormSelectFieldProps) => (
  <FormTextField
    select
    {...props}
    slotProps={{
      ...slotProps,
      select: { displayEmpty: Boolean(placeholder), ...slotProps?.select },
    }}
  >
    {placeholder && (
      <MenuItem value="" disabled>
        <em>{placeholder}</em>
      </MenuItem>
    )}
    {options.map((option) => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </FormTextField>
);

export default FormSelectField;
