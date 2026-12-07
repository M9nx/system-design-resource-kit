import { encodeBase64, utf8Bytes } from "./bytes.js";
import { escapeHtml } from "./http.js";

const progressKeys = ["format", "version", "completedPhases", "studiedSkills", "lastSkill"];

export function progressFlagsOnly(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  if (value.format !== "system-design-resource-kit-progress" || value.version !== 1) return null;
  if (!Array.isArray(value.completedPhases) || !Array.isArray(value.studiedSkills)) return null;
  if (value.completedPhases.length > 100 || value.studiedSkills.length > 10000) return null;
  const phases = [];
  for (let index = 0; index < value.completedPhases.length; index += 1) {
    const phase = value.completedPhases[index];
    if (!Object.hasOwn(value.completedPhases, index) || !Number.isInteger(phase) || phase < 0 || phase > 6) return null;
    phases.push(phase);
  }
  const skills = [];
  for (let index = 0; index < value.studiedSkills.length; index += 1) {
    const skill = value.studiedSkills[index];
    if (!Object.hasOwn(value.studiedSkills, index) || !Number.isInteger(skill) || skill < 1 || skill > 100000) return null;
    skills.push(skill);
  }
  if (value.lastSkill !== null && (!Number.isInteger(value.lastSkill) || value.lastSkill < 1 || value.lastSkill > 100000)) return null;
  return {
    format: value.format,
    version: 1,
    completedPhases: phases,
    studiedSkills: skills,
    lastSkill: value.lastSkill
  };
}

export function eligibleSubscribers(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.filter(row => row && row.purpose === "newsletter" && row.confirmed_at && !row.unsubscribed_at);
}

export function buildNewsletterEmail({ from, to, subject, text, html, unsubscribeUrl }) {
  return {
    from,
    to: [to],
    subject,
    text: `${text}\n\nUnsubscribe: ${unsubscribeUrl}`,
    html: `${html}<p><a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe</a></p>`,
    headers: {
      "List-Unsubscribe": `<${unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
    }
  };
}

export function newsletterLink(message) {
  const header = message?.headers?.["List-Unsubscribe"] || "";
  const match = header.match(/^<([^>]+)>$/);
  return match ? match[1] : "";
}

export function newsletterMessages(rows, render) {
  return eligibleSubscribers(rows).map(row => {
    const message = render(row);
    const link = newsletterLink(message);
    if (!link || !message.text.includes(link) || !message.html.includes(link)) {
      throw new Error("newsletter missing unsubscribe link");
    }
    if (message.headers["List-Unsubscribe-Post"] !== "List-Unsubscribe=One-Click") {
      throw new Error("newsletter missing List-Unsubscribe-Post");
    }
    return message;
  });
}

export function buildConfirmEmail({ from, to, confirmUrl, unsubscribeUrl }) {
  const text = [
    "Confirm your subscription to lesson notes from the System Design Resource Kit.",
    "No newsletter is sent until you open this link:",
    confirmUrl,
    "",
    `Unsubscribe: ${unsubscribeUrl}`
  ].join("\n");
  const html = `<p>Confirm your subscription to lesson notes from the System Design Resource Kit.</p><p>No newsletter is sent until you open this link.</p><p><a href="${escapeHtml(confirmUrl)}">Confirm subscription</a></p><p><a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe</a></p>`;
  return {
    from,
    to: [to],
    subject: "Confirm your subscription",
    text,
    html,
    headers: {
      "List-Unsubscribe": `<${unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click"
    }
  };
}

export function buildExportEmail({ from, to, progress }) {
  const flags = progressFlagsOnly(progress);
  if (!flags) throw new Error("progress flags required");
  const json = JSON.stringify(flags, null, 2);
  if (Object.keys(flags).some(key => !progressKeys.includes(key))) throw new Error("unexpected progress field");
  const text = [
    "Transactional message: this is not a newsletter.",
    "You asked for the study progress saved in your browser. This message lists phase and skill flags and the last opened skill only.",
    "",
    json,
    "",
    "This address was not added to a newsletter."
  ].join("\n");
  const html = `<p>Transactional message: this is not a newsletter.</p><p>You asked for the study progress saved in your browser. This message lists phase and skill flags and the last opened skill only.</p><pre>${escapeHtml(json)}</pre><p>This address was not added to a newsletter.</p>`;
  return {
    from,
    to: [to],
    subject: "Your study progress (transactional)",
    text,
    html,
    headers: { "X-Entity-Type": "transactional" },
    attachments: [{
      filename: "progress.json",
      content: encodeBase64(utf8Bytes(json))
    }]
  };
}
