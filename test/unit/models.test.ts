import {
  addItem,
  deliverBox,
  sealBox,
  toggleItem,
  toggleTask,
  validateBox,
  validateTask,
} from "../../src/features/moves/domain/models";
import { moveBox, moveTask } from "../support/fixtures";

describe("reglas de mudanza", () => {
  test("valida campos, fechas e identificadores", () => {
    expect(() => validateBox(moveBox({ label: " " }))).toThrow("Caja inválida");
    expect(() => validateTask(moveTask({ dueDate: "mañana" }))).toThrow(
      "Fecha",
    );
    const box = moveBox();
    expect(() => addItem(box, box.items[0]!)).toThrow("Contenido inválido");
  });
  test("solo sella cuando todo está empacado", () => {
    expect(() => sealBox(moveBox())).toThrow("Marca todo");
    const packed = toggleItem(moveBox(), "item-1");
    expect(sealBox(packed).status).toBe("sealed");
    expect(() => sealBox(moveBox({ items: [] }))).toThrow("al menos");
  });
  test("entrega únicamente una caja sellada", () => {
    expect(() => deliverBox(moveBox())).toThrow("sellada");
    expect(deliverBox(moveBox({ status: "sealed" })).status).toBe("delivered");
    expect(() =>
      addItem(moveBox({ status: "sealed" }), {
        id: "new",
        name: "Libro",
        packed: false,
        fragile: false,
      }),
    ).toThrow("Abre una caja");
  });
  test("alterna objetos y tareas existentes", () => {
    expect(toggleItem(moveBox(), "item-1").items[0]?.packed).toBe(true);
    expect(() => toggleItem(moveBox(), "missing")).toThrow("no existe");
    expect(toggleTask(moveTask()).completed).toBe(true);
  });
});
