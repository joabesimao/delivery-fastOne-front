import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useFormDialogState } from "./useFormDialogState";

describe("useFormDialogState", () => {
  it("começa fechado por padrão", () => {
    const { result } = renderHook(() => useFormDialogState<number>());
    expect(result.current.open).toBe(false);
    expect(result.current.record).toBeNull();
  });

  it("pode começar aberto para cadastro", () => {
    const { result } = renderHook(() => useFormDialogState<number>(true));
    expect(result.current.open).toBe(true);
    expect(result.current.record).toBeNull();
  });

  it("abre para editar e mantém o registro ao fechar", () => {
    const { result } = renderHook(() => useFormDialogState<number>());
    act(() => result.current.openEdit(7));
    expect(result.current).toMatchObject({ open: true, record: 7 });
    act(() => result.current.close());
    expect(result.current).toMatchObject({ open: false, record: 7 });
  });

  it("abrir cadastro limpa o registro", () => {
    const { result } = renderHook(() => useFormDialogState<number>());
    act(() => result.current.openEdit(7));
    act(() => result.current.openCreate());
    expect(result.current).toMatchObject({ open: true, record: null });
  });

  it("abre para visualizar com o registro", () => {
    const { result } = renderHook(() => useFormDialogState<number>());
    act(() => result.current.openView(4));
    expect(result.current).toMatchObject({ open: true, record: 4 });
  });
});
