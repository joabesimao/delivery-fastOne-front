import type { ReactNode } from "react";
import { Grid } from "@mui/material";
import { Form, Formik } from "formik";
import FormSection from "@/shared/ui/form/FormSection";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  toCityInput,
  validateCityForm,
  type CityFormValues,
  type CityInput,
} from "../../domain/city";

interface CityFormProps {
  initialValues: CityFormValues;
  onSubmit: (input: CityInput) => Promise<unknown>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const CityForm = ({ initialValues, onSubmit, children }: CityFormProps) => (
  <Formik
    initialValues={initialValues}
    validate={validateCityForm}
    onSubmit={async (values) => {
      await onSubmit(toCityInput(values));
    }}
  >
    {({ isSubmitting }) => (
      <Form noValidate>
        {children({
          submitting: isSubmitting,
          fields: (
            <FormSection title="Dados da cidade">
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <FormTextField
                    name="name"
                    label="Nome da cidade *"
                    placeholder="Ex.: São Paulo"
                    autoFocus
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

export default CityForm;
