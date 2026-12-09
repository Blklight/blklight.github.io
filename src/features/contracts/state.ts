import type { Contract, ContractFields } from "./types";

export type ContractState =
  | "draft"
  | "sent"
  | "viewed"
  | "signed"
  | "declined"
  | "expired";

/** One label for the list: stored status plus what the API derives (expired) and the first view. */
export function contractState(c: Contract): ContractState {
  if (c.status === "sent") {
    if (c.expired) return "expired";
    return c.viewedAt ? "viewed" : "sent";
  }
  return c.status;
}

/** The client party shown in the list: first one with the client role. */
export const clientParty = (c: Contract) =>
  c.fields.parties.find((p) => p.role === "client") ?? null;

/** Fields of a copy that has none (an invoice sent before copies kept them). */
export const EMPTY_FIELDS: ContractFields = {
  parties: [],
  amountCents: null,
  currency: "BRL",
  paymentTerms: "",
  startsAt: null,
  endsAt: null,
  signBy: null,
};
