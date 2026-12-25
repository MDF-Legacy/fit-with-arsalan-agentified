// Registers Trainer Studio's operations with the agent runtime.
import { App } from "./script.js";

/**
 * Describes the site's operations as actions the agents can call. Each wraps a page function.
 */
class SiteActions {
  /**
   * Register every site action.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.requestBookingAction());
  }

  /**
   * Describe the read action.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_site_state",
      description: "Read the services, the listed sessions (id, service, date, time), the site's notes and the latest booking request sent from this page. Call it before answering about services or sessions, and again in each turn that needs it. It lists no prices or credentials.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  /**
   * Return a fresh copy of the page state.
   *
   * :return: The page state as plain JSON data.
   */
  static readState() {
    return App.page.getState();
  }

  /**
   * Describe the irreversible booking request.
   *
   * :return: The action definition.
   */
  static requestBookingAction() {
    return {
      name: "request_booking",
      description: "Send a booking request for one listed session. Needs the visitor's name and email: ask for them first. The request is not a confirmed booking: the trainer confirms it with the visitor. It cannot be withdrawn on the page. The browser asks the visitor to confirm. Returns a reference, or ok false with a reason.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["sessionId", "name", "email"],
        properties: {
          sessionId: {
            type: "string",
            enum: App.sessionIds(),
            description: "Session id from website_get_site_state.",
          },
          name: {
            type: "string",
            minLength: 1,
            maxLength: 80,
            description: "The name the visitor gave.",
          },
          email: {
            type: "string",
            maxLength: 120,
            description: "The email the visitor gave.",
          },
        },
      },
      execute: SiteActions.requestBooking,
    };
  }

  /**
   * Send the request through the same function the page's form uses.
   *
   * :param args: The validated, visitor-confirmed arguments.
   * :return: The receipt, or {ok: false, reason} when the site refuses.
   */
  static requestBooking(args) {
    return App.page.requestBooking(args);
  }
}

export const registerActions = SiteActions.registerActions;
