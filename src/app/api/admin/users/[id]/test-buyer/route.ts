import { getDb } from "@/lib/db";
import { adminFail, adminOk, requireAdminToken } from "@/lib/admin-auth";

type Ctx = { params: Promise<{ id: string }> };

function parseUserId(raw: string): number | null {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

/** POST /api/admin/users/:id/test-buyer  body: { enabled: boolean } —— 开关 ¥0.01 联调测试单资格 */
export async function POST(req: Request, ctx: Ctx) {
  const denied = requireAdminToken(req);
  if (denied) return denied;

  const id = parseUserId((await ctx.params).id);
  if (!id) return adminFail(400, "invalid_user_id");

  const body = await req.json().catch(() => null);
  const enabled = body?.enabled === true;

  const db = getDb();
  const exists = db.prepare(`select id from users where id = ?`).get(id) as
    | { id: number }
    | undefined;
  if (!exists) return adminFail(404, "user_not_found");

  db.prepare(`update users set test_buyer = ? where id = ?`).run(enabled ? 1 : 0, id);

  return adminOk({ user_id: id, test_buyer: enabled ? 1 : 0 });
}
