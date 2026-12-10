import { useState } from "react";

interface FormDialogState<T> {
  open: boolean;
  record: T | null;
}

export const useFormDialogState = <T>(initialOpen = false) => {
  const [state, setState] = useState<FormDialogState<T>>({
    open: initialOpen,
    record: null,
  });

  return {
    open: state.open,
    record: state.record,
    openCreate: () => setState({ open: true, record: null }),
    openEdit: (record: T) => setState({ open: true, record }),
    openView: (record: T) => setState({ open: true, record }),
    close: () => setState((current) => ({ ...current, open: false })),
  };
};
