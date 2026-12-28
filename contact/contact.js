const form = document.querySelector(".contact-layout form");
const submit = form.querySelector('button[type="submit"]');
const label = submit.querySelector(".form-submit-button-label");
const status = form.querySelector(".form-status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled) return;

  const data = new FormData(form);
  const endpoint = new URL(form.action);
  endpoint.pathname = "/ajax" + endpoint.pathname;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);
  const slowNotice = setTimeout(() => {
    status.textContent = "Still waiting for the mail service. Please keep this page open.";
  }, 10000);

  submit.disabled = true;
  label.textContent = "Sending…";
  status.textContent = "Sending your message…";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new URLSearchParams(data),
      signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok || ![true, "true"].includes(result.success)) {
      throw new Error("Submission not confirmed");
    }

    const unchanged = [...data].every(([name, value]) => form.elements.namedItem(name).value === value);
    if (unchanged) form.reset();
    status.textContent = "Thank you! Your message was submitted.";
  } catch {
    status.textContent = "The mail service didn’t confirm your message. Wait a few minutes before retrying to avoid sending it twice.";
  } finally {
    clearTimeout(timeout);
    clearTimeout(slowNotice);
    label.textContent = "Submit";
    submit.disabled = false;
  }
});
