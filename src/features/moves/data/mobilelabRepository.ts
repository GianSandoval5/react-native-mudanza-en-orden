import { MoveRepository } from "../domain/repository";
import { MoveBox, MoveTask } from "../domain/models";
import {
  boxFromDto,
  boxToDto,
  MoveBoxDto,
  MoveTaskDto,
  taskFromDto,
  taskToDto,
} from "./dto";

export class DataFailure extends Error {}
export type FetchClient = typeof fetch;

export class MobileLabMoveRepository implements MoveRepository {
  constructor(
    private readonly baseUrl: string,
    private readonly client: FetchClient = fetch,
    private readonly timeoutMs = 5000,
  ) {}

  private uri(resource: "move-boxes" | "move-tasks", id?: string) {
    return `${this.baseUrl}/api/${resource}${id ? `/${encodeURIComponent(id)}` : ""}`;
  }

  private async send(url: string, init?: RequestInit): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.client(url, {
        ...init,
        signal: controller.signal,
      });
      if (!response.ok)
        throw new DataFailure(`MobileLab respondió ${response.status}.`);
      return response;
    } catch (error) {
      if (error instanceof DataFailure) throw error;
      throw new DataFailure("No se pudo conectar con MobileLab.");
    } finally {
      clearTimeout(timer);
    }
  }

  private async list<T>(
    resource: "move-boxes" | "move-tasks",
    convert: (raw: unknown) => T,
  ): Promise<T[]> {
    try {
      const raw = await (await this.send(this.uri(resource))).json();
      if (!Array.isArray(raw)) throw new Error();
      return (raw as unknown[]).map(convert);
    } catch (error) {
      if (error instanceof DataFailure) throw error;
      throw new DataFailure("MobileLab devolvió datos no válidos.");
    }
  }

  listBoxes() {
    return this.list("move-boxes", (raw) => boxFromDto(raw as MoveBoxDto));
  }
  listTasks() {
    return this.list("move-tasks", (raw) => taskFromDto(raw as MoveTaskDto));
  }

  private async save<T>(
    resource: "move-boxes" | "move-tasks",
    id: string,
    body: unknown,
    convert: (raw: unknown) => T,
  ): Promise<T> {
    const response = await this.send(this.uri(resource, id), {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    try {
      return convert(await response.json());
    } catch {
      throw new DataFailure("MobileLab no confirmó el cambio.");
    }
  }

  saveBox(value: MoveBox) {
    return this.save("move-boxes", value.id, boxToDto(value), (raw) =>
      boxFromDto(raw as MoveBoxDto),
    );
  }
  saveTask(value: MoveTask) {
    return this.save("move-tasks", value.id, taskToDto(value), (raw) =>
      taskFromDto(raw as MoveTaskDto),
    );
  }
  async removeBox(id: string) {
    await this.send(this.uri("move-boxes", id), { method: "DELETE" });
  }
}
