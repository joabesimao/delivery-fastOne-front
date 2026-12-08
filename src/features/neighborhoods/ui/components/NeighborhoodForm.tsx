import type { ReactNode } from "react";
import { Grid } from "@mui/material";
import { Form, Formik } from "formik";
import type { City } from "@/features/cities";
import FormSelectField from "@/shared/ui/form/FormSelectField";
import FormSection from "@/shared/ui/form/FormSection";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  toNeighborhoodInput,
  validateNeighborhoodForm,
  type NeighborhoodFormValues,
  type NeighborhoodInput,
} from "../../domain/neighborhood";

interface NeighborhoodFormProps {
  initialValues: NeighborhoodFormValues;
  cities: City[];
  onSubmit: (input: NeighborhoodInput) => Promise<unknown>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const NeighborhoodForm = ({
  initialValues,
  cities,
  onSubmit,
  children,
}: NeighborhoodFormProps) => (
  <Formik
    initialValues={initialValues}
    validate={validateNeighborhoodForm}
    onSubmit={async (values) => {
      await onSubmit(toNeighborhoodInput(values));
    }}
  >
    {({ isSubmitting }) => (
      <Form noValidate>
        {children({
          submitting: isSubmitting,
          fields: (
            <FormSection title="Dados do bairro">
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <FormSelectField
                    name="cityId"
                    label="Cidade *"
                    placeholder="Selecione a cidade"
                    options={cities.map((city) => ({
                      value: String(city.id),
                      label: city.name,
                    }))}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <FormTextField
                    name="name"
                    label="Nome do bairro *"
                    placeholder="Ex.: Centro"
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

export default NeighborhoodForm;
