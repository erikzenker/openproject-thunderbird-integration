const DEFAULT_API_PATH = "/api/v3";

export async function getConfig() {
  const { openProjectUrl = "", apiToken = "", defaultAssignee = "me" } = await browser.storage.local.get([
    "openProjectUrl",
    "apiToken",
    "defaultAssignee"
  ]);
  return { openProjectUrl: openProjectUrl.replace(/\/+$/, ""), apiToken, defaultAssignee };
}

export async function saveConfig(openProjectUrl, apiToken, defaultAssignee = "me") {
  await browser.storage.local.set({
    openProjectUrl: openProjectUrl.trim().replace(/\/+$/, ""),
    apiToken: apiToken.trim(),
    defaultAssignee
  });
}

export async function request(path, options = {}) {
  const config = await getConfig();
  if (!config.openProjectUrl || !config.apiToken) {
    throw new Error("CONFIGURATION_REQUIRED");
  }

  const response = await fetch(`${config.openProjectUrl}${DEFAULT_API_PATH}${path}`, {
    ...options,
    headers: {
      Accept: "application/hal+json",
      "Content-Type": "application/json",
      Authorization: `Basic ${btoa(`apikey:${config.apiToken}`)}`,
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.json();
      detail = body.message || body.errorIdentifier || "";
    } catch {
      detail = "";
    }
    const error = new Error(detail || `HTTP_${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.status === 204 ? null : response.json();
}

export async function testConnection() {
  return request("/projects?filters=[]&pageSize=1");
}

export async function listProjects() {
  const projects = [];
  let offset = 1;
  while (true) {
    const page = await request(`/projects?pageSize=100&offset=${offset}`);
    projects.push(...(page._embedded?.elements || []));
    if (!page._links?.next || projects.length >= (page.total || 0)) return projects;
    offset += 100;
  }
}

export async function listTypes(projectId) {
  const page = await request(`/projects/${encodeURIComponent(projectId)}/types`);
  return page._embedded?.elements || [];
}

export async function listUsers() {
  const page = await request("/users?pageSize=100");
  return page._embedded?.elements || [];
}

export async function getCurrentUser() {
  return request("/users/me");
}

export async function listAssignees(projectId) {
  try {
    const page = await request(`/projects/${encodeURIComponent(projectId)}/available_assignees`);
    return page._embedded?.elements || [];
  } catch {
    return listUsers();
  }
}

export async function listPriorities() {
  const page = await request("/priorities?pageSize=100");
  return page._embedded?.elements || [];
}

export async function createWorkPackage({ projectId, typeId, subject, description, assigneeId, priorityId }) {
  const body = {
    subject,
    description: { format: "markdown", raw: description },
    _links: {
      project: { href: `/api/v3/projects/${projectId}` },
      type: { href: `/api/v3/types/${typeId}` }
    }
  };
  if (assigneeId) body._links.assignee = { href: `/api/v3/users/${assigneeId}` };
  if (priorityId) body._links.priority = { href: `/api/v3/priorities/${priorityId}` };
  return request("/work_packages", {
    method: "POST",
    body: JSON.stringify(body)
  });
}

export async function workPackageUrl(workPackage) {
  const href = workPackage?._links?.self?.href || "";
  const config = await getConfig();
  const base = href.replace(/\/api\/v3\/work_packages\/\d+$/, "") || config.openProjectUrl;
  return `${base}/work_packages/${workPackage.id}`;
}
