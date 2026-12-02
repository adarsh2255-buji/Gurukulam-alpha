import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type AdminProfile = {
  userId: string;
  email: string;
  fullName: string | null;
};

export async function getCurrentAdmin(): Promise<AdminProfile | null> {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: admin, error: adminError } = await supabase
    .from("admins")
    .select("user_id, email, full_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return null;
  }

  return {
    userId: admin.user_id,
    email: admin.email,
    fullName: admin.full_name,
  };
}
