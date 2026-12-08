import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import { NoteError, NoteStore } from "../dist/notes.js";

describe("NoteStore", () => {
  let store;

  beforeEach(() => {
    store = new NoteStore();
  });

  it("adds and gets a note", () => {
    const note = store.add("  Groceries ", "milk, eggs", "personal");
    assert.equal(note.title, "Groceries");
    assert.deepEqual(store.get(note.id), note);
  });

  it("defaults the category to personal", () => {
    assert.equal(store.add("a", "b").category, "personal");
  });

  it("rejects an empty title and an oversized body", () => {
    assert.throws(() => store.add("   ", "x"), NoteError);
    assert.throws(() => store.add("t", "x".repeat(10_001)), NoteError);
  });

  it("rejects an unknown id", () => {
    assert.throws(() => store.get("missing"), NoteError);
    assert.throws(() => store.delete("missing"), NoteError);
  });

  it("lists by category with a limit", () => {
    store.add("a", "", "work");
    store.add("b", "", "idea");
    store.add("c", "", "work");
    assert.equal(store.list("work").length, 2);
    assert.equal(store.list(undefined, 1).length, 1);
    assert.throws(() => store.list(undefined, 0), NoteError);
  });

  it("searches titles and bodies ignoring case", () => {
    store.add("Standup", "discuss release", "work");
    store.add("Ideas", "a new CLI", "idea");
    assert.equal(store.search("RELEASE").length, 1);
    assert.equal(store.search("ideas").length, 1);
    assert.equal(store.search("nothing").length, 0);
    assert.throws(() => store.search("  "), NoteError);
  });

  it("deletes a note", () => {
    const note = store.add("a", "b");
    assert.equal(store.delete(note.id).id, note.id);
    assert.throws(() => store.get(note.id), NoteError);
  });
});
