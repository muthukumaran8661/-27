import type { Metadata } from "next";
import { getAuthenticatedAdmin, isAdminAuthConfigured } from "@/lib/auth";
import { getStorageMode } from "@/lib/db";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console | ஆதிரை '27",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();
  return (
    <AdminDashboard
      initialAuthenticated={Boolean(admin)}
      initialEmail={admin?.email ?? null}
      authConfigured={isAdminAuthConfigured()}
      storageMode={getStorageMode()}
    />
  );
}
