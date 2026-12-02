"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export type AdminLoginState = {
  error?: string;
};

export async function adminLoginAction(
  _prevState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter both email and password." };
  }

  const supabase = await createClient();
  const { data: signInData, error: signInError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (signInError || !signInData.user) {
    return { error: signInError?.message ?? "Invalid email or password." };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", signInData.user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    await supabase.auth.signOut();
    return {
      error:
        "This account is not registered as a Gurukulam admin. Ask a database administrator to add it to public.admins.",
    };
  }

  redirect("/admin");
}

export async function updateStudentApprovalAction(
  studentId: string,
  nextStatus: "approved" | "rejected" | "pending"
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("students")
    .update({
      approval_status: nextStatus,
      approved_at: nextStatus === "approved" ? new Date().toISOString() : null,
      approved_by: nextStatus === "pending" ? null : admin.userId,
    })
    .eq("id", studentId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/students");
}

export async function adminLogoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
