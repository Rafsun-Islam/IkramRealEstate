import { check } from "./media-policy.js";
export async function requireAdmin(req, connect) {
  const bearer = /^Bearer (\S+)$/.exec(req.headers.authorization || "");
  check(bearer, "Sign in to continue.", 401);
  check(
    req.headers["content-type"]?.split(";")[0] === "application/json",
    "Expected JSON.",
    415,
  );
  const deps = connect();
  const token = await deps.auth
    .verifyIdToken(bearer[1], true)
    .catch(() => null);
  check(token?.uid, "Your session expired. Sign in again.", 401);
  const role = await deps.db.collection("admins").doc(token.uid).get();
  check(role.get("enabled") === true, "Administrator access required.", 403);
  return { deps, token };
}
