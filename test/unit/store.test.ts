import { MoveStore } from "../../src/features/moves/presentation/store";
import { MemoryRepository, moveBox, moveTask } from "../support/fixtures";

describe("estado de mudanza", () => {
  test("carga, calcula avance, guarda y elimina", async () => {
    const repository = new MemoryRepository([moveBox()], [moveTask()]);
    const store = new MoveStore(repository);
    const listener = jest.fn();
    store.subscribe(listener);
    await store.refresh();
    expect(store.progress()).toEqual({ total: 1, packed: 0, percent: 0 });
    await store.saveBox(
      moveBox({ items: [{ ...moveBox().items[0]!, packed: true }] }),
    );
    expect(store.progress().percent).toBe(100);
    await store.saveTask(moveTask({ completed: true }));
    expect(store.tasks[0]?.completed).toBe(true);
    await store.removeBox("box-1");
    expect(store.boxes).toHaveLength(0);
    expect(listener).toHaveBeenCalled();
  });
  test("conserva datos previos y expone errores", async () => {
    const repository = new MemoryRepository([moveBox()], []);
    const store = new MoveStore(repository);
    await store.refresh();
    repository.failure = new Error("Servicio detenido");
    await store.refresh();
    expect(store.error).toBe("Servicio detenido");
    expect(store.boxes).toHaveLength(1);
    expect(store.loading).toBe(false);
  });
});
