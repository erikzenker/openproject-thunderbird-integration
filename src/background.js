const taskId = "openproject-task";
const messageContexts = ["message_list"];

async function initializeMenus() {
  await browser.menus.create({
    id: taskId,
    title: browser.i18n.getMessage("convertToWorkPackage"),
    contexts: messageContexts
  });
}

initializeMenus().catch((error) => console.error("OpenProject menu registration failed", error));

browser.menus.onShown.addListener(async (info, tab) => {
  if (!tab?.id || (info.contexts && !info.contexts.includes("message_list"))) {
    return;
  }
  const selected = await browser.mailTabs.getSelectedMessages(tab.id);
  await browser.menus.update(taskId, { enabled: selected.messages?.length === 1 });
  await browser.menus.refresh();
});

browser.menus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== taskId || !tab?.id) return;
  const selected = await browser.mailTabs.getSelectedMessages(tab.id);
  if (selected.messages?.length !== 1) return;
  await browser.storage.local.set({
    pendingMessageId: selected.messages[0].id,
    pendingMessageTabId: tab.id
  });
  await browser.tabs.create({ url: browser.runtime.getURL("src/create-task.html") });
});
