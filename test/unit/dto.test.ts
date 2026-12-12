import {
  boxFromDto,
  boxToDto,
  taskFromDto,
  taskToDto,
} from "../../src/features/moves/data/dto";
import { moveBox, moveTask } from "../support/fixtures";

test("serializa cajas y tareas sin perder información", () => {
  expect(boxFromDto(boxToDto(moveBox()))).toEqual(moveBox());
  expect(taskFromDto(taskToDto(moveTask()))).toEqual(moveTask());
});

test("normaliza colecciones y notas ausentes", () => {
  const box = boxToDto(moveBox()) as unknown as Record<string, unknown>;
  delete box.items;
  const task = taskToDto(moveTask()) as unknown as Record<string, unknown>;
  delete task.note;
  expect(boxFromDto(box as never).items).toEqual([]);
  expect(taskFromDto(task as never).note).toBe("");
});
