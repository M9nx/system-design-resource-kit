"use strict";

const EMAIL_CONSENT_VERSION = "2026-12-07";
const EMAIL_CONSENT_TEXT = "Send me occasional emails about new lessons. I can unsubscribe in one click.";

function emailFeatureEnabled(config = globalThis.emailConfig) {
  return Boolean(config && config.enabled === true && config.functionsUrl && config.turnstileSiteKey);
}

function emailPanelHtml(config = globalThis.emailConfig) {
  if (!emailFeatureEnabled(config)) return "";
  return `<section class="panel" aria-labelledby="progress-email-title">
    <h2 id="progress-email-title">Email</h2>
    <p>Progress stays in this browser. Email is optional, and there is no account. <a href="#privacy">Privacy</a> lists what a newsletter row stores.</p>
    <div class="progress-transfer">
      <label>Email address
        <input type="email" autocomplete="email" maxlength="254" required data-email-address>
      </label>
      <label class="email-check">
        <input type="checkbox" name="newsletter" value="yes" data-newsletter>
        <span>${EMAIL_CONSENT_TEXT}</span>
      </label>
      <div class="hp-field" aria-hidden="true">
        <label>Company website
          <input type="text" name="company_website" tabindex="-1" autocomplete="off" data-company-website>
        </label>
      </div>
      <div data-turnstile-slot></div>
      <div class="controls">
        <button class="button primary" type="button" data-export-email>Email me my progress</button>
        <button class="button" type="button" data-newsletter-send disabled>Send confirmation email</button>
      </div>
    </div>
    <p class="feedback" data-email-status role="status"></p>
    <dialog class="progress-dialog" data-export-confirm aria-labelledby="export-confirm-title">
      <form method="dialog">
        <h2 id="export-confirm-title">Send to this address?</h2>
        <p data-export-confirm-copy></p>
        <div class="controls">
          <button class="button primary" type="submit" value="send">Send</button>
          <button class="button" type="submit" value="cancel">Cancel</button>
        </div>
      </form>
    </dialog>
  </section>`;
}

function privacyPageHtml(config = globalThis.emailConfig) {
  const enabled = emailFeatureEnabled(config);
  const erase = enabled ? `<section class="panel" aria-labelledby="privacy-erase-title">
    <h2 id="privacy-erase-title">Delete a newsletter row</h2>
    <p>This deletes the newsletter row for the address you type. Progress saved in this browser stays on your device.</p>
    <div class="progress-transfer">
      <label>Email address
        <input type="email" autocomplete="email" maxlength="254" data-erase-email>
      </label>
      <div class="hp-field" aria-hidden="true">
        <label>Company website
          <input type="text" name="company_website" tabindex="-1" autocomplete="off" data-erase-company>
        </label>
      </div>
      <div data-turnstile-slot></div>
      <button class="button" type="button" data-erase-send>Delete the newsletter row</button>
    </div>
    <p class="feedback" data-erase-status role="status"></p>
  </section>` : `<section class="panel"><h2>Email on this deployment</h2>
    <p>The email form is switched off until the site configuration is present. This deployment does not send email and does not store an address.</p>
  </section>`;
  return `<section class="shell content-section">
    <h1 class="page-title">Privacy</h1>
    <p>There is no sign-up and no account. Quiz answers, lab inputs, code, and study progress stay in this browser unless you download them, copy a progress code, or explicitly email the progress flags.</p>
    <div class="phase-grid">
      <section class="panel" aria-labelledby="privacy-browser-title">
        <h2 id="privacy-browser-title">In this browser</h2>
        <ul class="privacy-list">
          <li>Study progress is saved in localStorage under <code>system-design-study-progress-v1</code>.</li>
          <li>That record holds completed phases, studied skill ids, and the last opened skill. It is the same format the site already used.</li>
          <li>Clearing site data for this browser removes it. A newsletter erasure does not.</li>
        </ul>
      </section>
      <section class="panel" aria-labelledby="privacy-stored-title">
        <h2 id="privacy-stored-title">What a newsletter row stores</h2>
        <p>A row is created only after you tick the newsletter box, which is unticked by default, and pass the human check. The confirmation email is the only message until you open the confirm link. The row stores only:</p>
        <ul class="privacy-list">
          <li>email</li>
          <li>consent text version (${EMAIL_CONSENT_VERSION}: “${EMAIL_CONSENT_TEXT}”)</li>
          <li>consent time</li>
          <li>purpose (newsletter)</li>
          <li>created time</li>
          <li>confirm token hash</li>
          <li>confirmed time</li>
          <li>unsubscribed time</li>
        </ul>
        <p>Never stored: progress, quiz answers, lab answers, IP address, user agent, or device ID. Emailing progress does not add the address to the newsletter.</p>
      </section>
      <section class="panel" aria-labelledby="privacy-where-title">
        <h2 id="privacy-where-title">Where it lives</h2>
        <ul class="privacy-list">
          <li>The database is a Supabase project in an EU region: eu-central-1, eu-west-1, or eu-west-3. The public key cannot read or write the table.</li>
          <li>A rate-limit table stores only a hashed IP and a day. Those rows are deleted after 24 to 48 hours. The raw IP is not stored.</li>
          <li>A daily send counter stores how many emails were sent that day, with no addresses.</li>
          <li>Anonymous lab counts store a skill id and a pass or fail total. They do not store an IP address, an email, or an answer.</li>
          <li>Resend, in the United States, keeps the email message for up to 30 days. The function logs do not include email addresses. On the free plan those logs last about one day.</li>
          <li>Cloudflare Turnstile checks the form and may set a cookie.</li>
          <li>Email addresses are not sold.</li>
        </ul>
      </section>
      ${erase}
    </div>
  </section>`;
}

