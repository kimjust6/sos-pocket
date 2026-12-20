import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPocketBaseFileUrl } from "@/services/pocketbase-client";
import {
  createAddress,
  deleteAddress,
  getUserAddresses,
  updateAddress,
} from "@/services/address.service";
import { getAllUsers } from "@/services/admin-users.service";
import {
  getAllResoleShoes,
  updateResoleShoeById,
} from "@/services/resole-item.service";
import {
  deleteResoleOrderById,
  getAllResoleOrders,
  getUserOrders,
  updateResoleOrderById,
} from "@/services/resole-order.service";

const mockAuthContext = vi.fn();
const mockAdminAuth = vi.fn();
const mockServerPb = vi.fn();

vi.mock("@/lib/pocketbase-server", () => ({
  getServerAuthContext: () => mockAuthContext(),
  requireServerAdmin: () => mockAdminAuth(),
  getServerPocketBase: () => mockServerPb(),
  isStaffRole: (role?: string | null) =>
    role === "admin" || role === "employee",
}));

describe("services/pocketbase-client", () => {
  it("builds file URLs for string, array, absolute URL, and missing filename", () => {
    expect(
      getPocketBaseFileUrl({ id: "rec_1", collectionId: "col_1" }, "shoe.jpg")
    ).toContain("/api/files/col_1/rec_1/shoe.jpg");

    expect(
      getPocketBaseFileUrl({ id: "rec_1", collectionName: "users" }, [
        "first.png",
        "second.png",
      ])
    ).toContain("/api/files/users/rec_1/first.png");

    expect(
      getPocketBaseFileUrl({ id: "rec_1" }, "https://cdn.example.com/a.png")
    ).toBe("https://cdn.example.com/a.png");

    expect(getPocketBaseFileUrl({ id: "rec_1" }, null)).toBeNull();
    expect(getPocketBaseFileUrl({ id: "rec_1" }, [])).toBeNull();
  });
});

describe("services/address.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sanitizes protected fields on createAddress and sets user", async () => {
    const createMock = vi.fn(async (data) => ({ id: "addr_1", ...data }));
    mockAuthContext.mockResolvedValue({
      user: { id: "user_1" },
      pb: { collection: () => ({ create: createMock }) },
    });

    const res = await createAddress({
      id: "spoofed",
      user: "other_user",
      first_name: "Alex",
      city: "Toronto",
    } as Record<string, unknown>);

    expect(res.success).toBe(true);
    expect(createMock).toHaveBeenCalledWith({
      first_name: "Alex",
      city: "Toronto",
      user: "user_1",
    });
  });

  it("loads, updates, and deletes addresses for authenticated users", async () => {
    const getFullList = vi.fn(async () => [{ id: "addr_1" }]);
    const update = vi.fn(async (id, data) => ({ id, ...data }));
    const del = vi.fn(async () => true);

    mockAuthContext.mockResolvedValue({
      user: { id: "user_1" },
      pb: {
        filter: (expr: string) => expr,
        collection: () => ({ getFullList, update, delete: del }),
      },
    });

    expect((await getUserAddresses()).success).toBe(true);
    expect((await updateAddress("addr_1", { city: "Ottawa" })).success).toBe(
      true
    );
    expect((await deleteAddress("addr_1")).success).toBe(true);
  });
});

describe("services/resole-order.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("enforces ownership or staff role in getUserOrders", async () => {
    mockAuthContext.mockResolvedValue({
      user: { id: "user_1", role: "user" },
      pb: {
        filter: (e: string) => e,
        collection: () => ({
          getList: vi.fn(async () => ({ items: [], totalItems: 0 })),
        }),
      },
    });

    expect((await getUserOrders("other_user")).success).toBe(false);
    expect((await getUserOrders("user_1")).success).toBe(true);
  });

  it("allows staff to fetch, update, and delete orders", async () => {
    mockAdminAuth.mockResolvedValue({
      user: { id: "admin_1", role: "admin" },
      pb: {
        collection: () => ({
          getList: vi.fn(async () => ({
            items: [{ id: "o1" }],
            totalItems: 1,
          })),
          update: vi.fn(async (id, data) => ({ id, ...data })),
          delete: vi.fn(async () => true),
        }),
      },
    });

    expect((await getAllResoleOrders(1, 20)).success).toBe(true);
    expect(
      (await updateResoleOrderById("o1", { order_status: "Completed" })).success
    ).toBe(true);
    expect((await deleteResoleOrderById("o1")).success).toBe(true);
  });
});

describe("services/resole-item.service & admin-users.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires staff authorization for shoe and user admin actions", async () => {
    mockAdminAuth.mockResolvedValue(null);
    expect((await getAllResoleShoes()).success).toBe(false);
    expect((await getAllUsers()).success).toBe(false);

    mockAdminAuth.mockResolvedValue({
      user: { id: "staff_1", role: "employee" },
      pb: {
        collection: () => ({
          getList: vi.fn(async () => ({
            items: [{ id: "x1" }],
            totalItems: 1,
          })),
          update: vi.fn(async (id, data) => ({ id, ...data })),
        }),
      },
    });

    expect((await getAllResoleShoes()).success).toBe(true);
    expect(
      (await updateResoleShoeById("s1", { status: "Resoled" })).success
    ).toBe(true);
    expect((await getAllUsers()).success).toBe(true);
  });
});
