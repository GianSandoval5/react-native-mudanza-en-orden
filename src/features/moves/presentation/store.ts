import { MoveBox, MoveTask } from "../domain/models";
import { MoveRepository } from "../domain/repository";

type Listener = () => void;
export class MoveStore {
  boxes: MoveBox[] = [];
  tasks: MoveTask[] = [];
  loading = false;
  error?: string;
  private listeners = new Set<Listener>();
  constructor(private readonly repository: MoveRepository) {}
  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  private emit() {
    this.listeners.forEach((listener) => listener());
  }
  boxById(id: string) {
    return this.boxes.find((box) => box.id === id);
  }
  progress() {
    const total = this.boxes.reduce((sum, box) => sum + box.items.length, 0);
    const packed = this.boxes.reduce(
      (sum, box) => sum + box.items.filter((item) => item.packed).length,
      0,
    );
    return {
      total,
      packed,
      percent: total === 0 ? 0 : Math.round((packed / total) * 100),
    };
  }
  async refresh() {
    await this.run(async () => {
      [this.boxes, this.tasks] = await Promise.all([
        this.repository.listBoxes(),
        this.repository.listTasks(),
      ]);
    });
  }
  async saveBox(value: MoveBox) {
    let ok = false;
    await this.run(async () => {
      const saved = await this.repository.saveBox(value);
      this.boxes = [...this.boxes.filter((box) => box.id !== saved.id), saved];
      ok = true;
    });
    return ok;
  }
  async saveTask(value: MoveTask) {
    let ok = false;
    await this.run(async () => {
      const saved = await this.repository.saveTask(value);
      this.tasks = [
        ...this.tasks.filter((task) => task.id !== saved.id),
        saved,
      ];
      ok = true;
    });
    return ok;
  }
  async removeBox(id: string) {
    let ok = false;
    await this.run(async () => {
      await this.repository.removeBox(id);
      this.boxes = this.boxes.filter((box) => box.id !== id);
      ok = true;
    });
    return ok;
  }
  private async run(operation: () => Promise<void>) {
    if (this.loading) return;
    this.loading = true;
    this.error = undefined;
    this.emit();
    try {
      await operation();
    } catch (error) {
      this.error = error instanceof Error ? error.message : "Error inesperado";
    } finally {
      this.loading = false;
      this.emit();
    }
  }
}
