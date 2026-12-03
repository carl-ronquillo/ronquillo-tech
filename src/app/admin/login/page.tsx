import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminContext } from "@/lib/auth";
import { getSupabaseConfig } from "@/lib/supabase/config";

export default async function AdminLoginPage() {
  const { isConfigured } = getSupabaseConfig();
  if (isConfigured) {
    const admin = await getAdminContext();
    if (admin) {
      redirect("/admin");
    }
  }

  return (
    <main
      id="main-content"
      className="flex min-h-dvh items-center justify-center px-4 py-12"
    >
      <LoginForm isConfigured={isConfigured} />
    </main>
  );
}
