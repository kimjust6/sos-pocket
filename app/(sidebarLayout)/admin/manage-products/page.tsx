import type { Metadata } from "next";
import { AdminAccessDenied } from "@/components/shared/admin-access-denied";
import { requireServerAdmin } from "@/lib/pocketbase-server";
import { getAllResoleShoes } from "@/services/resole-item.service";
import ManageProductsView from "./manage-products-view";

export const metadata: Metadata = {
  title: "Manage Products",
  robots: { index: false, follow: false },
};

export default async function Page() {
  const auth = await requireServerAdmin();
  if (!auth) {
    return (
      <AdminAccessDenied description="Only admins and employees can manage resole items." />
    );
  }

  const res = await getAllResoleShoes(1, 50);
  const initialShoes = res.success ? res.data.items : [];

  return <ManageProductsView initialShoes={initialShoes} />;
}
