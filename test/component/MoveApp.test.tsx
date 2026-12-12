import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { MoveApp } from "../../src/features/moves/presentation/MoveApp";
import { MoveStore } from "../../src/features/moves/presentation/store";
import { MemoryRepository } from "../support/fixtures";

test("muestra estado vacío y valida el formulario crítico", async () => {
  const store = new MoveStore(new MemoryRepository());
  const screen = render(<MoveApp store={store} endpoint="http://local" />);
  await waitFor(() => expect(screen.getByText("0% empacado")).toBeTruthy());
  fireEvent.press(screen.getByText("＋ Registrar una caja"));
  fireEvent.press(screen.getByTestId("save-box"));
  expect(screen.getByText("Pon una etiqueta reconocible")).toBeTruthy();
  fireEvent.changeText(screen.getByLabelText("Etiqueta"), "Libros 01");
  fireEvent.press(screen.getByTestId("save-box"));
  await waitFor(() => expect(store.boxes[0]?.label).toBe("Libros 01"));
});
