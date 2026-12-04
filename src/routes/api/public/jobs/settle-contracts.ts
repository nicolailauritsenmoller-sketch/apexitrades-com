import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

/** Settles expired linear_v1 timed contracts while their owners are away. */
export const Route = createFileRoute("/api/public/jobs/settle-contracts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const db = supabaseAdmin as any;
        const { data: expired, error } = await db
          .from("contracts")
          .select("*")
          .eq("status", "open")
          .eq("engine_version", "linear_v1")
          .lt("expires_at", new Date(Date.now() - 5000).toISOString())
          .order("expires_at", { ascending: true })
          .limit(100);
        if (error) return Response.json({ ok: false }, { status: 500 });
        const { settleContractRow } = await import("@/lib/contracts-settle.server");
        let settled = 0, failed = 0;
        for (const c of expired ?? []) {
          try { await settleContractRow(db, db, c.user_id, c); settled++; } catch { failed++; }
        }
        return Response.json({ ok: true, settled, failed });
      },
    },
  },
});