function labCountPayload(skillId, pass) {
  return { skillId, pass: pass === true };
}

function reportLabCount(pass) {
  if (!emailFeatureEnabled()) return;
  const skillId = Number(document.querySelector("#content")?.dataset.labSkill);
  if (!Number.isInteger(skillId) || skillId < 1) return;
  const payload = labCountPayload(skillId, pass);
  fetch(`${globalThis.emailConfig.functionsUrl.replace(/\/$/, "")}/lab-count`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true
  }).catch(() => {});
}

function mountTurnstile(slot) {
  if (!slot || !emailFeatureEnabled()) return;
  const render = () => {
    if (!globalThis.turnstile) {
      window.setTimeout(render, 50);
      return;
    }
    const widgetId = globalThis.turnstile.render(slot, { sitekey: globalThis.emailConfig.turnstileSiteKey });
    slot.dataset.widgetId = String(widgetId);
  };
  if (!document.querySelector("script[data-turnstile-api]")) {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.dataset.turnstileApi = "true";
    script.addEventListener("load", render);
    document.head.append(script);
  } else {
    render();
  }
}

function turnstileToken(slot) {
  if (!slot || !globalThis.turnstile || !slot.dataset.widgetId) return "";
  return globalThis.turnstile.getResponse(slot.dataset.widgetId) || "";
}

function resetTurnstile(slot) {
  if (slot && globalThis.turnstile && slot.dataset.widgetId) globalThis.turnstile.reset(slot.dataset.widgetId);
}

function typedEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  if (email.length < 3 || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "";
  return email;
}

