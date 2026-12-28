function collectText(part, result) {
  if (!part) return;
  if (part.body && typeof part.body === "string") {
    const contentType = (part.contentType || "").toLowerCase();
    if (contentType.startsWith("text/plain")) result.plain.push(part.body);
    if (contentType.startsWith("text/html")) result.html.push(part.body);
  }
  (part.parts || []).forEach((child) => collectText(child, result));
}

function htmlToText(html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  template.content.querySelectorAll("script,style,iframe,object,embed,img").forEach((node) => node.remove());
  return template.content.textContent.replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
}

export async function readMessage(messageId) {
  const message = await browser.messages.get(messageId);
  const full = await browser.messages.getFull(messageId);
  const parts = { plain: [], html: [] };
  collectText(full, parts);
  const body = (parts.plain.join("\n\n") || htmlToText(parts.html.join("\n\n"))).trim();
  const addresses = (items) => (Array.isArray(items) ? items : [items])
    .filter(Boolean)
    .map((item) => typeof item === "string" ? item : item.email || item.name || "")
    .filter(Boolean)
    .join(", ");
  const date = message.date ? new Date(message.date).toISOString() : "";
  const description = [
    `From: ${addresses(message.author)}`,
    `To: ${addresses(message.recipients)}`,
    `Cc: ${addresses(message.ccList)}`,
    `Date: ${date}`,
    `Subject: ${message.subject || ""}`,
    "",
    body
  ].filter((line, index, all) => line || index === all.length - 1).join("\n");
  return { subject: message.subject || "", description };
}
