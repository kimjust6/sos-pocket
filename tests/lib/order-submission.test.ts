import { describe, expect, it, vi } from "vitest";
import {
  createResoleItems,
  parseOrderSubmission,
  resolveShippingAddress,
  rollbackResoleItems,
} from "@/lib/order-submission";

function buildValidFormData(overrides?: {
  deliveryType?: string;
  selectedAddressId?: string;
  shoes?: unknown[];
  address?: Record<string, unknown>;
}) {
  const fd = new FormData();
  fd.append(
    "address",
    JSON.stringify(
      overrides?.address ?? {
        fName: "Alex",
        lName: "Honnold",
        email: "alex@example.com",
        phone: "4165550199",
        address: "123 Rock Ave",
        apartment: "Apt 4",
        city: "Toronto",
        province: "ON",
        postal: "m5v 2h1",
      }
    )
  );
  fd.append(
    "shoes",
    JSON.stringify(
      overrides?.shoes ?? [
        {
          size: "41.5 EU",
          manufacturer: "La Sportiva",
          model: "Solution",
          serviceType: "Half Resole",
        },
      ]
    )
  );
  fd.append("deliveryType", overrides?.deliveryType ?? "Shipping");
  if (overrides?.selectedAddressId) {
    fd.append("selectedAddressId", overrides.selectedAddressId);
  }
  return fd;
}

describe("lib/order-submission", () => {
  describe("parseOrderSubmission", () => {
    it("parses valid FormData and filters/caps shoe images at 5", () => {
      const fd = buildValidFormData({ selectedAddressId: "  addr_123  " });
      for (let i = 0; i < 7; i++) {
        fd.append(
          "shoe_image_0",
          new File([`img-${i}`], `photo-${i}.jpg`, { type: "image/jpeg" })
        );
      }
      fd.append("shoe_image_0", new File([], "empty.jpg"));
      fd.append(
        "shoe_image_0",
        new File(["not-an-image"], "notes.txt", { type: "text/plain" })
      );

      const parsed = parseOrderSubmission(fd);
      expect(parsed.deliveryType).toBe("Shipping");
      expect(parsed.selectedAddressId).toBe("addr_123");
      expect(parsed.shoes).toHaveLength(1);
      expect(parsed.imageFiles[0]).toHaveLength(5);
    });

    it("throws on non-FormData input or invalid JSON", () => {
      expect(() => parseOrderSubmission("bad" as unknown as FormData)).toThrow(
        "Invalid order submission format."
      );

      const badJson = new FormData();
      badJson.append("address", "{invalid");
      expect(() => parseOrderSubmission(badJson)).toThrow(
        "Invalid order payload."
      );
    });

    it("defaults unknown deliveryType to Shipping and rejects empty shoes", () => {
      const fd = buildValidFormData({ deliveryType: "Pickup", shoes: [] });
      expect(() => parseOrderSubmission(fd)).toThrow();
    });
  });

  describe("createResoleItems", () => {
    it("creates resole_items records and computes subtotal", async () => {
      let counter = 0;
      const createMock = vi.fn(async () => ({ id: `shoe_${++counter}` }));
      const pb = {
        collection: vi.fn(() => ({ create: createMock })),
      } as unknown as Parameters<typeof createResoleItems>[0];

      const result = await createResoleItems(
        pb,
        [
          {
            size: "41.5 EU",
            manufacturer: "Other",
            otherManufacturer: "Unparallel",
            model: "Flagship",
            serviceType: "Resole + Rand Repair",
            image: "",
          },
          {
            size: "bad-size",
            manufacturer: "Scarpa",
            model: "Drago",
            serviceType: "Half Resole",
            image: "",
          },
        ],
        [[new File(["x"], "toe.jpg")], []],
        "user_1"
      );

      expect(result.createdIds).toEqual(["shoe_1", "shoe_2"]);
      expect(result.subtotal).toBe(115); // 70 + 45
      expect(createMock).toHaveBeenCalledTimes(2);

      const firstPayload = (
        createMock.mock.calls[0] as unknown as [FormData]
      )[0];
      expect(firstPayload.get("manufacturer")).toBe("Unparallel");
      expect(firstPayload.get("size")).toBe("41.5");
      expect(firstPayload.get("user")).toBe("user_1");

      const secondPayload = (
        createMock.mock.calls[1] as unknown as [FormData]
      )[0];
      expect(secondPayload.get("size")).toBe("0");
    });
  });

  describe("resolveShippingAddress", () => {
    it("verifies ownership when selectedAddressId is provided", async () => {
      const pb = {
        collection: vi.fn(() => ({
          getOne: vi.fn(async () => ({ id: "addr_1", user: "user_1" })),
        })),
      } as unknown as Parameters<typeof resolveShippingAddress>[0];

      const parsed = parseOrderSubmission(
        buildValidFormData({ selectedAddressId: "addr_1" })
      );

      await expect(
        resolveShippingAddress(pb, parsed, undefined)
      ).rejects.toThrow("Authentication required");

      await expect(
        resolveShippingAddress(pb, parsed, "other_user")
      ).rejects.toThrow("Invalid shipping address selection.");

      await expect(resolveShippingAddress(pb, parsed, "user_1")).resolves.toBe(
        "addr_1"
      );
    });

    it("returns undefined for Pickup or guest without creating address", async () => {
      const createMock = vi.fn();
      const pb = {
        collection: vi.fn(() => ({ create: createMock })),
      } as unknown as Parameters<typeof resolveShippingAddress>[0];

      const pickup = parseOrderSubmission(
        buildValidFormData({ deliveryType: "Pickup" })
      );
      await expect(
        resolveShippingAddress(pb, pickup, "user_1")
      ).resolves.toBeUndefined();
      expect(createMock).not.toHaveBeenCalled();
    });

    it("creates a new shipping address when authenticated and no selectedAddressId", async () => {
      const createMock = vi.fn(async () => ({ id: "new_addr_1" }));
      const pb = {
        collection: vi.fn(() => ({ create: createMock })),
      } as unknown as Parameters<typeof resolveShippingAddress>[0];

      const parsed = parseOrderSubmission(buildValidFormData());
      await expect(resolveShippingAddress(pb, parsed, "user_1")).resolves.toBe(
        "new_addr_1"
      );
      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({
          user: "user_1",
          postal_code: "M5V2H1",
          country: "Canada",
        })
      );
    });
  });

  describe("rollbackResoleItems", () => {
    it("deletes all created items even if one delete fails", async () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});
      const deleteMock = vi
        .fn()
        .mockRejectedValueOnce(new Error("fail"))
        .mockResolvedValueOnce(true);

      const pb = {
        collection: vi.fn(() => ({ delete: deleteMock })),
      } as unknown as Parameters<typeof rollbackResoleItems>[0];

      await rollbackResoleItems(pb, ["shoe_1", "shoe_2"]);
      expect(deleteMock).toHaveBeenCalledTimes(2);
      consoleError.mockRestore();
    });
  });
});
