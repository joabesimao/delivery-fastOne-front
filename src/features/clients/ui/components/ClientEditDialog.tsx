import { DialogContent, Grid, Stack } from "@mui/material";
import { Form, Formik } from "formik";
import type { City } from "@/features/cities";
import type { Neighborhood } from "@/features/neighborhoods";
import { cpfMask, phoneMask } from "@/shared/lib/masks";
import FormDialog from "@/shared/ui/dialogs/FormDialog";
import FormDialogActions from "@/shared/ui/dialogs/FormDialogActions";
import FormSelectField from "@/shared/ui/form/FormSelectField";
import FormSection from "@/shared/ui/form/FormSection";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  toClientEditFormValues,
  toClientUpdateInput,
  validateClientEditForm,
  type Client,
  type ClientUpdateInput,
} from "../../domain/client";
import {
  neighborhoodNamesOfCity,
  withCurrentOption,
} from "../../domain/clientRegistration";

interface ClientEditDialogProps {
  open: boolean;
  busy: boolean;
  client: Client | null;
  cities: City[];
  neighborhoods: Neighborhood[];
  onSubmit: (input: ClientUpdateInput) => Promise<boolean>;
  onClose: () => void;
}

const half = { xs: 12, sm: 6 };

const ClientEditDialog = ({
  open,
  busy,
  client,
  cities,
  neighborhoods,
  onSubmit,
  onClose,
}: ClientEditDialogProps) => (
  <FormDialog open={open} busy={busy} title="Editar cliente" onClose={onClose}>
    {client && (
      <Formik
        key={client.id}
        initialValues={toClientEditFormValues(client)}
        validate={validateClientEditForm}
        onSubmit={async (values) => {
          await onSubmit(toClientUpdateInput(values));
        }}
      >
        {({ values, isSubmitting, setFieldValue }) => (
          <Form noValidate>
            <DialogContent>
              <Stack spacing={3}>
                <FormSection title="Dados do cliente">
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12 }}>
                      <FormTextField name="name" label="Nome completo" />
                    </Grid>
                    <Grid size={half}>
                      <FormTextField
                        name="cpf"
                        label="CPF"
                        mask={cpfMask}
                        slotProps={{
                          htmlInput: { maxLength: 14, inputMode: "numeric" },
                        }}
                      />
                    </Grid>
                    <Grid size={half}>
                      <FormTextField
                        name="phone"
                        label="Telefone"
                        mask={phoneMask}
                        slotProps={{
                          htmlInput: { maxLength: 15, inputMode: "numeric" },
                        }}
                      />
                    </Grid>
                  </Grid>
                </FormSection>
                <FormSection title="Endereço">
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 9 }}>
                      <FormTextField name="address.street" label="Rua" />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <FormTextField
                        name="address.numberHouse"
                        label="Número"
                        slotProps={{ htmlInput: { inputMode: "numeric" } }}
                      />
                    </Grid>
                    <Grid size={half}>
                      <FormSelectField
                        name="address.neighborhood"
                        label="Bairro"
                        placeholder="Selecione o bairro"
                        options={withCurrentOption(
                          neighborhoodNamesOfCity(
                            cities,
                            neighborhoods,
                            values.address.city,
                          ),
                          values.address.neighborhood,
                        )}
                        disabled={!values.address.city}
                      />
                    </Grid>
                    <Grid size={half}>
                      <FormSelectField
                        name="address.city"
                        label="Cidade"
                        placeholder="Selecione a cidade"
                        options={withCurrentOption(
                          cities.map((city) => city.name),
                          values.address.city,
                        )}
                        onChange={(e) => {
                          const belongs = neighborhoodNamesOfCity(
                            cities,
                            neighborhoods,
                            e.target.value,
                          ).includes(values.address.neighborhood);
                          if (!belongs) {
                            void setFieldValue("address.neighborhood", "");
                          }
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <FormTextField
                        name="address.reference"
                        label="Referência"
                      />
                    </Grid>
                  </Grid>
                </FormSection>
              </Stack>
            </DialogContent>
            <FormDialogActions submitting={isSubmitting} onCancel={onClose} />
          </Form>
        )}
      </Formik>
    )}
  </FormDialog>
);

export default ClientEditDialog;
