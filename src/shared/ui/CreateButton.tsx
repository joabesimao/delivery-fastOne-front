import { Button, type ButtonProps } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";

const CreateButton = ({ children, ...props }: ButtonProps) => (
  <Button variant="contained" startIcon={<AddRoundedIcon />} {...props}>
    {children}
  </Button>
);

export default CreateButton;
