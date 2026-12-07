import { TableCell, TableHead, TableRow } from "@mui/material";

interface DataTableHeadProps {
  columns: string[];
}

const DataTableHead = ({ columns }: DataTableHeadProps) => (
  <TableHead>
    <TableRow>
      {columns.map((column) => (
        <TableCell key={column} sx={{ whiteSpace: "nowrap", py: 1.5 }}>
          {column}
        </TableCell>
      ))}
    </TableRow>
  </TableHead>
);

export default DataTableHead;
