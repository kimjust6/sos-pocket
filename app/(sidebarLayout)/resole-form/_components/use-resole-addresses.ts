"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { AddressesResponse } from "@/pocketbase-types";
import { getUserAddresses } from "@/services/address.service";
import { ResoleWizardFormValues } from "./resole-types";

export function useResoleAddresses(
  form: UseFormReturn<ResoleWizardFormValues>,
  userId?: string,
  userEmail?: string,
  initialAddresses?: AddressesResponse[]
) {
  const hasInitialAddresses = initialAddresses !== undefined;
  const [savedAddresses, setSavedAddresses] = useState<AddressesResponse[]>(
    initialAddresses ?? []
  );
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<
    string | null
  >(initialAddresses?.[0]?.id ?? null);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(
    hasInitialAddresses && userId ? userId : null
  );
  const didApplyInitialRef = useRef(false);

  const applyAddressRecord = useCallback(
    (saved: AddressesResponse, onlyEmptyContact = false) => {
      setSelectedSavedAddressId(saved.id);
      if (!onlyEmptyContact || !form.getValues("fName")) {
        form.setValue("fName", saved.first_name || "", {
          shouldValidate: true,
        });
      }
      if (!onlyEmptyContact || !form.getValues("lName")) {
        form.setValue("lName", saved.last_name || "", {
          shouldValidate: true,
        });
      }
      if (!onlyEmptyContact || !form.getValues("phone")) {
        form.setValue("phone", saved.phone || "", { shouldValidate: true });
      }
      form.setValue("address", saved.street_line1 || "", {
        shouldValidate: true,
      });
      form.setValue("apartment", saved.street_line2 || "", {
        shouldValidate: true,
      });
      form.setValue("city", saved.city || "", { shouldValidate: true });
      form.setValue("province", saved.province || "", { shouldValidate: true });
      form.setValue("postal", (saved.postal_code || "").toUpperCase(), {
        shouldValidate: true,
      });
    },
    [form]
  );

  useEffect(() => {
    let cancelled = false;
    if (userEmail && !form.getValues("email")) {
      form.setValue("email", userEmail, { shouldDirty: true });
    }
    if (
      !didApplyInitialRef.current &&
      initialAddresses &&
      initialAddresses.length > 0
    ) {
      didApplyInitialRef.current = true;
      applyAddressRecord(initialAddresses[0], true);
    }
    if (userId && loadedUserId !== userId) {
      getUserAddresses()
        .then((res) => {
          if (cancelled || !res.success) return;
          setSavedAddresses(res.data);
          if (res.data.length > 0) {
            applyAddressRecord(res.data[0], true);
          }
        })
        .finally(() => {
          if (!cancelled) setLoadedUserId(userId);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [
    userId,
    userEmail,
    loadedUserId,
    initialAddresses,
    form,
    applyAddressRecord,
  ]);

  const handleApplySavedAddress = useCallback(
    (saved: AddressesResponse) => {
      applyAddressRecord(saved, false);
    },
    [applyAddressRecord]
  );

  const handleAddressSaved = useCallback(
    (saved: AddressesResponse, isEdit: boolean) => {
      setSavedAddresses((prev) =>
        isEdit
          ? prev.map((a) => (a.id === saved.id ? saved : a))
          : [saved, ...prev]
      );
      applyAddressRecord(saved, false);
    },
    [applyAddressRecord]
  );

  return {
    savedAddresses: userId ? savedAddresses : [],
    selectedSavedAddressId: userId ? selectedSavedAddressId : null,
    isLoadingAddresses: Boolean(userId && loadedUserId !== userId),
    handleApplySavedAddress,
    handleAddressSaved,
  };
}
