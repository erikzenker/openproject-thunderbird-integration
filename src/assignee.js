export function pickAssignee({ users, currentUser, defaultAssignee, lastAssigneeId, previous }) {
  const label = (user) => user.name || user.login;
  const list = users.map((user) => ({ id: String(user.id), label: label(user) }));
  if (currentUser && !list.some((item) => item.id === String(currentUser.id))) {
    list.unshift({ id: String(currentUser.id), label: label(currentUser) });
  }
  const has = (id) => id !== undefined && id !== null && id !== "" && list.some((item) => item.id === String(id));
  const preferred = defaultAssignee === "last" ? lastAssigneeId : defaultAssignee === "me" ? currentUser?.id : undefined;
  const selectedId = has(previous) ? String(previous) : has(preferred) ? String(preferred) : "";
  return { options: [{ id: "", label: "—" }, ...list], selectedId };
}
