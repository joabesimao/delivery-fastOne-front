import { Card, type CardProps } from "@mui/material";

const BorderedCard = ({ sx, ...props }: CardProps) => (
  <Card
    {...props}
    sx={[
      { border: 1, borderColor: "divider", boxShadow: "none" },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  />
);

export default BorderedCard;
