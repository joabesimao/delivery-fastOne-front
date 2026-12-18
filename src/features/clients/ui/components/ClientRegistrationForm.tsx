import type { ReactNode } from "react";
import { Grid, Stack } from "@mui/material";
import { Form, Formik } from "formik";
import type { City } from "@/features/cities";
import type { Neighborhood } from "@/features/neighborhoods";
import { cpfMask, phoneMask, stripCPF } from "@/shared/lib/masks";
import FormSection from "@/shared/ui/form/FormSection";
import FormSelectField from "@/shared/ui/form/FormSelectField";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  neighborhoodsOfCity,
  toClientRegistrationInput,
  validateClientRegistrationForm,
  type ClientRegistrationFormValues,
  type ClientRegistrationInput,
} from "../../domain/clientRegistration";

interface ClientRegistrationFormProps {
  initialValues: ClientRegistrationFormValues;
  cities: City[];
  neighborhoods: Neighborhood[];
  onSubmit: (
    input: ClientRegistrationInput,
    values: ClientRegistrationFormValues,
  ) => Promise<unknown>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const neighborhoodHint = (cityName: string, available: number) => {
  if (!cityName) return "Selecione a cidade primeiro.";
  if (available === 0) return "Nenhum bairro cadastrado para esta cidade.";
  return undefined;
};

const ClientRegistrationForm = ({
  initialValues,
  cities,
  neighborhoods,
  onSubmit,
  children,
}: ClientRegistrationFormProps) => (
  <Formik
    initialValues={initialValues}
    validate={validateClientRegistrationForm}
    onSubmit={async (values) => {
      await onSubmit(toClientRegistrationInput(values), values);
    }}
  >
    {({ values, isSubmitting, setFieldValue }) => {
      const cityNeighborhoods = neighborhoodsOfCity(
        cities,
        neighborhoods,
        values.address.city,
      );

      return (
        <Form noValidate>
          {children({
            submitting: isSubmitting,
            fields: (
              <Stack spacing={3}>
                <FormSection title="Dados do cliente">
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField
                        name="name"
                        label="Nome completo *"
                        placeholder="Nome completo do cliente"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField
                        name="cpf"
                        label="CPF *"
                        placeholder="000.000.000-00"
                        mask={cpfMask}
                        touchOnChange={(cpf) => stripCPF(cpf).length === 11}
                        slotProps={{
                          htmlInput: { maxLength: 14, inputMode: "numeric" },
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField
                        name="phone"
                        label="Telefone *"
                        placeholder="(00) 00000-0000"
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
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormTextField
                        name="address.street"
                        label="Rua *"
                        placeholder="Nome da rua"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelectField
                        name="address.city"
                        label="Cidade *"
                        placeholder="Selecione a cidade"
                        options={cities.map((city) => ({
                          value: city.name,
                          label: city.name,
                        }))}
                        onChange={() =>
                          void setFieldValue("address.neighborhood", "")
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormSelectField
                        name="address.neighborhood"
                        label="Bairro *"
                        placeholder="Selecione o bairro"
                        options={cityNeighborhoods.map((neighborhood) => ({
                          value: neighborhood.name,
                          label: neighborhood.name,
                        }))}
                        disabled={
                          !values.address.city || cityNeighborhoods.length === 0
                        }
                        helperText={neighborhoodHint(
                          values.address.city,
                          cityNeighborhoods.length,
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <FormTextField
                        name="address.numberHouse"
                        label="Número *"
                        placeholder="Nº"
                        slotProps={{ htmlInput: { inputMode: "numeric" } }}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 9 }}>
                      <FormTextField
                        name="address.reference"
                        label="Referência"
                        placeholder="Ponto de referência"
                      />
                    </Grid>
                  </Grid>
                </FormSection>
              </Stack>
            ),
          })}
        </Form>
      );
    }}
  </Formik>
);

export default ClientRegistrationForm;
