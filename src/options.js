import { getConfig, saveConfig, testConnection } from "./openproject.js";
import { localizePage, message } from "./i18n.js";

localizePage();
const form = document.querySelector("#settings-form");
const status = document.querySelector("#status");
const config = await getConfig();
document.querySelector("#url").value = config.openProjectUrl;
document.querySelector("#token").value = config.apiToken;
document.querySelector("#default-assignee").value = config.defaultAssignee;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.className = "";
  status.textContent = "Testing connection…";
  try {
    await saveConfig(document.querySelector("#url").value, document.querySelector("#token").value, document.querySelector("#default-assignee").value);
    await testConnection();
    status.className = "success";
    status.textContent = `✓ ${message("connectionSuccessful")}`;
  } catch (error) {
    status.className = "failure";
    status.textContent = `✗ ${message("connectionFailed", error.message)}`;
  }
});
