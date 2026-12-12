import { act, renderHook, waitFor } from "@testing-library/react";
import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({ getSession: vi.fn(), onAuthStateChange: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: mocks, from: mocks.from } }));
import { useStaffPublishingAccess } from "./useStaffPublishingAccess";

describe("staff publishing access", () => {
  let event: (name: string, session: unknown) => void;
  let resolveRole: (value: unknown) => void;
  function setup() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    const hook = renderHook(() => useStaffPublishingAccess(), {
      wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
    });
    return { ...hook, client };
  }
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSession.mockResolvedValue({ data: { session: null } });
    mocks.onAuthStateChange.mockImplementation(callback => {
      event = callback;
      return { data: { subscription: { unsubscribe: vi.fn() } } };
    });
    mocks.from.mockReturnValue({ select: () => ({ eq: () => new Promise(resolve => { resolveRole = resolve; }) }) });
  });
  it("keeps publishing locked and checking after login until the staff role resolves", async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.checking).toBe(false));
    act(() => event("SIGNED_IN", { user: { id: "staff" } }));
    expect(result.current.checking).toBe(true);
    expect(result.current.isStaff).toBe(false);
    await act(async () => resolveRole({ data: [{ role: "staff" }], error: null }));
    await waitFor(() => expect(result.current.isStaff).toBe(true));
    expect(result.current.checking).toBe(false);
  });
  it("denies a completed non-staff check", async () => {
    const { result } = setup();
    act(() => event("SIGNED_IN", { user: { id: "parent" } }));
    await act(async () => resolveRole({ data: [{ role: "user" }], error: null }));
    await waitFor(() => expect(result.current.checking).toBe(false));
    expect(result.current.isStaff).toBe(false);
    expect(result.current.error).toBe(false);
  });
  it("keeps verified staff access visible during a tab-focus recheck", async () => {
    const { result, client } = setup();
    act(() => event("SIGNED_IN", { user: { id: "staff" } }));
    await act(async () => resolveRole({ data: [{ role: "staff" }], error: null }));
    await waitFor(() => expect(result.current.isStaff).toBe(true));
    const calls = mocks.from.mock.calls.length;
    try {
      act(() => focusManager.setFocused(false));
      act(() => focusManager.setFocused(true));
      await waitFor(() => expect(mocks.from.mock.calls.length).toBeGreaterThan(calls));
      expect(client.getQueryState(["staff-publishing-access", "staff"])?.fetchStatus).toBe("fetching");
      expect(result.current.checking).toBe(false);
      expect(result.current.isStaff).toBe(true);
      await act(async () => resolveRole({ data: [{ role: "staff" }], error: null }));
      await waitFor(() => expect(client.getQueryState(["staff-publishing-access", "staff"])?.fetchStatus).toBe("idle"));
      expect(result.current.isStaff).toBe(true);
    } finally {
      focusManager.setFocused(undefined);
    }
  });
  it("locks publishing when a background recheck finds the staff role was revoked", async () => {
    const { result, client } = setup();
    act(() => event("SIGNED_IN", { user: { id: "staff" } }));
    await act(async () => resolveRole({ data: [{ role: "staff" }], error: null }));
    await waitFor(() => expect(result.current.isStaff).toBe(true));
    let recheck: Promise<void>;
    act(() => { recheck = client.refetchQueries({ queryKey: ["staff-publishing-access", "staff"] }); });
    await act(async () => { resolveRole({ data: [{ role: "user" }], error: null }); await recheck; });
    await waitFor(() => expect(result.current.isStaff).toBe(false));
    expect(result.current.checking).toBe(false);
  });
  it("does not reuse the previous account's staff access after an account change", async () => {
    const { result } = setup();
    act(() => event("SIGNED_IN", { user: { id: "staff" } }));
    await act(async () => resolveRole({ data: [{ role: "staff" }], error: null }));
    await waitFor(() => expect(result.current.isStaff).toBe(true));
    act(() => event("SIGNED_IN", { user: { id: "parent" } }));
    expect(result.current.checking).toBe(true);
    expect(result.current.isStaff).toBe(false);
    await act(async () => resolveRole({ data: [{ role: "user" }], error: null }));
    await waitFor(() => expect(result.current.checking).toBe(false));
    expect(result.current.isStaff).toBe(false);
  });
  it("does not restore publishing access when an old role request resolves after sign-out", async () => {
    const { result } = setup();
    act(() => event("SIGNED_IN", { user: { id: "staff" } }));
    act(() => event("SIGNED_OUT", null));
    await act(async () => resolveRole({ data: [{ role: "admin" }], error: null }));
    expect(result.current.user).toBeNull();
    expect(result.current.isStaff).toBe(false);
  });
  it("distinguishes a failed role lookup from a genuine permission denial", async () => {
    const { result } = setup();
    act(() => event("SIGNED_IN", { user: { id: "staff" } }));
    await act(async () => resolveRole({ data: null, error: new Error("offline") }));
    await waitFor(() => expect(result.current.error).toBe(true));
    expect(result.current.isStaff).toBe(false);
    expect(result.current.checking).toBe(false);
  });
});