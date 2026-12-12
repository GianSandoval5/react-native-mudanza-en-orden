import { MobileLabMoveRepository } from "../src/features/moves/data/mobilelabRepository";
import { MoveBox, MoveTask } from "../src/features/moves/domain/models";

async function main() {
  const baseUrl = process.argv[2];
  const phase = process.argv[3];
  if (!baseUrl || !phase)
    throw new Error("Uso: integration <url> <write|verify>");
  const repository = new MobileLabMoveRepository(baseUrl);
  const box: MoveBox = {
    id: "integration-box-persistence",
    label: "Caja de persistencia",
    room: "other",
    status: "open",
    destination: "Sandbox",
    createdAt: "2026-12-12T00:00:00.000Z",
    items: [],
  };
  const task: MoveTask = {
    id: "integration-task-persistence",
    title: "Comprobar reinicio",
    moment: "before",
    dueDate: "2026-12-13T00:00:00.000Z",
    completed: false,
    note: "Dato sintético aislado",
  };
  if (phase === "write") {
    await repository.saveBox(box);
    await repository.saveTask(task);
    if (!(await repository.listBoxes()).some((item) => item.id === box.id))
      throw new Error("CRUD de cajas no confirmó escritura");
    if (!(await repository.listTasks()).some((item) => item.id === task.id))
      throw new Error("CRUD de tareas no confirmó escritura");
    return;
  }
  if (
    !(await repository.listBoxes()).some((item) => item.id === box.id) ||
    !(await repository.listTasks()).some((item) => item.id === task.id)
  )
    throw new Error("Los datos no persistieron tras reiniciar");
  await repository.removeBox(box.id);
  if ((await repository.listBoxes()).some((item) => item.id === box.id))
    throw new Error("DELETE no retiró la caja");
}
void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
