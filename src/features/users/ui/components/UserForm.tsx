import type { ReactNode } from "react";
import { Checkbox, FormControlLabel, Grid, Stack } from "@mui/material";
import { Form, Formik } from "formik";
import FormSection from "@/shared/ui/form/FormSection";
import FormPasswordField from "@/shared/ui/form/FormPasswordField";
import FormSelectField from "@/shared/ui/form/FormSelectField";
import FormTextField from "@/shared/ui/form/FormTextField";
import {
  MIN_PASSWORD_LENGTH,
  ROLE_OPTIONS,
  toUserFormValues,
  toUserInput,
  validateUserForm,
  type User,
  type UserInput,
} from "../../domain/user";

interface UserFormProps {
  user?: User | null;
  onSubmit: (input: UserInput) => Promise<boolean>;
  children: (form: { fields: ReactNode; submitting: boolean }) => ReactNode;
}

const UserForm = ({ user = null, onSubmit, children }: UserFormProps) => (
  <Formik
    initialValues={toUserFormValues(user)}
    validate={validateUserForm}
    onSubmit={async (values) => {
      await onSubmit(toUserInput(values));
    }}
  >
    {({ values, isSubmitting, setFieldValue }) => (
      <Form noValidate>
        {children({
          submitting: isSubmitting,
          fields: (
            <Stack spacing={3}>
              <FormSection title="Dados do usuário">
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="name"
                      label="Nome *"
                      placeholder="Nome do usuário"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormTextField
                      name="email"
                      label="E-mail *"
                      type="email"
                      placeholder="email@exemplo.com"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormSelectField
                      name="role"
                      label="Papel *"
                      options={ROLE_OPTIONS}
                    />
                  </Grid>
                </Grid>
              </FormSection>

              <FormSection title="Senha de acesso">
                {user && (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={values.resetPassword}
                        onChange={(event) =>
                          void setFieldValue(
                            "resetPassword",
                            event.target.checked,
                          )
                        }
                      />
                    }
                    label="Redefinir senha"
                  />
                )}
                {values.resetPassword && (
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormPasswordField
                        name="password"
                        label="Senha *"
                        placeholder={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <FormPasswordField
                        name="passwordConfirmation"
                        label="Confirmar senha *"
                        placeholder="Repita a senha"
                      />
                    </Grid>
                  </Grid>
                )}
              </FormSection>
            </Stack>
          ),
        })}
      </Form>
    )}
  </Formik>
);

export default UserForm;
