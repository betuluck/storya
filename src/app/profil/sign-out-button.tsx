"use client";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";
export default function SignOutButton() {
  const router = useRouter();
  return (
    <button
      className="button button-secondary"
      onClick={async () => {
        await createClient().auth.signOut();
        router.push("/auth");
        router.refresh();
      }}
    >
      Oturumu kapat
    </button>
  );
}
