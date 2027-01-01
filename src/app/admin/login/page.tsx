import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin, isAdminAuthConfigured } from "@/lib/auth";
import AdminLoginClient from "@/components/AdminLoginClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login | ஆதிரை '27",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    redirect("/admin/dashboard");
  }
  return <AdminLoginClient authConfigured={isAdminAuthConfigured()} />;
}