async function postEmailFunction(name, payload) {
  const base = globalThis.emailConfig.functionsUrl.replace(/\/$/, "");
  try {
    const response = await fetch(`${base}/${name}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (data && typeof data.message === "string" && data.message) return data;
    if (!response.ok || data.ok === false) {
      return { ok: false, message: "The message could not be sent. Download the file instead." };
    }
    return data;
  } catch {
    return { ok: false, message: "The message could not be sent. Download the file instead." };
  }
}

function chooseSend(dialog, copy) {
  dialog.querySelector("[data-export-confirm-copy]").textContent = copy;
  return new Promise(resolve => {
    const finish = () => {
      dialog.removeEventListener("close", finish);
      resolve(dialog.returnValue || "cancel");
    };
    dialog.addEventListener("close", finish);
    dialog.showModal();
  });
}

function connectEmailPanel(root, studyProgress) {
  if (!emailFeatureEnabled()) return;
  const panel = root.querySelector("[aria-labelledby='progress-email-title']");
  if (!panel) return;
  const emailInput = panel.querySelector("[data-email-address]");
  const newsletter = panel.querySelector("[data-newsletter]");
  const honeypot = panel.querySelector("[data-company-website]");
  const confirmButton = panel.querySelector("[data-newsletter-send]");
  const status = panel.querySelector("[data-email-status]");
  const slot = panel.querySelector("[data-turnstile-slot]");
  const dialog = panel.querySelector("[data-export-confirm]");
  const syncNewsletter = () => {
    confirmButton.disabled = !newsletter.checked;
  };
  newsletter.addEventListener("change", syncNewsletter);
  syncNewsletter();
  mountTurnstile(slot);

  panel.querySelector("[data-export-email]").addEventListener("click", async () => {
    const email = typedEmail(emailInput.value);
    delete status.dataset.result;
    if (!email) {
      status.dataset.result = "retry";
      status.textContent = "Enter an email address.";
      return;
    }
    const choice = await chooseSend(dialog, `Send progress flags and timestamps to ${email}? This does not join the newsletter.`);
    if (choice !== "send") {
      status.textContent = "Email cancelled.";
      return;
    }
    const turnstileTokenValue = turnstileToken(slot);
    if (!turnstileTokenValue) {
      status.dataset.result = "retry";
      status.textContent = "Complete the check, then try again.";
      return;
    }
    status.textContent = "Sending…";
    const prepared = await postEmailFunction("export-progress", {
      action: "prepare",
      email,
      turnstileToken: turnstileTokenValue,
      company_website: honeypot.value
    });
    resetTurnstile(slot);
    if (prepared.message) {
      status.dataset.result = prepared.ok === false ? "retry" : "";
      status.textContent = prepared.message;
      return;
    }
    if (!prepared.confirmToken) {
      status.dataset.result = "retry";
      status.textContent = "The message could not be sent. Download the file instead.";
      return;
    }
    const sent = await postEmailFunction("export-progress", {
      action: "send",
      email,
      confirmToken: prepared.confirmToken,
      progress: JSON.parse(studyProgress.exportBackup()),
      company_website: ""
    });
    if (sent.message) {
      status.dataset.result = sent.ok === false ? "retry" : "";
      status.textContent = sent.message;
      return;
    }
    status.textContent = sent.ok
      ? "Progress email sent. It was not added to the newsletter."
      : "The message could not be sent. Download the file instead.";
    if (!sent.ok) status.dataset.result = "retry";
  });

  confirmButton.addEventListener("click", async () => {
    delete status.dataset.result;
    if (!newsletter.checked) {
      status.dataset.result = "retry";
      status.textContent = "Tick the newsletter box first. It stays off unless you choose it.";
      return;
    }
    const email = typedEmail(emailInput.value);
    if (!email) {
      status.dataset.result = "retry";
      status.textContent = "Enter an email address.";
      return;
    }
    const token = turnstileToken(slot);
    if (!token) {
      status.dataset.result = "retry";
      status.textContent = "Complete the check, then try again.";
      return;
    }
    status.textContent = "Sending…";
    const result = await postEmailFunction("subscribe", {
      email,
      newsletter: true,
      consentTextVersion: EMAIL_CONSENT_VERSION,
      turnstileToken: token,
      company_website: honeypot.value
    });
    resetTurnstile(slot);
    if (result.message) {
      status.dataset.result = result.ok === false ? "retry" : "";
      status.textContent = result.message;
      return;
    }
    status.textContent = result.ok
      ? "If that address can be used, we sent a confirmation message. No newsletter is sent until you open it."
      : "The message could not be sent.";
    if (!result.ok) status.dataset.result = "retry";
  });
}

function connectPrivacyForm(root) {
  if (!emailFeatureEnabled()) return;
  const panel = root.querySelector("[aria-labelledby='privacy-erase-title']");
  if (!panel) return;
  const slot = panel.querySelector("[data-turnstile-slot]");
  mountTurnstile(slot);
  panel.querySelector("[data-erase-send]").addEventListener("click", async () => {
    const status = panel.querySelector("[data-erase-status]");
    const email = typedEmail(panel.querySelector("[data-erase-email]").value);
    delete status.dataset.result;
    if (!email) {
      status.dataset.result = "retry";
      status.textContent = "Enter an email address.";
      return;
    }
    const token = turnstileToken(slot);
    if (!token) {
      status.dataset.result = "retry";
      status.textContent = "Complete the check, then try again.";
      return;
    }
    const result = await postEmailFunction("erase", {
      email,
      turnstileToken: token,
      company_website: panel.querySelector("[data-erase-company]").value
    });
    resetTurnstile(slot);
    status.textContent = result.message || "If that address was on the list, the row has been deleted. Progress in your browser stays on your device.";
    if (result.ok === false) status.dataset.result = "retry";
  });
}
