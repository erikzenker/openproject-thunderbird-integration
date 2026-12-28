import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";

test("registers a single flat conversion entry", async () => {
  const source = await readFile(new URL("../src/background.js", import.meta.url), "utf8");
  const items = new Map();
  const browser = {
    i18n: { getMessage: (key) => key },
    menus: {
      create: async (item) => {
        if (item.type && !["normal", "checkbox", "radio", "separator"].includes(item.type)) {
          throw new Error(`Invalid enumeration value "${item.type}"`);
        }
        if (item.parentId && !items.has(item.parentId)) {
          throw new Error("parent does not exist");
        }
        items.set(item.id, item);
      },
      onShown: { addListener() {} },
      onClicked: { addListener() {} },
      update: async () => {},
      refresh: async () => {}
    },
    mailTabs: { getSelectedMessages: async () => ({ messages: [] }) },
    storage: { local: { set: async () => {} } },
    tabs: { create: async () => {} },
    runtime: { getURL: (path) => path }
  };
  const context = vm.createContext({ browser });
  await vm.runInContext(`(async () => { ${source} })()`, context);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(items.size, 1);
  assert.equal(items.get("openproject-task").parentId, undefined);
  assert.equal(items.get("openproject-task").title, "convertToWorkPackage");
  for (const item of items.values()) {
    assert.deepEqual(Array.from(item.contexts), ["message_list"]);
  }
});
