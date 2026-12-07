import type { ReactNode } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  type SxProps,
  type Theme,
} from "@mui/material";
import DataTableHead from "./DataTableHead";
import { COLORS } from "@/shared/theme/colors";
import { useSurfaceColors } from "@/shared/theme/useSurfaceColors";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  cellSx?: SxProps<Theme>;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string | number;
  loading?: boolean;
  error?: string | null;
  emptyMessage: string;
  scrollable?: boolean;
}

const DataTable = <T,>({
  columns,
  rows,
  getRowId,
  loading = false,
  error = null,
  emptyMessage,
  scrollable = false,
}: DataTableProps<T>) => {
  const colors = useSurfaceColors();

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={6}>
        <CircularProgress
          sx={{ color: colors.isDark ? COLORS.navySoft : COLORS.navy }}
        />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <TableContainer
      component={Paper}
      sx={{
        ...(scrollable ? { overflowX: "auto" } : { overflow: "hidden" }),
      }}
    >
      <Table size="small">
        <DataTableHead columns={columns.map((column) => column.header)} />
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                align="center"
                sx={{
                  py: 5,
                  color: colors.textSecondary,
                  fontSize: 14,
                }}
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow
                key={getRowId(row)}
                hover
                sx={{
                  transition: "background-color 0.15s",
                  "&:hover": { backgroundColor: colors.rowHover },
                  "& td": {
                    borderColor: colors.border,
                    color: colors.textBody,
                    py: 1.5,
                  },
                }}
              >
                {columns.map((column) => (
                  <TableCell key={column.key} sx={column.cellSx}>
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default DataTable;
