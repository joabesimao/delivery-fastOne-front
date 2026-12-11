import type { ReactNode } from "react";
import { Grid } from "@mui/material";
import { Form, Formik } from "formik";
import FormCurrencyField from "@/shared/ui/form/FormCurrencyField";
import FormSelectField, {
  type SelectOption,
} from "@/shared/ui/form/FormSelectField";
import FormTextField from "@/shared/ui/form/FormTextField";
import type { Delivery } from "../../domain/delivery";
import {
  toFinishDeliveryFormValues,
  toFinishDeliveryInput,
  validateFinishDeliveryForm,
  type FinishDeliveryInput,
} from "../../domain/finishDelivery";

interface FinishDeliveryFormProps {
  delivery: Delivery;
  deliverymanOptions: SelectOption[];
  onSubmit: (input: FinishDeliveryInput) => Promise<boolean>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const FinishDeliveryForm = ({
  delivery,
  deliverymanOptions,
  onSubmit,
  children,
}: FinishDeliveryFormProps) => (
  <Formik
    initialValues={toFinishDeliveryFormValues(delivery)}
    validate={validateFinishDeliveryForm}
    onSubmit={async (values) => {
      await onSubmit(toFinishDeliveryInput(values));
    }}
  >
    {({ isSubmitting }) => (
      <Form noValidate>
        {children({
          submitting: isSubmitting,
          fields: (
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <FormSelectField
                  name="deliverymanId"
                  label="Entregador responsável *"
                  placeholder="Selecione o entregador"
                  options={deliverymanOptions}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormTextField
                  name="quantity"
                  label="Quantidade *"
                  placeholder="Ex: 3"
                  type="number"
                  slotProps={{ htmlInput: { min: 1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormCurrencyField name="amount" label="Valor final *" />
              </Grid>
            </Grid>
          ),
        })}
      </Form>
    )}
  </Formik>
);

export default FinishDeliveryForm;
