// The Base44 AI gateway is gone with the migration. This stub keeps imports
// resolving; wire `gatewayModel` to a real OpenAI-compatible endpoint when ready.
export const gatewayModel = () => {
  throw new Error("AI gateway not configured. Connect an OpenAI-compatible provider.");
};
