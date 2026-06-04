import type { MinionDto } from "./MinionDto";

export interface ConfigDto {
  version: string;
  minions: MinionDto[];
}
