import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { CATEGORIES, NoteError, NoteStore } from "./notes.js";

const store = new NoteStore();
const server = new McpServer({ name: "notes", version: "1.0.0" });

function ok(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}

function run(fn: () => unknown) {
  try {
    return ok(fn());
  } catch (err) {
    if (err instanceof NoteError) {
      return {
        isError: true,
        content: [{ type: "text" as const, text: err.message }],
      };
    }
    throw err;
  }
}

const category = z.enum(CATEGORIES);
const limit = z
  .number()
  .int()
  .min(1)
  .max(100)
  .optional()
  .describe("Maximum number of notes to return, from 1 to 100. Defaults to 20.");

server.registerTool(
  "add_note",
  {
    title: "Add note",
    description:
      "Create a new note and return it as JSON with its generated id, title, body, category and createdAt timestamp.",
    inputSchema: {
      title: z.string().min(1).max(120).describe("Short title of the note, 1 to 120 characters."),
      body: z.string().max(10000).describe("Full text of the note, up to 10000 characters."),
      category: category
        .optional()
        .describe("Category to file the note under. Defaults to personal."),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
  },
  ({ title, body, category }) => run(() => store.add(title, body, category)),
);

server.registerTool(
  "get_note",
  {
    title: "Get note",
    description:
      "Look up one note by id and return it as JSON with its id, title, body, category and createdAt timestamp. Returns an error if the id does not exist.",
    inputSchema: {
      id: z.string().min(1).describe("Id of the note, as returned by add_note or list_notes."),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  ({ id }) => run(() => store.get(id)),
);

server.registerTool(
  "list_notes",
  {
    title: "List notes",
    description:
      "List stored notes in creation order and return a JSON array of notes, optionally filtered by category. The array is empty when there are no notes.",
    inputSchema: {
      category: category.optional().describe("Only return notes in this category. Omit to return all categories."),
      limit,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  ({ category, limit }) => run(() => store.list(category, limit)),
);

server.registerTool(
  "search_notes",
  {
    title: "Search notes",
    description:
      "Find notes whose title or body contains the query text, ignoring case, and return a JSON array of matching notes. The array is empty when nothing matches.",
    inputSchema: {
      query: z.string().min(1).describe("Text to look for in note titles and bodies. Must not be empty."),
      limit,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  ({ query, limit }) => run(() => store.search(query, limit)),
);

server.registerTool(
  "delete_note",
  {
    title: "Delete note",
    description:
      "Permanently delete one note by id and return the deleted note as JSON. Returns an error if the id does not exist.",
    inputSchema: {
      id: z.string().min(1).describe("Id of the note to delete, as returned by add_note or list_notes."),
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: false,
      openWorldHint: false,
    },
  },
  ({ id }) => run(() => store.delete(id)),
);

await server.connect(new StdioServerTransport());
