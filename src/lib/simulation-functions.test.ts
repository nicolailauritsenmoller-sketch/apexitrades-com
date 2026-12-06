import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ admin: vi.fn(), privileged: vi.fn(), quote: vi.fn(), rpc: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => {
  const builder = { middleware: () => builder, inputValidator: () => builder, handler: (fn: unknown) => fn };
  return builder;
} }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("./desk.server", () => ({ assertAdmin: mocks.admin, privileged: mocks.privileged }));
vi.mock("./market.server", () => ({ fetchExecutionQuote: mocks.quote }));
import { getSimulationDesk, updateSimulationControl, settleSimulationTrade } from "./simulation.functions";
import { settleVirtualTrade } from "./simulation-settle.server";

type Handler = (input: { context: { supabase: unknown; userId: string }; data?: unknown }) => Promise<unknown>;
const invoke = (fn: unknown, input: Parameters<Handler>[0]) => (fn as Handler)(input);
beforeEach(() => {
  vi.resetAllMocks();
  mocks.privileged.mockResolvedValue({ rpc: mocks.rpc });
});

for (const [name, fn] of [["read", getSimulationDesk], ["change", updateSimulationControl]] as const) {
  it(`rejects unauthorized simulation control ${name} before privileged access`, async () => {
    mocks.admin.mockRejectedValue(new Error("Forbidden"));
    const from = vi.fn();
    await expect(invoke(fn, { context: { supabase: { from }, userId: "customer" }, data: {} })).rejects.toThrow("Forbidden");
    expect(from).not.toHaveBeenCalled();
    expect(mocks.privileged).not.toHaveBeenCalled();
  });
}
it("persists authorized outcome settings with the authenticated actor and audit reason", async () => {
  mocks.admin.mockResolvedValue(undefined);
  mocks.rpc.mockResolvedValue({ error: null });
  const data = { action: "account", userId: "target", mode: "force_loss", reason: "Virtual scenario check" };
  await invoke(updateSimulationControl, { context: { supabase: {}, userId: "operator" }, data });
  expect(mocks.rpc).toHaveBeenCalledWith("simulation_command", { p_actor: "operator", p_action: "account", p_data: data });
});
it("does not release virtual margin when an early scalp close is requested", async () => {
  const maybeSingle = vi.fn().mockResolvedValue({ data: { id: "trade", user_id: "customer", status: "open", kind: "scalp", expires_at: new Date(Date.now() + 60000).toISOString() }, error: null });
  const from = () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) });
  await expect(invoke(settleSimulationTrade, { context: { supabase: { from }, userId: "customer" }, data: { tradeId: "trade" } })).rejects.toThrow("has not expired");
  expect(mocks.privileged).not.toHaveBeenCalled();
});
it("permits explicit virtual scenarios during quote outages without inventing a quote", async () => {
  mocks.quote.mockRejectedValue(new Error("Unavailable"));
  mocks.rpc.mockResolvedValue({ data: { id: "trade" }, error: null });
  expect(await settleVirtualTrade({ rpc: mocks.rpc }, "customer", { id: "trade", symbol: "BTCUSDT" })).toEqual({ id: "trade" });
  expect(mocks.rpc).toHaveBeenCalledWith("simulation_command", { p_actor: "customer", p_action: "settle", p_data: { tradeId: "trade", quote: null } });
});
it("reports unavailable normal settlement rather than inventing success", async () => {
  mocks.quote.mockRejectedValue(new Error("Unavailable"));
  mocks.rpc.mockResolvedValue({ data: null, error: { message: "Fresh simulation market quote required" } });
  await expect(settleVirtualTrade({ rpc: mocks.rpc }, "customer", { id: "trade", symbol: "BTCUSDT" })).rejects.toThrow("fresh market quote");
});