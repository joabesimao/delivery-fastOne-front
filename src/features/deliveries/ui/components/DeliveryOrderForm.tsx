import type { ReactNode } from "react";
import { Box, Button, Grid, Stack } from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { Form, Formik } from "formik";
import type { ClientRegister } from "@/features/clients";
import FormCurrencyField from "@/shared/ui/form/FormCurrencyField";
import FormSection from "@/shared/ui/form/FormSection";
import FormSelectField, {
  type SelectOption,
} from "@/shared/ui/form/FormSelectField";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  toDeliveryOrderClient,
  toDeliveryOrderFormValues,
  validateDeliveryOrderForm,
  type DeliveryOrderClient,
  type DeliveryOrderFormValues,
} from "../../domain/deliveryOrder";
import ClientSearchField from "./ClientSearchField";
import SelectedClientCard from "./SelectedClientCard";

interface DeliveryOrderFormProps {
  initialClient: DeliveryOrderClient | null;
  registers: ClientRegister[];
  registersLoading: boolean;
  deliverymanOptions: SelectOption[];
  sheetOptions: ReactNode;
  onRegisterClient: () => void;
  onSubmit: (
    values: DeliveryOrderFormValues,
    client: DeliveryOrderClient,
  ) => Promise<boolean>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const DeliveryOrderForm = ({
  initialClient,
  registers,
  registersLoading,
  deliverymanOptions,
  sheetOptions,
  onRegisterClient,
  onSubmit,
  children,
}: DeliveryOrderFormProps) => (
  <Formik
    initialValues={toDeliveryOrderFormValues(initialClient)}
    validate={validateDeliveryOrderForm}
    onSubmit={async (values, { resetForm }) => {
      if (!values.client) return;
      if (await onSubmit(values, values.client)) resetForm();
    }}
  >
    {({ values, errors, touched, isSubmitting, setFieldValue }) => (
      <Form noValidate>
        {children({
          submitting: isSubmitting,
          fields: (
            <Stack spacing={3}>
              <FormSection title="Cliente">
                <Stack spacing={2}>
                  {!initialClient && (
                    <Box>
                      <ClientSearchField
                        registers={registers}
                        loading={registersLoading}
                        selectedId={values.client?.registerId ?? null}
                        error={touched.client ? errors.client : undefined}
                        onSelect={(register) =>
                          void setFieldValue(
                            "client",
                            register ? toDeliveryOrderClient(register) : null,
                          )
                        }
                      />
                      <Button
                        size="small"
                        startIcon={<PersonAddIcon fontSize="small" />}
                        onClick={onRegisterClient}
                        sx={{ mt: 1 }}
                      >
                        Cadastrar novo cliente
                      </Button>
                    </Box>
                  )}
                  {values.client?.registerId ? (
                    <SelectedClientCard client={values.client} />
                  ) : null}
                </Stack>
              </FormSection>

              <FormSection title="Detalhes do pedido">
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12 }}>
                    <FormSelectField
                      name="deliverymanId"
                      label="Entregador"
                      placeholder="Selecione o entregador (opcional)"
                      options={deliverymanOptions}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="quantity"
                      label="Quantidade *"
                      placeholder="Ex: 5"
                      type="number"
                      slotProps={{ htmlInput: { min: 1 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormCurrencyField name="amount" label="Valor *" />
                  </Grid>
                </Grid>
              </FormSection>

              <FormSection title="Folha de entrega">{sheetOptions}</FormSection>
            </Stack>
          ),
        })}
      </Form>
    )}
  </Formik>
);

export default DeliveryOrderForm;
