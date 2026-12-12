import { MoveBox, MoveTask } from "../../src/features/moves/domain/models";
import { MoveRepository } from "../../src/features/moves/domain/repository";

export const moveBox = (overrides: Partial<MoveBox> = {}): MoveBox => ({
  id: "box-1",
  label: "Cocina 01",
  room: "kitchen",
  status: "open",
  destination: "Estante alto",
  createdAt: "2026-12-12T10:00:00.000Z",
  items: [{ id: "item-1", name: "6 tazas demo", packed: false, fragile: true }],
  ...overrides,
});
export const moveTask = (overrides: Partial<MoveTask> = {}): MoveTask => ({
  id: "task-1",
  title: "Confirmar transporte demo",
  moment: "before",
  dueDate: "2026-12-13T10:00:00.000Z",
  completed: false,
  note: "Dato sintético",
  ...overrides,
});

export class MemoryRepository implements MoveRepository {
  failure?: Error;
  constructor(
    public boxes: MoveBox[] = [],
    public tasks: MoveTask[] = [],
  ) {}
  async listBoxes() {
    if (this.failure) throw this.failure;
    return [...this.boxes];
  }
  async listTasks() {
    if (this.failure) throw this.failure;
    return [...this.tasks];
  }
  async saveBox(value: MoveBox) {
    if (this.failure) throw this.failure;
    this.boxes = [...this.boxes.filter((item) => item.id !== value.id), value];
    return value;
  }
  async saveTask(value: MoveTask) {
    if (this.failure) throw this.failure;
    this.tasks = [...this.tasks.filter((item) => item.id !== value.id), value];
    return value;
  }
  async removeBox(id: string) {
    if (this.failure) throw this.failure;
    this.boxes = this.boxes.filter((item) => item.id !== id);
  }
}
