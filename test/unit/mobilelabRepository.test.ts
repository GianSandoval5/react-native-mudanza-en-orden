import {
  DataFailure,
  FetchClient,
  MobileLabMoveRepository,
} from "../../src/features/moves/data/mobilelabRepository";
import { boxToDto, taskToDto } from "../../src/features/moves/data/dto";
import { moveBox, moveTask } from "../support/fixtures";

const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
describe("adaptador MobileLab", () => {
  test("lista los dos recursos declarados", async () => {
    const client = jest.fn(async (url: string) =>
      response(
        url.endsWith("move-boxes")
          ? [boxToDto(moveBox())]
          : [taskToDto(moveTask())],
      ),
    ) as unknown as FetchClient;
    const repository = new MobileLabMoveRepository("http://local", client);
    await expect(repository.listBoxes()).resolves.toHaveLength(1);
    await expect(repository.listTasks()).resolves.toHaveLength(1);
    expect(client).toHaveBeenCalledWith(
      "http://local/api/move-boxes",
      expect.any(Object),
    );
  });
  test("guarda con PUT y elimina con id codificado", async () => {
    const client = jest.fn(async (url: string) =>
      response(
        url.includes("move-tasks")
          ? taskToDto(moveTask())
          : boxToDto(moveBox()),
      ),
    ) as unknown as FetchClient;
    const repository = new MobileLabMoveRepository("http://local", client);
    await repository.saveBox(moveBox());
    await repository.saveTask(moveTask());
    await repository.removeBox("box 1");
    expect(client).toHaveBeenCalledWith(
      "http://local/api/move-boxes/box-1",
      expect.objectContaining({ method: "PUT" }),
    );
    expect(client).toHaveBeenCalledWith(
      "http://local/api/move-boxes/box%201",
      expect.objectContaining({ method: "DELETE" }),
    );
  });
  test("traduce errores HTTP, JSON y de red", async () => {
    const http = jest.fn(async () =>
      response({}, 503),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabMoveRepository("http://local", http).listBoxes(),
    ).rejects.toEqual(new DataFailure("MobileLab respondió 503."));
    const invalid = jest.fn(async () =>
      response({ nope: true }),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabMoveRepository("http://local", invalid).listTasks(),
    ).rejects.toThrow("datos no válidos");
    const network = jest.fn(async () =>
      Promise.reject(new Error("offline")),
    ) as unknown as FetchClient;
    await expect(
      new MobileLabMoveRepository("http://local", network).listBoxes(),
    ).rejects.toThrow("conectar");
  });
});
