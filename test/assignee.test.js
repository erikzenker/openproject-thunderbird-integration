import test from "node:test";
import assert from "node:assert/strict";
import { pickAssignee } from "../src/assignee.js";

const users = [{ id: 1, name: "A" }, { id: 2, name: "B" }];

test("defaults to current user and keeps blank option", () => {
  const r = pickAssignee({ users, currentUser: { id: 2, name: "B" }, defaultAssignee: "me" });
  assert.equal(r.selectedId, "2");
  assert.equal(r.options[0].id, "");
});

test("adds current user when list is empty", () => {
  const r = pickAssignee({ users: [], currentUser: { id: 5, name: "Me" }, defaultAssignee: "me" });
  assert.equal(r.selectedId, "5");
});

test("last and none modes", () => {
  assert.equal(pickAssignee({ users, currentUser: { id: 2 }, defaultAssignee: "last", lastAssigneeId: "1" }).selectedId, "1");
  assert.equal(pickAssignee({ users, currentUser: { id: 2 }, defaultAssignee: "none" }).selectedId, "");
});

test("keeps previous selection when still available", () => {
  assert.equal(pickAssignee({ users, currentUser: { id: 2 }, defaultAssignee: "me", previous: "1" }).selectedId, "1");
});
