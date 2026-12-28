import { createWorkPackage, getConfig, getCurrentUser, listAssignees, listPriorities, listProjects, listTypes, workPackageUrl } from "./openproject.js";
import { readMessage } from "./email.js";
import { pickAssignee } from "./assignee.js";
import { localizePage, message } from "./i18n.js";

localizePage();
const form = document.querySelector("#task-form");
const status = document.querySelector("#status");
const result = document.querySelector("#result");
const project = document.querySelector("#project");
const type = document.querySelector("#type");
const assignee = document.querySelector("#assignee");
const priority = document.querySelector("#priority");

function fill(select, items, label) {
  select.replaceChildren(...items.map((item) => {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = label(item);
    return option;
  }));
}

async function load() {
  const { pendingMessageId } = await browser.storage.local.get("pendingMessageId");
  if (!pendingMessageId) throw new Error("No message selected.");
  const [email, projects, me, priorities, config] = await Promise.all([
    readMessage(pendingMessageId),
    listProjects(),
    getCurrentUser().catch(() => null),
    listPriorities().catch(() => []),
    getConfig()
  ]);
  currentUser = me;
  defaultAssignee = config.defaultAssignee;
  document.querySelector("#subject").value = email.subject;
  document.querySelector("#description").value = email.description;
  fill(project, projects, (item) => item.name);
  fill(priority, priorities, (item) => item.name);
  const saved = await browser.storage.local.get(["lastProjectId", "lastTypeId", "lastAssigneeId", "lastPriorityId"]);
  if (saved.lastProjectId && projects.some((item) => String(item.id) === String(saved.lastProjectId))) {
    project.value = saved.lastProjectId;
  }
  lastAssigneeId = saved.lastAssigneeId;
  if (saved.lastPriorityId) priority.value = saved.lastPriorityId;
  await Promise.all([loadTypes(saved.lastTypeId), loadAssignees()]);
}

let currentUser = null;
let defaultAssignee = "me";
let lastAssigneeId;

async function loadAssignees() {
  const previous = assignee.value;
  const users = await listAssignees(project.value).catch(() => []);
  const { options, selectedId } = pickAssignee({ users, currentUser, defaultAssignee, lastAssigneeId, previous });
  assignee.replaceChildren(...options.map(({ id, label }) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = label;
    return option;
  }));
  assignee.value = selectedId;
}

async function loadTypes(selectedId) {
  type.replaceChildren();
  const types = await listTypes(project.value);
  fill(type, types, (item) => item.name);
  if (selectedId && types.some((item) => String(item.id) === String(selectedId))) type.value = selectedId;
}

project.addEventListener("change", () => Promise.all([loadTypes(), loadAssignees()]));
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "Creating task…";
  result.replaceChildren();
  try {
    const values = {
      projectId: project.value,
      typeId: type.value,
      subject: document.querySelector("#subject").value.trim(),
      description: document.querySelector("#description").value,
      assigneeId: assignee.value,
      priorityId: priority.value
    };
    const workPackage = await createWorkPackage(values);
    await browser.storage.local.set({
      lastProjectId: values.projectId,
      lastTypeId: values.typeId,
      lastAssigneeId: values.assigneeId,
      lastPriorityId: values.priorityId,
      pendingMessageId: null
    });
    status.textContent = message("taskCreated");
    const link = document.createElement("a");
    link.href = await workPackageUrl(workPackage);
    link.target = "_blank";
    link.textContent = message("openTask");
    result.append(link);
  } catch (error) {
    status.textContent = message("taskCreationFailed", error.message);
  }
});

try {
  await getConfig();
  await load();
} catch (error) {
  status.textContent = error.message === "CONFIGURATION_REQUIRED"
    ? "Configure OpenProject in the add-on settings first."
    : `Unable to load task form: ${error.message}`;
}
