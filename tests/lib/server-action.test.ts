import { beforeEach, describe, expect, it, vi } from "vitest";
import { withAuthAction, withStaffAction } from "@/lib/server-action";

const mockGetServerAuthContext = vi.fn();
const mockRequireServerAdmin = vi.fn();

vi.mock("@/lib/pocketbase-server", () => ({
  getServerAuthContext: () => mockGetServerAuthContext(),
  requireServerAdmin: () => mockRequireServerAdmin(),
}));

describe("lib/server-action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("withAuthAction", () => {
    it("returns Not authenticated when user is null", async () => {
      mockGetServerAuthContext.mockResolvedValue({ pb: {}, user: null });

      const result = await withAuthAction("test", "Fallback", async () => "ok");
      expect(result).toEqual({ success: false, error: "Not authenticated" });
    });

    it("returns ok result when handler succeeds", async () => {
      mockGetServerAuthContext.mockResolvedValue({
        pb: { tag: "pb" },
        user: { id: "u1" },
      });

      const result = await withAuthAction(
        "test",
        "Fallback",
        async ({ user }) => {
          return user.id;
        }
      );
      expect(result).toEqual({ success: true, data: "u1" });
    });

    it("catches handler errors and returns err", async () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      mockGetServerAuthContext.mockResolvedValue({
        pb: {},
        user: { id: "u1" },
      });

      const result = await withAuthAction("test", "Fallback", async () => {
        throw new Error("DB down");
      });
      expect(result).toEqual({ success: false, error: "DB down" });
      consoleError.mockRestore();
    });
  });

  describe("withStaffAction", () => {
    it("returns Unauthorized when requireServerAdmin returns null", async () => {
      mockRequireServerAdmin.mockResolvedValue(null);

      const result = await withStaffAction("test", "Fallback", async () => 123);
      expect(result).toEqual({ success: false, error: "Unauthorized" });
    });

    it("returns ok result when staff is authorized", async () => {
      mockRequireServerAdmin.mockResolvedValue({
        pb: {},
        user: { id: "admin_1", role: "admin" },
      });

      const result = await withStaffAction("test", "Fallback", async () => [
        "a",
        "b",
      ]);
      expect(result).toEqual({ success: true, data: ["a", "b"] });
    });
  });
});
