import { MoveBox, MoveTask, validateBox, validateTask } from "../domain/models";

export type MoveBoxDto = MoveBox;
export type MoveTaskDto = MoveTask;
export const boxFromDto = (raw: MoveBoxDto): MoveBox =>
  validateBox({ ...raw, items: raw.items ?? [] });
export const boxToDto = (value: MoveBox): MoveBoxDto => ({
  ...validateBox(value),
});
export const taskFromDto = (raw: MoveTaskDto): MoveTask =>
  validateTask({ ...raw, note: raw.note ?? "" });
export const taskToDto = (value: MoveTask): MoveTaskDto => ({
  ...validateTask(value),
});
