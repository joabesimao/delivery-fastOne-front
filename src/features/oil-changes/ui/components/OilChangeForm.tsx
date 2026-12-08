import type { ReactNode } from "react";
import { Grid } from "@mui/material";
import { Form, Formik } from "formik";
import FormSelectField, {
  type SelectOption,
} from "@/shared/ui/form/FormSelectField";
import FormSection from "@/shared/ui/form/FormSection";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  previewNextChangeKm,
  toOilChangeInput,
  validateOilChangeForm,
  type OilChangeFormValues,
  type OilChangeInput,
} from "../../domain/oilChange";

interface OilChangeFormProps {
  initialValues: OilChangeFormValues;
  vehicleOptions: SelectOption[];
  deliverymanOptions: SelectOption[];
  nextChangeInterval?: number;
  onSubmit: (input: OilChangeInput) => Promise<unknown>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const OilChangeForm = ({
  initialValues,
  vehicleOptions,
  deliverymanOptions,
  nextChangeInterval,
  onSubmit,
  children,
}: OilChangeFormProps) => (
  <Formik
    initialValues={initialValues}
    validate={validateOilChangeForm}
    onSubmit={async (values) => {
      await onSubmit(toOilChangeInput(values));
    }}
  >
    {({ values, isSubmitting }) => {
      const nextChangeKm =
        nextChangeInterval === undefined
          ? null
          : previewNextChangeKm(values.km, nextChangeInterval);

      return (
        <Form noValidate>
          {children({
            submitting: isSubmitting,
            fields: (
              <FormSection title="Dados da troca">
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormSelectField
                      name="vehicleId"
                      label="Veículo *"
                      placeholder="Selecione o veículo"
                      options={vehicleOptions}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormSelectField
                      name="deliverymanId"
                      label="Entregador *"
                      placeholder="Selecione o entregador"
                      options={deliverymanOptions}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="km"
                      label="Km lançado *"
                      placeholder="Ex.: 12500"
                      type="number"
                      slotProps={{ htmlInput: { min: 0 } }}
                      helperText={
                        nextChangeKm === null
                          ? undefined
                          : `Próxima troca: ${nextChangeKm.toLocaleString("pt-BR")} km`
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="changeDate"
                      label="Data da troca *"
                      type="date"
                    />
                  </Grid>
                </Grid>
              </FormSection>
            ),
          })}
        </Form>
      );
    }}
  </Formik>
);

export default OilChangeForm;
