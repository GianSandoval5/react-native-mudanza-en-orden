export type Room =
  "kitchen" | "bedroom" | "living" | "bathroom" | "office" | "other";
export type BoxStatus = "open" | "sealed" | "delivered";
export type TaskMoment = "before" | "movingDay" | "after";

export interface PackingItem {
  id: string;
  name: string;
  packed: boolean;
  fragile: boolean;
}

export interface MoveBox {
  id: string;
  label: string;
  room: Room;
  status: BoxStatus;
  destination: string;
  createdAt: string;
  items: PackingItem[];
}

export interface MoveTask {
  id: string;
  title: string;
  moment: TaskMoment;
  dueDate: string;
  completed: boolean;
  note: string;
}

export function validateBox(value: MoveBox): MoveBox {
  if (
    !value.id.trim() ||
    !value.label.trim() ||
    value.label.length > 60 ||
    value.destination.length > 80
  )
    throw new Error("Caja inválida");
  if (Number.isNaN(Date.parse(value.createdAt)))
    throw new Error("Fecha inválida");
  const ids = new Set<string>();
  value.items.forEach((item) => {
    if (
      !item.id.trim() ||
      !item.name.trim() ||
      item.name.length > 80 ||
      ids.has(item.id)
    )
      throw new Error("Contenido inválido");
    ids.add(item.id);
  });
  return value;
}

export function validateTask(value: MoveTask): MoveTask {
  if (
    !value.id.trim() ||
    !value.title.trim() ||
    value.title.length > 100 ||
    value.note.length > 240
  )
    throw new Error("Tarea inválida");
  if (Number.isNaN(Date.parse(value.dueDate)))
    throw new Error("Fecha inválida");
  return value;
}

export function addItem(box: MoveBox, item: PackingItem): MoveBox {
  if (box.status !== "open")
    throw new Error("Abre una caja nueva para añadir contenido");
  return validateBox({ ...box, items: [...box.items, item] });
}

export function toggleItem(box: MoveBox, itemId: string): MoveBox {
  if (!box.items.some((item) => item.id === itemId))
    throw new Error("El contenido ya no existe");
  return validateBox({
    ...box,
    items: box.items.map((item) =>
      item.id === itemId ? { ...item, packed: !item.packed } : item,
    ),
  });
}

export function sealBox(box: MoveBox): MoveBox {
  if (box.items.length === 0)
    throw new Error("Añade al menos un objeto antes de sellar");
  if (box.items.some((item) => !item.packed))
    throw new Error("Marca todo como empacado antes de sellar");
  return validateBox({ ...box, status: "sealed" });
}

export function deliverBox(box: MoveBox): MoveBox {
  if (box.status !== "sealed") throw new Error("La caja debe estar sellada");
  return validateBox({ ...box, status: "delivered" });
}

export function toggleTask(task: MoveTask): MoveTask {
  return validateTask({ ...task, completed: !task.completed });
}

export const roomLabel = (value: Room) =>
  ({
    kitchen: "Cocina",
    bedroom: "Dormitorio",
    living: "Sala",
    bathroom: "Baño",
    office: "Oficina",
    other: "Otro",
  })[value];
export const statusLabel = (value: BoxStatus) =>
  ({ open: "Abierta", sealed: "Sellada", delivered: "Entregada" })[value];
export const momentLabel = (value: TaskMoment) =>
  ({ before: "Antes", movingDay: "Día de mudanza", after: "Después" })[value];
