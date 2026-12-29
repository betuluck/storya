"use client";
import { useState } from "react";
import { createClient } from "../../../lib/supabase/client";
type P = { id: string; display_name: string };
type A = {
  profile_id: string;
  roles: { name: string } | { name: string }[] | null;
};
export default function UserRoles({
  profiles,
  roles,
  assignments,
}: {
  profiles: P[];
  roles: string[];
  assignments: A[];
}) {
  const [message, setMessage] = useState("");
  const assigned = (id: string) =>
    assignments
      .filter((x) => x.profile_id === id)
      .map((x) => (Array.isArray(x.roles) ? x.roles[0]?.name : x.roles?.name))
      .filter(Boolean) as string[];
  async function change(id: string, role: string, add: boolean) {
    const { error } = await createClient().rpc("set_profile_role", {
      target_profile_id: id,
      target_role_name: role,
      assign_role: add,
    });
    setMessage(error ? error.message : "Rol güncellendi; sayfayı yenileyin.");
  }
  return (
    <section className="review-list">
      {profiles.map((p) => (
        <article className="panel" key={p.id}>
          <h2>{p.display_name}</h2>
          <p>{assigned(p.id).join(", ") || "reader"}</p>
          <div className="review-actions">
            {roles.map((r) => (
              <button
                className="button button-secondary"
                key={r}
                onClick={() => change(p.id, r, !assigned(p.id).includes(r))}
              >
                {assigned(p.id).includes(r) ? `${r} kaldır` : `${r} ver`}
              </button>
            ))}
          </div>
        </article>
      ))}
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
