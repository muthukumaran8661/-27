import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin, isAdminAuthConfigured } from "@/lib/auth";
import { getStorageMode } from "@/lib/db";
import AdminDashboard from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard | ஆதிரை '27",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminDashboard
      initialAuthenticated={true}
      initialEmail={admin.email}
      authConfigured={isAdminAuthConfigured()}
      storageMode={getStorageMode()}
    />
  );
}
