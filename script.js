// Fit with Arsalan page script. One page object (App.page) serves the page and the assistant.
// Services are the trainer's offering. The sessions are DEMO placeholders with no dates:
// they are not real availability. No prices or credentials are listed on purpose.
const SERVICES = [
  {id: "strength", name: "Strength training", description: "Strength training with guided lifts."},
  {id: "mobility", name: "Mobility", description: "Mobility and stretching work for flexibility and joint movement."},
  {id: "conditioning", name: "Conditioning", description: "Circuit-style conditioning work."},
];

const SESSIONS = [
  {id: "s1", serviceId: "strength", label: "Demo sample slot (no real date)"},
  {id: "s2", serviceId: "mobility", label: "Demo sample slot (no real date)"},
  {id: "s3", serviceId: "conditioning", label: "Demo sample slot (no real date)"},
  {id: "s4", serviceId: "strength", label: "Demo sample slot (no real date)"},
];

const LINKS = {
  instagram: "https://www.instagram.com/fitwitharsalan/",
  partnerLittleOvenPizza: "https://pizza.wwaw.org/",
};

/**
 * The page object: data, request state and the operations the page and assistant share.
 */
export class App {
  static page = null;

  constructor() {
    this.requests = [];
    this.version = 0;
    this.last = null;
  }

  /** @return {string[]} The ids of the sessions the site lists. */
  static sessionIds() {
    return SESSIONS.map((s) => s.id);
  }

  /** @return {object} A plain copy of the page state. Other visitors' details are not included. */
  getState() {
    return JSON.parse(JSON.stringify({
      version: this.version,
      services: SERVICES,
      sessions: SESSIONS.map((s) => ({...s, serviceName: SERVICES.find((v) => v.id === s.serviceId).name})),
      notes: [
        "Prices are not listed on the site.",
        "Sessions listed here are demo samples with no real dates. They are not real availability.",
        "This demo page has no server: a request stays in this browser and is not sent to the trainer. To reach Arsalan, use Instagram (fitwitharsalan).",
        "Post-workout food: Little Oven Pizza is a partner site (partnerLittleOvenPizza link).",
      ],
      links: LINKS,
      requestCount: this.requests.length,
      lastRequest: this.last,
    }));
  }

  /**
   * Check a booking request without changing anything.
   *
   * @param {object} args sessionId, name, email.
   * @return {object} {ok: true, session, name, email} or {ok: false, reason, field}.
   */
  checkRequest(args) {
    const session = SESSIONS.find((s) => s.id === args.sessionId);
    if (!session) {
      return {ok: false, reason: "Pick a session from the list.", field: "sessionId"};
    }
    const name = String(args.name ?? "").trim();
    if (!name) {
      return {ok: false, reason: "Enter your name.", field: "name"};
    }
    if (name.length > 80) {
      return {ok: false, reason: "Your name is too long (80 characters at most).", field: "name"};
    }
    const email = String(args.email ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return {ok: false, reason: "Enter a valid email address.", field: "email"};
    }
    if (this.requests.some((r) => r.sessionId === session.id && r.email.toLowerCase() === email.toLowerCase())) {
      return {ok: false, reason: "A request for this session with this email was already sent.", field: "email"};
    }
    const service = SERVICES.find((v) => v.id === session.serviceId);
    return {ok: true, session: {...session, serviceName: service.name}, name, email};
  }

  /**
   * Send a booking request. Irreversible: the page has no way to withdraw it.
   *
   * @param {object} args sessionId, name, email.
   * @return {object} A receipt, or {ok: false, reason, field}.
   */
  requestBooking(args) {
    const check = this.checkRequest(args);
    if (!check.ok) {
      return check;
    }
    const receipt = {
      ok: true,
      reference: `REQ-${this.requests.length + 1}`,
      status: "requested",
      message: "Demo request recorded in this browser only. Nothing was sent to the trainer and nothing is booked.",
      sessionId: check.session.id,
      service: check.session.serviceName,
      slot: check.session.label,
    };
    this.requests.push({sessionId: check.session.id, name: check.name, email: check.email, reference: receipt.reference});
    this.version += 1;
    this.last = receipt;
    this.render();
    return {...receipt};
  }

  /** Draw the page from the data. */
  render() {
    const services = document.getElementById("services-list");
    services.replaceChildren(...SERVICES.map((s) => {
      const li = document.createElement("li");
      li.textContent = `${s.name}: ${s.description}`;
      return li;
    }));
    const sessions = document.getElementById("sessions-list");
    sessions.replaceChildren(...SESSIONS.map((s) => {
      const li = document.createElement("li");
      li.textContent = `${s.id}: ${SERVICES.find((v) => v.id === s.serviceId).name}, ${s.label}`;
      return li;
    }));
    const result = document.getElementById("request-result");
    if (this.last) {
      result.hidden = false;
      result.textContent = `${this.last.reference}: ${this.last.message} (${this.last.service}, ${this.last.slot})`;
      document.getElementById("request-error").hidden = true;
    }
  }

  /** Fill the session picker once. */
  fillPicker() {
    const select = document.getElementById("session-select");
    select.replaceChildren(...SESSIONS.map((s) => new Option(`${SERVICES.find((v) => v.id === s.serviceId).name}, ${s.label}`, s.id)));
    select.value = SESSIONS[0].id;
  }

  /** Handle the page's own form with the same operation the assistant calls. */
  onSubmit(event) {
    if (event && event.preventDefault) {
      event.preventDefault();
    }
    const args = {
      sessionId: document.getElementById("session-select").value,
      name: document.getElementById("request-name").value,
      email: document.getElementById("request-email").value,
    };
    const outcome = this.requestBooking(args);
    const error = document.getElementById("request-error");
    if (!outcome.ok) {
      error.textContent = outcome.reason;
      error.hidden = false;
      document.getElementById(outcome.field === "sessionId" ? "session-select" : `request-${outcome.field}`).focus();
      return;
    }
    document.getElementById("request-form").reset();
  }
}

App.page = new App();
App.page.fillPicker();
App.page.render();
document.getElementById("request-form").addEventListener("submit", App.page.onSubmit.bind(App.page));

