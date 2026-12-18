import { deliverymanForVehicle } from "@/features/fleet";
import type { ReactNode } from "react";
import { Grid } from "@mui/material";
import { Form, Formik } from "formik";
import { currencyInputMask } from "@/shared/lib/masks";
import FormSelectField, {
  type SelectOption,
} from "@/shared/ui/form/FormSelectField";
import FormCurrencyField from "@/shared/ui/form/FormCurrencyField";
import FormSection from "@/shared/ui/form/FormSection";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  computeTotalValue,
  toFuelRefillInput,
  validateFuelRefillForm,
  type FuelRefillFormValues,
  type FuelRefillInput,
} from "../../domain/fuelRefill";

interface FuelRefillFormProps {
  initialValues: FuelRefillFormValues;
  vehicleOptions: SelectOption[];
  deliverymanOptions: SelectOption[];
  deliverymanByVehicle?: Map<string, string>;
  onSubmit: (input: FuelRefillInput) => Promise<unknown>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const FuelRefillForm = ({
  initialValues,
  vehicleOptions,
  deliverymanOptions,
  deliverymanByVehicle,
  onSubmit,
  children,
}: FuelRefillFormProps) => (
  <Formik
    initialValues={initialValues}
    validate={validateFuelRefillForm}
    onSubmit={async (values) => {
      await onSubmit(toFuelRefillInput(values));
    }}
  >
    {({ values, isSubmitting, setFieldValue }) => (
      <Form noValidate>
        {children({
          submitting: isSubmitting,
          fields: (
            <FormSection title="Dados do abastecimento">
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormSelectField
                    name="vehicleId"
                    label="Veículo *"
                    placeholder="Selecione o veículo"
                    options={vehicleOptions}
                    onChange={(e) => {
                      const deliverymanId = deliverymanForVehicle(
                        deliverymanByVehicle,
                        deliverymanOptions,
                        e.target.value,
                      );
                      if (deliverymanId)
                        void setFieldValue("deliverymanId", deliverymanId);
                    }}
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
                    label="Km no abastecimento *"
                    placeholder="Ex.: 12500"
                    type="number"
                    slotProps={{ htmlInput: { min: 0 } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormTextField
                    name="refillDate"
                    label="Data do abastecimento *"
                    type="date"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormTextField
                    name="liters"
                    label="Litros abastecidos *"
                    placeholder="Ex.: 8.5"
                    type="number"
                    slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
                    onChange={(e) =>
                      void setFieldValue(
                        "totalValue",
                        computeTotalValue(e.target.value, values.pricePerLiter),
                      )
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormCurrencyField
                    name="pricePerLiter"
                    label="Preço do litro *"
                    decimals={3}
                    onChange={(e) =>
                      void setFieldValue(
                        "totalValue",
                        computeTotalValue(
                          values.liters,
                          currencyInputMask(e.target.value, 3),
                        ),
                      )
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormCurrencyField
                    name="totalValue"
                    label="Valor pago *"
                    helperText="Calculado por litros × preço; pode ajustar."
                  />
                </Grid>
              </Grid>
            </FormSection>
          ),
        })}
      </Form>
    )}
  </Formik>
);

export default FuelRefillForm;
