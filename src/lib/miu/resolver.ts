import { commandToRow } from "./catalog";
import { filterAndRankCommands } from "./fuzzy";
import type { MiuCommand, MiuRow } from "./types";

export interface ResolveMiuQueryInput {
  rawQuery: string;
  commands: MiuCommand[];
  recents: MiuRow[];
}

/**
 * Default view: navigation commands first, then recent, then the rest.
 * Typing filters all commands (no automatic logging/ask suggestions).
 */
export function resolveMiuQuery(input: ResolveMiuQueryInput): MiuRow[] {
  const query = input.rawQuery.trim();
  if (!query) {
    const navigation = input.commands
      .filter((command) => command.group === "navigate")
      .map((command) => commandToRow(command));
    const rest = input.commands
      .filter((command) => command.group !== "navigate")
      .map((command) => commandToRow(command));
    return [...navigation, ...input.recents, ...rest];
  }
  const cleaned = query.startsWith(">") ? query.slice(1).trim() : query;
  if (!cleaned) {
    return input.commands.map((command) => commandToRow(command));
  }
  return filterAndRankCommands(input.commands, cleaned).map(({ command }) =>
    commandToRow(command, "Commands"),
  );
}
