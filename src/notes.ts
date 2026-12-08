export const CATEGORIES = ["personal", "work", "idea"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Note {
  id: string;
  title: string;
  body: string;
  category: Category;
  createdAt: string;
}

export class NoteError extends Error {}

const MAX_TITLE = 120;
const MAX_BODY = 10_000;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function checkLimit(limit: number | undefined): number {
  const value = limit ?? DEFAULT_LIMIT;
  if (!Number.isInteger(value) || value < 1 || value > MAX_LIMIT) {
    throw new NoteError(`limit must be an integer from 1 to ${MAX_LIMIT}`);
  }
  return value;
}

export class NoteStore {
  private readonly notes = new Map<string, Note>();
  private nextId = 1;

  add(title: string, body: string, category: Category = "personal"): Note {
    const trimmed = title.trim();
    if (trimmed.length === 0 || trimmed.length > MAX_TITLE) {
      throw new NoteError(`title must be 1 to ${MAX_TITLE} characters`);
    }
    if (body.length > MAX_BODY) {
      throw new NoteError(`body must be at most ${MAX_BODY} characters`);
    }
    if (!CATEGORIES.includes(category)) {
      throw new NoteError(`category must be one of: ${CATEGORIES.join(", ")}`);
    }
    const note: Note = {
      id: `n${this.nextId++}`,
      title: trimmed,
      body,
      category,
      createdAt: new Date().toISOString(),
    };
    this.notes.set(note.id, note);
    return note;
  }

  get(id: string): Note {
    const note = this.notes.get(id);
    if (!note) {
      throw new NoteError(`no note with id "${id}"`);
    }
    return note;
  }

  list(category?: Category, limit?: number): Note[] {
    const max = checkLimit(limit);
    return [...this.notes.values()]
      .filter((n) => category === undefined || n.category === category)
      .slice(0, max);
  }

  search(query: string, limit?: number): Note[] {
    const needle = query.trim().toLowerCase();
    if (needle.length === 0) {
      throw new NoteError("query must not be empty");
    }
    const max = checkLimit(limit);
    return [...this.notes.values()]
      .filter(
        (n) =>
          n.title.toLowerCase().includes(needle) ||
          n.body.toLowerCase().includes(needle),
      )
      .slice(0, max);
  }

  delete(id: string): Note {
    const note = this.get(id);
    this.notes.delete(id);
    return note;
  }
}
