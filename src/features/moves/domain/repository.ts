import { MoveBox, MoveTask } from "./models";

export interface MoveRepository {
  listBoxes(): Promise<MoveBox[]>;
  listTasks(): Promise<MoveTask[]>;
  saveBox(value: MoveBox): Promise<MoveBox>;
  saveTask(value: MoveTask): Promise<MoveTask>;
  removeBox(id: string): Promise<void>;
}
