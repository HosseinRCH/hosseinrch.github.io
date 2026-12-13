const oe = "pacaDriveFiles";
function De(t) {
  const e = t?.[oe];
  if (Array.isArray(e))
    return e.filter(
      (a) => !!a && typeof a == "object" && typeof a.id == "string"
    );
}
function dt(t) {
  return Array.isArray(t.driveFiles) ? { [oe]: t.driveFiles } : {};
}
const Le = ["word_count", "price_per_word", "amount"];
function Ce(t) {
  const e = {};
  for (const a of Le) {
    const s = t?.[a], i = typeof s == "number" ? s : typeof s == "string" && s.trim() !== "" ? Number(s) : NaN;
    Number.isFinite(i) && (e[a] = i);
  }
  return Object.keys(e).length ? e : void 0;
}
function Jt(t) {
  return JSON.stringify([t.name ?? "", t.goal ?? null, W(t.startDate), W(t.endDate), t.status ?? "planned"]);
}
function re(t) {
  if (!t || typeof t != "object") return !1;
  const e = t;
  return e.format === "paca-sync" && Array.isArray(e.projects) && Array.isArray(e.tasks);
}
const Ft = (t) => {
  const e = Date.parse(t ?? "");
  return Number.isNaN(e) ? 0 : e;
}, jt = (t, e) => Ft(t.updatedAt) >= Ft(e.updatedAt) ? { ...e, ...t } : { ...t, ...e };
function ce(t, e) {
  if (!t) return e;
  if (!e) return t;
  const a = /* @__PURE__ */ new Map();
  for (const i of e.projects) a.set(i.syncId, i);
  for (const i of t.projects) {
    const n = a.get(i.syncId);
    a.set(i.syncId, n ? jt(i, n) : i);
  }
  const s = /* @__PURE__ */ new Map();
  for (const i of e.tasks) s.set(i.syncId, i);
  for (const i of t.tasks) {
    const n = s.get(i.syncId);
    s.set(i.syncId, n ? jt(i, n) : i);
  }
  return {
    // Keep top-level keys Paca does not use (e.g. timeEntries from the offline apps).
    ...e,
    ...t,
    ...xe(t, e),
    format: "paca-sync",
    version: 1,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    sync: {
      rev: Math.max(t.sync?.rev ?? 0, e.sync?.rev ?? 0),
      updatedBy: t.sync?.updatedBy ?? "paca",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    projects: Array.from(a.values()),
    tasks: Array.from(s.values())
  };
}
function xe(t, e) {
  const a = {}, s = [
    ["timeEntries", "id"],
    ["timeLogs", "syncId"],
    ["sprints", "syncId"]
  ];
  for (const [i, n] of s) {
    const r = t[i], c = e[i];
    if (!Array.isArray(r) && !Array.isArray(c)) continue;
    const l = /* @__PURE__ */ new Map();
    for (const o of c ?? []) l.set(String(o[n]), o);
    for (const o of r ?? []) {
      const u = l.get(String(o[n]));
      l.set(String(o[n]), u ? jt(o, u) : o);
    }
    a[i] = Array.from(l.values());
  }
  return a;
}
function et(t) {
  return JSON.stringify([t.name ?? "", t.description ?? ""]);
}
function Ht(t) {
  return JSON.stringify([
    t.title ?? "",
    t.description ?? null,
    t.importance ?? 0,
    t.tags ?? [],
    t.statusName ?? null,
    W(t.startDate),
    W(t.dueDate),
    t.fields ?? null,
    t.driveFiles ? t.driveFiles.map((e) => e.id) : null,
    ...t.typeName !== void 0 ? [t.typeName] : [],
    ...Array.isArray(t.assignees) ? ["a:" + [...t.assignees].sort().join("|")] : [],
    ...t.parentSyncId !== void 0 ? [t.parentSyncId] : [],
    ...t.storyPoints !== void 0 ? [t.storyPoints] : [],
    ...t.sprintSyncId !== void 0 ? ["s:" + (t.sprintSyncId ?? "")] : []
  ]);
}
function W(t) {
  if (!t) return null;
  const e = Date.parse(t);
  return Number.isNaN(e) ? null : new Date(e).toISOString().slice(0, 10);
}
function Ut(t) {
  return JSON.stringify([
    t.taskSyncId ?? "",
    (t.date ?? "").slice(0, 10),
    de(t),
    t.note ?? ""
  ]);
}
function de(t) {
  const e = Number(t.minutes);
  if (Number.isFinite(e) && e > 0) return Math.round(e);
  const a = Number(t.seconds);
  return Number.isFinite(a) && a > 0 ? Math.max(1, Math.round(a / 60)) : 0;
}
const Be = "https://api.github.com", Me = "paca.sync.github";
function x() {
  try {
    const t = localStorage.getItem(Me), e = t ? JSON.parse(t) : null;
    return e && e.repo && e.token ? e : null;
  } catch {
    return null;
  }
}
async function kt(t, e, a = {}) {
  return await fetch(`${Be}${e}`, {
    ...a,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      Authorization: `Bearer ${t}`,
      ...a.headers ?? {}
    }
  });
}
function $t(t, e) {
  throw t.status === 401 ? new Error("توکن گیت‌هاب نامعتبر یا منقضی است") : t.status === 403 ? new Error("توکن اجازهٔ دسترسی ندارد (Contents: Read and write لازم است)") : t.status === 404 ? new Error("مخزن پیدا نشد یا توکن به آن دسترسی ندارد") : new Error(`${e}: GitHub ${t.status}`);
}
const le = (t) => t.split("/").map(encodeURIComponent).join("/");
function Re(t) {
  const e = new TextEncoder().encode(t);
  let a = "";
  for (let s = 0; s < e.length; s += 32768)
    a += String.fromCharCode(...e.subarray(s, s + 32768));
  return btoa(a);
}
const bt = "paca-sync.json.gz", xt = () => typeof CompressionStream < "u" && typeof DecompressionStream < "u", ue = "paca.sync.github.legacy-etag";
async function Je(t) {
  const e = new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(e).arrayBuffer());
}
async function Fe(t) {
  const e = new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(e).text();
}
function He(t) {
  let e = "";
  for (let a = 0; a < t.length; a += 32768) e += String.fromCharCode(...t.subarray(a, a + 32768));
  return btoa(e);
}
function Ue(t) {
  const e = atob(t.replace(/\s/g, "")), a = new Uint8Array(e.length);
  for (let s = 0; s < e.length; s++) a[s] = e.charCodeAt(s);
  return a;
}
async function nt(t, e, a) {
  const s = await kt(
    t.token,
    `/repos/${t.repo}/contents/${le(e)}?ref=${encodeURIComponent(t.branch || "main")}`,
    a ? { headers: { "If-None-Match": a } } : {}
  );
  if (s.status === 304) return { state: "same" };
  if (s.status === 404) return { state: "missing" };
  s.ok || $t(s, "read");
  const i = s.headers.get("ETag") ?? "", n = await s.json();
  if (n.content && n.encoding === "base64") return { state: "new", bytes: Ue(n.content), sha: n.sha, etag: i };
  const r = await kt(t.token, `/repos/${t.repo}/git/blobs/${n.sha}`, {
    headers: { Accept: "application/vnd.github.raw+json" }
  });
  return r.ok || $t(r, "read"), { state: "new", bytes: new Uint8Array(await r.arrayBuffer()), sha: n.sha, etag: i };
}
let J = null, U = null, O = null, st = !1, L = null;
const at = (t, e) => `${t.repo}@${t.branch}:${e}`;
function ze() {
  return !!x() && xt() && st;
}
function Ye(t) {
  try {
    const e = JSON.parse(localStorage.getItem(ue) || "null");
    return e && e.key === at(t, t.path) ? String(e.etag) : null;
  } catch {
    return null;
  }
}
function fe(t, e) {
  try {
    localStorage.setItem(ue, JSON.stringify({ key: at(t, t.path), etag: e }));
  } catch {
  }
}
const At = (t) => new TextDecoder().decode(t);
async function pe(t) {
  const e = at(t, t.path), a = U && U.key === e ? U : null, s = await nt(t, t.path, a?.etag);
  if (s.state === "same" && a)
    return O = a.sha, a.text;
  if (s.state === "missing")
    return O = null, U = null, "";
  if (s.state !== "new") return pe({ ...t });
  const i = At(s.bytes);
  return U = { key: e, etag: s.etag, sha: s.sha, text: i }, O = s.sha, i;
}
function zt(t) {
  try {
    const e = JSON.parse(t);
    return re(e) ? e : null;
  } catch {
    return null;
  }
}
async function ye() {
  const t = x();
  if (!t) throw new Error("unlinked");
  if (!xt()) return pe(t);
  const e = at(t, bt), a = J && J.key === e ? J : null, s = Ye(t), [i, n] = await Promise.all([nt(t, bt, a?.etag), nt(t, t.path, s)]);
  let r = null;
  if (i.state === "same" && a)
    r = a.text, O = a.sha;
  else if (i.state === "new")
    r = a && a.sha === i.sha ? a.text : await Fe(i.bytes), J = { key: e, etag: i.etag, sha: i.sha, text: r }, O = i.sha;
  else {
    if (i.state === "same")
      return J = null, ye();
    O = null, J = null;
  }
  st = !1, L = null;
  let c = null;
  if (n.state === "new")
    c = At(n.bytes), L = n.etag;
  else if (n.state === "same" && r === null) {
    const l = await nt(t, t.path);
    l.state === "new" && (c = At(l.bytes), L = l.etag);
  }
  if (r === null)
    return (c !== null || n.state !== "missing") && (st = !0), c ?? "";
  if (c !== null) {
    const l = zt(r), o = zt(c);
    if (l && o) {
      const u = ce(l, o), g = JSON.stringify(u);
      if (g !== r)
        return st = !0, console.info("[paca-sync] merged the old paca-sync.json written by an older build"), g;
    }
    L && fe(t, L), L = null;
  }
  return r;
}
async function Yt(t, e, a, s) {
  return kt(t.token, `/repos/${t.repo}/contents/${le(e)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `paca sync ${(/* @__PURE__ */ new Date()).toISOString()}`,
      content: a,
      branch: t.branch || "main",
      ...s ? { sha: s } : {}
    })
  });
}
async function Ke(t) {
  const e = x();
  if (!e) throw new Error("unlinked");
  const a = xt(), s = a ? bt : e.path, i = a ? He(await Je(t)) : Re(t);
  let n = await Yt(e, s, i, O);
  if (n.status === 409 || n.status === 422) {
    const o = await nt(e, s);
    O = o.state === "new" ? o.sha : null, n = await Yt(e, s, i, O);
  }
  n.ok || $t(n, "write"), O = (await n.json()).content?.sha ?? null;
  const c = at(e, s), l = O ? { key: c, etag: "", sha: O, text: t } : null;
  a ? (J = l, st = !1, L && fe(e, L), L = null) : U = l;
}
function ge() {
  return x() ? "github" : Ie() ? "drive" : null;
}
const H = "https://www.googleapis.com/drive/v3", Ge = "https://www.googleapis.com/upload/drive/v3", Kt = "Paca", ht = "paca-sync.json", Gt = "application/vnd.google-apps.folder", Q = "paca.sync.token", me = "paca.sync.link", qe = "paca.sync.auto", We = "paca.sync.status";
function lt(t, e) {
  try {
    const a = t.getItem(e);
    return a ? JSON.parse(a) : null;
  } catch {
    return null;
  }
}
function ut(t, e, a) {
  try {
    t.setItem(e, JSON.stringify(a));
  } catch {
  }
}
let P = lt(sessionStorage, Q) ?? lt(localStorage, Q);
function Tt() {
  return P && P.value && P.exp - 6e4 > Date.now() ? P.value : null;
}
function he() {
  return x() ? !0 : !!(P && P.value && P.exp - 6e4 > Date.now()) || yt();
}
const Qe = "paca.google.desktop", Nt = "paca.google.refresh", Ze = "https://oauth2.googleapis.com/token";
function we() {
  return window.pacaNative;
}
function Se() {
  const t = lt(localStorage, Qe);
  return t && t.id && t.secret ? t : null;
}
function Ve() {
  return !!(localStorage.getItem(Nt) && Se());
}
let _e = localStorage.getItem("paca.google.nativeSilent") === "1";
function yt() {
  return Ve() || !!we() && _e;
}
function qt(t, e) {
  P = { value: t, exp: Date.now() + Math.max(60, Number(e) || 3600) * 1e3 }, ut(sessionStorage, Q, P), ut(localStorage, Q, P);
}
let V = null;
function Bt() {
  return V || (V = (async () => {
    try {
      const t = localStorage.getItem(Nt), e = Se();
      if (t && e) {
        const i = await (await fetch(Ze, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: e.id, client_secret: e.secret, refresh_token: t, grant_type: "refresh_token" })
        })).json().catch(() => ({}));
        return i.access_token ? (qt(i.access_token, i.expires_in || 3600), !0) : ((i.error === "invalid_grant" || i.error === "invalid_client" || i.error === "unauthorized_client") && localStorage.removeItem(Nt), !1);
      }
      const a = we();
      if (a) {
        const s = await a("googleToken", "0").catch(() => "");
        if (s)
          return qt(s, 3300), !0;
        _e = !1, localStorage.removeItem("paca.google.nativeSilent");
      }
      return !1;
    } catch {
      return !1;
    } finally {
      window.setTimeout(() => V = null, 0);
    }
  })(), V);
}
async function Xe() {
  const t = Tt();
  return t || (yt() && await Bt() ? Tt() : null);
}
window.setInterval(() => {
  yt() && (!P || P.exp - 5 * 6e4 < Date.now()) && Bt();
}, 6e4);
yt() && !Tt() && Bt();
async function tn() {
  const t = await Xe();
  if (t) return t;
  throw new Error("auth");
}
function it() {
  return x() ? { folderId: "", fileId: "github" } : Ie();
}
function Ie() {
  const t = lt(localStorage, me);
  return t && t.fileId ? t : null;
}
function en(t) {
  ut(localStorage, me, t);
}
function nn() {
  try {
    return localStorage.getItem(qe) !== "false";
  } catch {
    return !0;
  }
}
function sn(t) {
  ut(localStorage, We, t);
}
async function R(t, e = {}) {
  const a = await tn(), s = await fetch(t, {
    ...e,
    cache: "no-store",
    headers: { ...e.headers ?? {}, Authorization: `Bearer ${a}` }
  });
  if (s.status === 401) {
    P = null;
    try {
      sessionStorage.removeItem(Q), localStorage.removeItem(Q);
    } catch {
    }
    throw new Error("auth");
  }
  if (!s.ok) throw new Error(`drive ${s.status}`);
  return s;
}
const an = (t, e) => `${H}/files?${new URLSearchParams({
  q: t,
  fields: e,
  spaces: "drive",
  pageSize: "10"
}).toString()}`;
async function wt(t, e) {
  return (await (await R(an(t, e))).json()).files ?? [];
}
async function on() {
  const e = (await (await R(`${H}/about?fields=user(emailAddress)`)).json()).user?.emailAddress;
  let s = (await wt(
    `name = '${Kt}' and mimeType = '${Gt}' and 'root' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  s || (s = (await (await R(`${H}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: Kt, mimeType: Gt })
  })).json()).id);
  let n = (await wt(
    `name = '${ht}' and '${s}' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  if (!n) {
    const c = await wt(
      `name = '${ht}' and 'root' in parents and trashed = false`,
      "files(id)"
    );
    c[0] && (await R(
      `${H}/files/${c[0].id}?addParents=${s}&removeParents=root&fields=id`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      }
    ), n = c[0].id);
  }
  n || (n = (await (await R(`${H}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: ht,
      parents: [s],
      mimeType: "application/json"
    })
  })).json()).id);
  const r = { folderId: s, fileId: n, email: e };
  return en(r), r;
}
function Wt() {
  return x() ? ze() : !1;
}
let F = null;
async function Qt(t) {
  const e = await (await R(`${H}/files/${t}?fields=md5Checksum,size`)).json();
  if (e.md5Checksum && F && F.fileId === t && F.md5 === e.md5Checksum)
    return F.text;
  const s = await (await R(`${H}/files/${t}?alt=media`)).text();
  return F = e.md5Checksum ? { fileId: t, md5: e.md5Checksum, text: s } : null, s;
}
async function rn() {
  if (x()) return ye();
  const t = it();
  if (!t) throw new Error("unlinked");
  try {
    return await Qt(t.fileId);
  } catch (e) {
    if (String(e?.message).includes("404")) {
      const a = await on();
      return await Qt(a.fileId);
    }
    throw e;
  }
}
async function cn(t) {
  if (x()) return Ke(t);
  const e = it();
  if (!e) throw new Error("unlinked");
  const a = await R(
    `${Ge}/files/${e.fileId}?uploadType=media&fields=id,md5Checksum`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: t
    }
  );
  try {
    const s = await a.json();
    F = s.md5Checksum ? { fileId: e.fileId, md5: s.md5Checksum, text: t } : null;
  } catch {
    F = null;
  }
}
let rt = null;
function dn() {
  if (rt) return rt;
  const t = [document.getElementById("root"), document.getElementById("app"), document.body.firstElementChild];
  for (const e of t) {
    if (!e) continue;
    const a = Object.keys(e).find((n) => n.startsWith("__reactContainer$"));
    if (!a) continue;
    let s = [e[a]], i = 0;
    for (; s.length && i < 2e4; ) {
      const n = s.pop();
      if (i += 1, !n) continue;
      const r = n.memoizedProps?.client;
      if (r && typeof r.invalidateQueries == "function")
        return rt = r, rt;
      n.sibling && s.push(n.sibling), n.child && s.push(n.child), s.length > 5e3 && (s = s.slice(-5e3));
    }
  }
  return null;
}
function ln() {
  try {
    const t = dn();
    t && t.invalidateQueries();
  } catch {
  }
  try {
    document.dispatchEvent(new Event("visibilitychange")), window.dispatchEvent(new Event("focus"));
  } catch {
  }
}
async function Zt() {
  const t = globalThis;
  if (!t.__pacaDb || !t.__pacaPg?.run || t.__pacaPgClosed) return null;
  try {
    const e = await t.__pacaPg.run(
      () => t.__pacaDb.query("SELECT pg_snapshot_xmax(pg_current_snapshot())::text AS x")
    );
    return String(e?.rows?.[0]?.x ?? "") || null;
  } catch {
    return null;
  }
}
function je(t) {
  let e = 2166136261, a = 0;
  for (let s = 0; s < t.length; s += 1) {
    const i = t.charCodeAt(s);
    e = Math.imul(e ^ i, 16777619), a = Math.imul(a, 31) + i | 0;
  }
  return `${t.length}:${(e >>> 0).toString(36)}:${(a >>> 0).toString(36)}`;
}
const un = [
  "projects",
  "tasks",
  "plugin_data_com_paca_time_logging.task_time_logs",
  "sprints",
  "task_assignees",
  "task_statuses",
  "task_types",
  "custom_field_definitions",
  "project_members"
];
async function ke() {
  const t = globalThis;
  if (!t.__pacaDb || !t.__pacaPg?.run || t.__pacaPgClosed) return null;
  try {
    return await t.__pacaPg.run(async () => {
      const e = [];
      for (const a of un) {
        if (!(await t.__pacaDb.query("SELECT to_regclass($1) IS NOT NULL AS ok", [a])).rows?.[0]?.ok) {
          e.push(`${a}:-`);
          continue;
        }
        const i = await t.__pacaDb.query(
          `SELECT count(*)::text AS n, COALESCE(sum(hashtext(x::text)::bigint), 0)::text AS h FROM ${a} x`
        );
        e.push(`${a}:${i.rows?.[0]?.n}:${i.rows?.[0]?.h}`);
      }
      return e.join("|");
    });
  } catch {
    return null;
  }
}
const fn = "/api/v1", v = "pacaSyncId", Y = "pacaSyncSeen", K = "pacaSyncUpdatedAt", Et = "pacaSyncTimeLogs", vt = "pacaSyncSprints", q = "com.paca.time-logging";
class _ extends Error {
}
async function $e(t) {
  try {
    const e = await S(`/projects/${t}/task-types`);
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
async function pn(t) {
  const e = [];
  let a = null;
  try {
    for (let s = 0; s < 20; s += 1) {
      const i = new URLSearchParams({ page_size: "100" });
      a && i.set("cursor", a);
      const n = await S(`/projects/${t}/sprints?${i.toString()}`);
      if (Array.isArray(n)) return n;
      if (e.push(...n.items ?? []), a = n.next_cursor ?? null, !a) break;
    }
  } catch (s) {
    if (s instanceof _) throw s;
  }
  return e;
}
const Vt = 45e3;
async function S(t, e) {
  const a = performance.now();
  try {
    return await yn(t, e);
  } finally {
    const s = performance.now() - a;
    s > 300 && console.info(`[paca-sync] slow ${e?.method ?? "GET"} ${t.split("?")[0]} ${Math.round(s)} ms`);
  }
}
async function yn(t, e) {
  const a = fetch(`${fn}${t}`, {
    ...e,
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...e?.body ? { "Content-Type": "application/json" } : {},
      ...e?.headers ?? {}
    }
  }), s = e?.method && e.method !== "GET" ? await a : await Promise.race([
    a,
    new Promise(
      (n, r) => setTimeout(
        () => r(new Error(`پاکا به درخواست ${t.split("?")[0]} پس از ${Vt / 1e3} ثانیه جواب نداد`)),
        Vt
      )
    )
  ]);
  if (s.status === 401) throw new _("unauthorized");
  if (!s.ok) {
    let n = "";
    try {
      const r = await s.json();
      n = r?.error ? `: ${r.error}` : "";
    } catch {
    }
    throw new Error(`HTTP ${s.status}${n}`);
  }
  if (s.status === 204) return;
  const i = await s.json();
  return i?.data ?? i;
}
async function gn() {
  const t = [];
  let e = 1;
  for (; ; ) {
    const a = await S(
      `/projects?page=${e}&page_size=100`
    ), s = a.items ?? [];
    t.push(...s);
    const i = typeof a.total == "number" ? a.total : t.length;
    if (s.length === 0 || t.length >= i || e > 50) break;
    e += 1;
  }
  return t;
}
let St = !0;
async function mn(t) {
  try {
    return await Xt(t, St);
  } catch (e) {
    if (!St || e instanceof _) throw e;
    return St = !1, Xt(t, !1);
  }
}
async function Xt(t, e) {
  const a = [];
  let s = null;
  for (; ; ) {
    const i = new URLSearchParams({ page_size: "200" });
    e && i.set("include", "assignees"), s && i.set("cursor", s);
    const n = await S(
      `/projects/${t}/tasks?${i.toString()}`
    );
    if (a.push(...n.items ?? []), s = n.next_cursor ?? null, !s) break;
  }
  return a;
}
async function be(t) {
  try {
    const e = await S(
      `/projects/${t}/task-statuses`
    );
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
async function Ae(t) {
  try {
    const e = await S(
      `/projects/${t}/members?page_size=100`
    );
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
const gt = (t) => t && (t.full_name || t.agent_name || t.username) || "", ft = "paca.sync.ownerAlias";
let z;
async function Mt() {
  if (z !== void 0) return z;
  try {
    const t = await S("/users/me");
    z = { id: t?.id, name: t?.full_name || t?.username || "" };
  } catch (t) {
    if (t instanceof _) throw t;
    z = null;
  }
  return z;
}
const _t = "paca.sync.ownerSeen";
async function hn(t) {
  const e = await Mt();
  if (!e) return t?.owner;
  const a = (e.name || "").trim();
  let s = "";
  try {
    s = localStorage.getItem(_t) ?? "";
  } catch {
  }
  let i = (t?.owner?.name || "").trim();
  if (!i && /^admin$/i.test(a)) {
    const r = /* @__PURE__ */ new Map();
    for (const l of t?.tasks ?? []) for (const o of l.assignees ?? []) r.set(o, (r.get(o) ?? 0) + 1);
    const c = [...r.entries()].sort((l, o) => o[1] - l[1])[0];
    c && r.size === 1 && (i = c[0]);
  }
  if (!!s && a && a !== s && !/^admin$/i.test(a) || !i && a && !/^admin$/i.test(a)) {
    try {
      localStorage.setItem(_t, a), localStorage.setItem(ft, a);
    } catch {
    }
    return i === a && t?.owner ? t.owner : { name: a, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
  }
  if (!i) return t?.owner;
  if (a !== i)
    try {
      await S("/users/me", { method: "PATCH", body: JSON.stringify({ full_name: i }) }), z = { ...e, name: i };
    } catch (r) {
      if (r instanceof _) throw r;
      return t?.owner;
    }
  try {
    localStorage.setItem(_t, i), localStorage.setItem(ft, i);
  } catch {
  }
  return t?.owner ?? { name: i, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
}
function Te() {
  try {
    return localStorage.getItem(ft) ?? "";
  } catch {
    return "";
  }
}
const Ne = (t) => !t.agent_name && (!t.member_type || t.member_type === "user" || t.member_type === "human");
function Pt(t, e) {
  return !e || !Ne(t) ? !1 : t.user_id && e.id ? t.user_id === e.id : !!e.name && gt(t) === e.name;
}
function wn(t, e) {
  const a = Te();
  return a && Pt(t, e) ? a : gt(t);
}
const Ot = /* @__PURE__ */ new Map();
async function Sn(t) {
  let e = Ot.get(t);
  return e || (e = await Ae(t), Ot.set(t, e)), e;
}
async function te(t, e) {
  if (!Array.isArray(t.assignees)) return;
  const a = await Sn(e);
  if (!a.length) return;
  const s = await Mt(), i = [];
  for (const n of t.assignees) {
    let r = a.find((c) => gt(c) === n);
    if (!r && n === Te() && (r = a.find((c) => Pt(c, s))), !r) {
      const c = a.find((l) => Pt(l, s)) ?? a.filter(Ne).at(0);
      if (c && !a.some((l) => l.agent_name === n)) {
        r = c;
        try {
          localStorage.setItem(ft, n);
        } catch {
        }
      }
    }
    r && !i.includes(r.id) && i.push(r.id);
  }
  return i;
}
const _n = (t, e) => t.length === e.length && [...t].sort().join() === [...e].sort().join();
function In(t) {
  return t ? Array.isArray(t.assignee_ids) ? t.assignee_ids : (t.assignees ?? []).map((e) => e.id) : [];
}
async function jn(t, e) {
  const a = await kn(t);
  if (a) return a;
  const s = await $n(t);
  if (s) return s;
  const i = [];
  for (const n of e)
    try {
      const r = await S(
        `/plugins/${q}/projects/${t}/tasks/${n}/time-logs`
      );
      i.push(...Array.isArray(r) ? r : r?.logs ?? []);
    } catch (r) {
      if (r instanceof _) throw r;
      return null;
    }
  return i;
}
const ee = (t) => `regexp_replace(regexp_replace(to_char(${t} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US'), '0+$', ''), '\\.$', '') || 'Z'`;
async function kn(t) {
  const e = globalThis;
  if (!e.__pacaDb || !e.__pacaPg?.run || e.__pacaPgClosed) return null;
  try {
    return ((await e.__pacaPg.run(
      () => e.__pacaDb.query(
        `SELECT l.id::text AS id, l.task_id::text AS task_id, l.member_id::text AS member_id,
					to_char(l.spent_date, 'YYYY-MM-DD') || 'T00:00:00Z' AS spent_date,
					l.minutes_spent, l.note, ${ee("l.created_at")} AS created_at, ${ee("l.updated_at")} AS updated_at
				FROM plugin_data_com_paca_time_logging.task_time_logs l
				JOIN tasks t ON t.id = l.task_id
				WHERE t.project_id = $1 AND t.deleted_at IS NULL
				ORDER BY l.spent_date DESC, l.created_at DESC`,
        [t]
      )
    ))?.rows ?? []).map((s) => ({ ...s, minutes_spent: Number(s.minutes_spent) }));
  } catch (a) {
    return console.info("[paca-sync] direct time-log read failed", a), null;
  }
}
async function $n(t) {
  const e = [];
  for (let a = 1; a <= 200; a += 1) {
    let s;
    try {
      s = await S(
        `/plugins/${q}/projects/${t}/time-logs?page_size=100&page=${a}`
      );
    } catch (r) {
      if (r instanceof _) throw r;
      return null;
    }
    const i = Array.isArray(s) ? s : s?.logs ?? [];
    e.push(...i);
    const n = Array.isArray(s) ? e.length : s?.total ?? e.length;
    if (i.length === 0 || e.length >= n || Array.isArray(s)) break;
  }
  return e;
}
function G() {
  return typeof crypto < "u" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
async function bn(t) {
  const e = await gn(), a = [], s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  let c = [], l = !1;
  for (let p = 0; p < e.length; p += 1) {
    const d = e[p].id, y = await mn(d);
    if (a.push(...y), s.set(d, await be(d)), i.set(d, await $e(d)), n.set(d, await pn(d)), c) {
      const $ = y.length ? await jn(d, y.map((E) => E.id)) : [];
      $ === null ? c = null : y.length && (l = !0, c.push(...$), $.length && r.set(d, await Ae(d)));
    }
    t?.(p + 1, e.length);
  }
  const o = [], u = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), h = (/* @__PURE__ */ new Date()).toISOString();
  for (const p of e) {
    const d = { ...p.settings ?? {} }, y = et({
      name: p.name,
      description: p.description ?? "",
      createdAt: p.created_at,
      updatedAt: p.created_at
    });
    let $ = !1, E = typeof d[v] == "string" ? d[v] : "";
    E || (E = G(), d[v] = E, $ = !0);
    const T = typeof d[Y] == "string" ? d[Y] : null;
    let D;
    T === null ? (d[Y] = y, d[K] = p.created_at, D = p.created_at, $ = !0) : T !== y ? (d[Y] = y, d[K] = h, D = h, $ = !0) : D = typeof d[K] == "string" ? d[K] : p.created_at, $ && (await S(`/projects/${p.id}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: d })
    }), p.settings = d), g.set(p.id, E), u.set(E, p), o.push({
      syncId: E,
      name: p.name,
      description: p.description ?? "",
      createdAt: p.created_at,
      updatedAt: D
    });
  }
  const I = [], f = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
  for (const p of e) {
    const d = p.settings?.[vt] ?? {};
    for (const y of n.get(p.id) ?? []) {
      const $ = typeof d[y.id] == "string" ? d[y.id] : y.id;
      A.set(y.id, $), f.set($, y), I.push({
        syncId: $,
        projectSyncId: g.get(p.id) ?? "",
        name: y.name,
        goal: y.goal ?? null,
        startDate: y.start_date ?? null,
        endDate: y.end_date ?? null,
        status: y.status || "planned",
        createdAt: y.created_at,
        updatedAt: y.updated_at || y.created_at
      });
    }
  }
  const w = [], m = /* @__PURE__ */ new Map(), j = await Mt();
  Ot.clear();
  for (const p of a) {
    const d = { ...p.custom_fields ?? {} };
    let y = typeof d[v] == "string" ? d[v] : "";
    if (!y) {
      y = G();
      const M = await S(
        `/projects/${p.project_id}/tasks/${p.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            custom_fields: { ...d, [v]: y }
          })
        }
      );
      M?.updated_at && (p.updated_at = M.updated_at);
    }
    m.set(y, p);
    const $ = (s.get(p.project_id) ?? []).find(
      (M) => M.id === p.status_id
    ), E = (p.assignees ?? []).map((M) => wn(M, j)).filter(Boolean), T = {
      syncId: y,
      projectSyncId: g.get(p.project_id) ?? "",
      title: p.title,
      description: p.description ?? null,
      importance: p.importance ?? 0,
      tags: p.tags ?? [],
      createdAt: p.created_at,
      updatedAt: p.updated_at ?? p.created_at,
      startDate: p.start_date ?? null,
      dueDate: p.due_date ?? null
    }, D = Ce(p.custom_fields);
    D && (T.fields = D);
    const Z = De(p.custom_fields);
    Z && (T.driveFiles = Z), $ && (T.statusName = $.name, T.statusCategory = $.category), p.assignees && (T.assignee = E[0] ?? null, T.assignees = E);
    const ot = (i.get(p.project_id) ?? []).find((M) => M.id === p.task_type_id);
    T.typeName = ot ? ot.name : null, T.storyPoints = typeof p.story_points == "number" ? p.story_points : null, T.sprintSyncId = p.sprint_id ? A.get(p.sprint_id) ?? null : null, w.push(T);
  }
  {
    const p = /* @__PURE__ */ new Map();
    for (const [d, y] of m) p.set(y.id, d);
    a.forEach((d, y) => {
      const $ = w[y];
      $.parentSyncId = d.parent_task_id ? p.get(d.parent_task_id) ?? null : null;
    });
  }
  const k = new Map(a.map((p) => [p.id, p])), B = new Map(e.map((p) => [p.id, p])), N = /* @__PURE__ */ new Map();
  let b = null;
  if (c && l) {
    b = [];
    for (const d of c) {
      const y = k.get(d.task_id);
      if (!y) continue;
      const E = B.get(y.project_id)?.settings?.[Et] ?? {}, T = typeof E[d.id] == "string" ? E[d.id] : d.id;
      N.set(T, d);
      const D = Number(d.minutes_spent) || 0, Z = (r.get(y.project_id) ?? []).find(
        (ot) => ot.id === d.member_id
      );
      b.push({
        syncId: T,
        taskSyncId: String(y.custom_fields?.[v] ?? ""),
        projectSyncId: g.get(y.project_id) ?? "",
        date: String(d.spent_date ?? "").slice(0, 10),
        minutes: D,
        seconds: D * 60,
        note: d.note ?? "",
        ...Z ? { member: gt(Z) } : {},
        createdAt: d.created_at,
        updatedAt: d.updated_at || d.created_at
      });
    }
    const p = /* @__PURE__ */ new Map();
    for (const [d, y] of m) p.set(y.id, d);
    for (const d of b)
      if (!d.taskSyncId) {
        const y = N.get(d.syncId);
        d.taskSyncId = (y && p.get(y.task_id)) ?? "";
      }
  }
  return {
    projects: e,
    tasks: a,
    projectRecords: o,
    taskRecords: w,
    projectBySync: u,
    taskBySync: m,
    statusesByProject: s,
    typesByProject: i,
    sprintRecords: I,
    sprintBySync: f,
    timeLogRecords: b,
    logBySync: N,
    localTimeLogs: c ?? []
  };
}
function An(t, e) {
  return {
    format: "paca-sync",
    version: 1,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    sync: {
      rev: e,
      updatedBy: "paca-web",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    projects: t.projectRecords,
    tasks: t.taskRecords,
    ...t.timeLogRecords ? { timeLogs: t.timeLogRecords } : {},
    sprints: t.sprintRecords
  };
}
const C = (t) => {
  const e = t?.message ?? String(t);
  return /Failed to fetch|NetworkError|Load failed/i.test(e) ? "ارتباط با سرور محلی پاکا برقرار نشد" : e;
};
async function Tn(t, e, a) {
  const s = {
    title: e.title || "(بدون عنوان)",
    custom_fields: { ...dt(e), [v]: e.syncId }
  };
  try {
    return await S(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        ...s,
        custom_fields: { ...e.fields ?? {}, ...dt(e), [v]: e.syncId },
        description: Ct(e) ?? void 0,
        importance: e.importance ?? 0,
        tags: e.tags ?? [],
        ...Lt(e, null, a)
      })
    });
  } catch (i) {
    if (i instanceof _) throw i;
    const n = await S(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify(s)
    }).catch((c) => {
      throw c instanceof _ ? c : new Error(`${C(i)} / ${C(c)}`);
    }), r = [
      { description: Ct(e) ?? void 0 },
      { importance: e.importance ?? 0 },
      { tags: e.tags ?? [] },
      ...e.fields ? [{ custom_fields: { ...e.fields, ...dt(e), [v]: e.syncId } }] : [],
      ...Object.entries(Lt(e, null, a)).map(([c, l]) => ({ [c]: l }))
    ];
    for (const c of r)
      try {
        await S(`/projects/${t}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(c)
        });
      } catch (l) {
        if (l instanceof _) throw l;
      }
    return n;
  }
}
async function Nn(t, e) {
  if (!e) return 0;
  const a = new Set(e.projects.map((n) => n.syncId)), s = (n) => (n || "").replace(/\s+/g, " ").trim();
  let i = 0;
  for (const n of e.projects) {
    if (n.deleted || t.projectBySync.has(n.syncId)) continue;
    const r = t.projectRecords.filter(
      (g) => !a.has(g.syncId) && s(g.name) === s(n.name)
    );
    if (r.length !== 1) continue;
    const c = r[0], l = t.projectBySync.get(c.syncId);
    if (!l) continue;
    const o = { ...l.settings ?? {}, [v]: n.syncId };
    await S(`/projects/${l.id}`, { method: "PATCH", body: JSON.stringify({ settings: o }) }), l.settings = o;
    const u = c.syncId;
    t.projectBySync.delete(u), t.projectBySync.set(n.syncId, l), c.syncId = n.syncId;
    for (const g of t.taskRecords) g.projectSyncId === u && (g.projectSyncId = n.syncId);
    for (const g of t.timeLogRecords ?? []) g.projectSyncId === u && (g.projectSyncId = n.syncId);
    i += 1;
  }
  return i;
}
let Dt = null;
function ne(t) {
  Dt = t;
}
function Ee(t, e, a) {
  Dt && (e === 1 || e === a || e % 5 === 0) && Dt(`${t}… (${e} از ${a})`);
}
async function En(t, e, a = /* @__PURE__ */ new Set()) {
  const s = {
    createdProjects: 0,
    createdTasks: 0,
    updatedProjects: 0,
    updatedTasks: 0,
    createdTimeLogs: 0,
    updatedTimeLogs: 0,
    sprints: 0,
    presentProjects: [],
    failures: []
  }, i = /* @__PURE__ */ new Map();
  for (const o of e.projectRecords)
    i.set(o.syncId, o);
  const n = /* @__PURE__ */ new Map();
  for (const o of e.taskRecords)
    n.set(o.syncId, o);
  const r = /* @__PURE__ */ new Map();
  for (const o of t.projects) {
    const u = e.projectBySync.get(o.syncId);
    if (o.deleted) continue;
    if (!u) {
      let I;
      try {
        I = await S("/projects", {
          method: "POST",
          body: JSON.stringify({
            name: o.name,
            description: o.description ?? "",
            task_id_prefix: Ln(o.name, o.syncId),
            settings: {
              [v]: o.syncId,
              [Y]: et(o),
              [K]: o.updatedAt
            }
          })
        });
      } catch (f) {
        if (f instanceof _) throw f;
        s.failures.push(`پروژهٔ «${o.name}» ساخته نشد: ${C(f)}`);
        continue;
      }
      r.set(o.syncId, I.id), e.projectBySync.has(o.syncId) || e.projectBySync.set(o.syncId, I), s.presentProjects.push(o.syncId), s.createdProjects += 1;
      continue;
    }
    r.set(o.syncId, u.id), s.presentProjects.push(o.syncId);
    const g = i.get(o.syncId);
    if (!g || et(g) === et(o) || Date.parse(o.updatedAt) <= Date.parse(g.updatedAt)) continue;
    const h = { ...u.settings ?? {} };
    h[v] = o.syncId, h[Y] = et(o), h[K] = o.updatedAt;
    try {
      await S(`/projects/${u.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: o.name,
          description: o.description ?? "",
          settings: h
        })
      }), s.updatedProjects += 1;
    } catch (I) {
      if (I instanceof _) throw I;
      s.failures.push(`پروژهٔ «${o.name}» به‌روز نشد: ${C(I)}`);
    }
  }
  const c = [];
  let l = 0;
  for (const o of t.tasks) {
    Ee("در حال اعمال تغییرات کارها", ++l, t.tasks.length);
    const u = e.taskBySync.get(o.syncId);
    if (!u && o.deleted) continue;
    if (!u) {
      const w = r.get(o.projectSyncId);
      if (!w) {
        const m = t.projects.find((j) => j.syncId === o.projectSyncId);
        s.failures.push(
          m ? `کار «${o.title}» منتقل نشد: پروژهٔ «${m.name}» در این دستگاه ساخته نشد` : `کار «${o.title}» منتقل نشد: پروژهٔ آن در فایل همگام‌سازی نیست`
        );
        continue;
      }
      try {
        let m = e.statusesByProject.get(w) ?? [];
        m.length || (m = await be(w).catch((k) => {
          if (k instanceof _) throw k;
          return [];
        }), m.length && e.statusesByProject.set(w, m));
        const j = await Tn(w, o, m);
        if (j?.id) {
          const k = await te(o, w).catch(() => {
          });
          k?.length && await S(`/projects/${w}/tasks/${j.id}`, {
            method: "PATCH",
            body: JSON.stringify({ assignee_ids: k })
          }).catch((B) => {
            if (B instanceof _) throw B;
          }), e.taskBySync.set(o.syncId, { ...j, project_id: w }), c.push(o);
        }
        s.createdTasks += 1;
      } catch (m) {
        if (m instanceof _) throw m;
        s.failures.push(`کار «${o.title}» ساخته نشد: ${C(m)}`);
      }
      continue;
    }
    const g = n.get(o.syncId);
    if (!g || Ht(g) === Ht(o) || Date.parse(o.updatedAt) <= Date.parse(g.updatedAt)) continue;
    c.push(o);
    const h = { ...u.custom_fields ?? {} }, I = await te(o, u.project_id).catch((w) => {
      if (w instanceof _) throw w;
    }), f = I && !_n(I, In(u)) ? { assignee_ids: I } : {}, A = (w) => S(`/projects/${u.project_id}/tasks/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: o.title,
        description: Ct(o) ?? void 0,
        importance: o.importance ?? 0,
        tags: o.tags ?? [],
        custom_fields: { ...h, ...w ? o.fields ?? {} : {}, ...dt(o), [v]: o.syncId },
        ...Lt(o, u, e.statusesByProject.get(u.project_id) ?? []),
        ...f
      })
    });
    try {
      try {
        await A(!0);
      } catch (w) {
        if (w instanceof _ || !o.fields) throw w;
        await A(!1);
      }
      s.updatedTasks += 1;
    } catch (w) {
      if (w instanceof _) throw w;
      s.failures.push(`کار «${o.title}» به‌روز نشد: ${C(w)}`);
    }
  }
  if (await vn(t, e, s), await Pn(c, e, s), e.timeLogRecords && Array.isArray(t.timeLogs))
    try {
      await Dn(t, e, a, s);
    } catch (o) {
      if (o instanceof _) throw o;
      s.failures.push(`زمان‌های ثبت‌شده منتقل نشدند: ${C(o)}`);
    }
  return s;
}
async function vn(t, e, a) {
  if (!Array.isArray(t.sprints)) return;
  const s = new Map(e.sprintRecords.map((n) => [n.syncId, n])), i = (n) => n && !Number.isNaN(Date.parse(n)) ? new Date(n).toISOString() : null;
  for (const n of t.sprints) {
    if (n.deleted) continue;
    const r = e.projectBySync.get(n.projectSyncId);
    if (!r) continue;
    const c = e.sprintBySync.get(n.syncId), l = {
      name: n.name || "اسپرینت",
      goal: n.goal ?? null,
      start_date: i(n.startDate),
      end_date: i(n.endDate)
    };
    try {
      if (!c) {
        let u = null;
        for (const h of [n.status, "planned"])
          try {
            u = await S(`/projects/${r.id}/sprints`, {
              method: "POST",
              body: JSON.stringify({ ...l, status: h })
            });
            break;
          } catch (I) {
            if (I instanceof _ || h === "planned") throw I;
          }
        if (!u?.id) continue;
        e.sprintBySync.set(n.syncId, u);
        const g = { ...r.settings ?? {} };
        g[vt] = { ...g[vt] ?? {}, [u.id]: n.syncId }, await S(`/projects/${r.id}`, { method: "PATCH", body: JSON.stringify({ settings: g }) }), r.settings = g, a.sprints += 1;
        continue;
      }
      const o = s.get(n.syncId);
      if (!o || Jt(o) === Jt(n) || Date.parse(n.updatedAt) <= Date.parse(o.updatedAt)) continue;
      try {
        await S(`/projects/${r.id}/sprints/${c.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...l, status: n.status })
        });
      } catch (u) {
        if (u instanceof _ || n.status !== "completed") throw u;
        await S(`/projects/${r.id}/sprints/${c.id}`, { method: "PATCH", body: JSON.stringify(l) }), await S(`/projects/${r.id}/sprints/${c.id}/complete`, { method: "POST", body: "{}" });
      }
      a.sprints += 1;
    } catch (o) {
      if (o instanceof _) throw o;
      a.failures.push(`اسپرینت «${n.name}» منتقل نشد: ${C(o)}`);
    }
  }
}
async function Pn(t, e, a) {
  const s = [...t].sort((i, n) => +(n.typeName === "Epic") - +(i.typeName === "Epic"));
  for (const i of s) {
    if (i.typeName === void 0 && i.parentSyncId === void 0 && i.storyPoints === void 0) continue;
    const n = e.taskBySync.get(i.syncId);
    if (!n) continue;
    const r = {};
    if (i.typeName !== void 0) {
      e.typesByProject.has(n.project_id) || e.typesByProject.set(n.project_id, await $e(n.project_id));
      let c = e.typesByProject.get(n.project_id) ?? [], l = i.typeName ? c.find((u) => u.name === i.typeName) : void 0;
      if (i.typeName && !l)
        try {
          const u = await S(`/projects/${n.project_id}/task-types`, {
            method: "POST",
            body: JSON.stringify({ name: i.typeName })
          });
          u?.id && (l = u, c = [...c, u], e.typesByProject.set(n.project_id, c));
        } catch (u) {
          if (u instanceof _) throw u;
        }
      const o = l ? l.id : null;
      (l || i.typeName === null) && (n.task_type_id ?? null) !== o && (r.task_type_id = o);
    }
    if (i.parentSyncId !== void 0) {
      const c = i.parentSyncId ? e.taskBySync.get(i.parentSyncId) : void 0, l = c && c.project_id === n.project_id ? c.id : null;
      i.parentSyncId && !c || (n.parent_task_id ?? null) !== l && (r.parent_task_id = l);
    }
    if (i.sprintSyncId !== void 0) {
      const c = i.sprintSyncId ? e.sprintBySync.get(i.sprintSyncId) : void 0, l = c && c.project_id === n.project_id ? c.id : null;
      i.sprintSyncId && !l || (n.sprint_id ?? null) !== l && (r.sprint_id = l);
    }
    if (i.storyPoints !== void 0 && (n.story_points ?? null) !== i.storyPoints && (r.story_points = i.storyPoints), !!Object.keys(r).length)
      try {
        const c = await S(`/projects/${n.project_id}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(r)
        });
        e.taskBySync.set(i.syncId, { ...n, ...r, ...c?.id ? c : {}, project_id: n.project_id });
      } catch (c) {
        if (c instanceof _) throw c;
        a.failures.push(`نوع یا والد کار «${i.title}» تنظیم نشد: ${C(c)}`);
      }
  }
}
function Lt(t, e, a) {
  const s = {};
  if (t.statusName !== void 0 || t.statusCategory !== void 0) {
    const i = a.find((n) => n.name === t.statusName) ?? a.find((n) => n.category === t.statusCategory);
    i && i.id !== e?.status_id && (s.status_id = i.id);
  }
  for (const [i, n] of [
    ["startDate", "start_date"],
    ["dueDate", "due_date"]
  ]) {
    const r = t[i];
    r !== void 0 && W(r) !== W(e?.[n] ?? null) && (r === null ? s[n] = null : Number.isNaN(Date.parse(r)) || (s[n] = new Date(r).toISOString()));
  }
  return s;
}
function Ct(t) {
  const e = t.description;
  if (Array.isArray(e)) return e;
  const a = typeof e == "string" ? e : t.descriptionMarkdown ?? null;
  return typeof a != "string" ? e ?? null : On(a);
}
function On(t) {
  const e = { textColor: "default", backgroundColor: "default", textAlignment: "right" }, a = (i) => i.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(
    (n) => n.startsWith("**") && n.endsWith("**") ? { type: "text", text: n.slice(2, -2), styles: { bold: !0 } } : { type: "text", text: n, styles: {} }
  ), s = [];
  for (const i of t.split(/\r?\n/)) {
    const n = i.trimEnd();
    if (!n.trim()) continue;
    const r = n.match(/^(#{1,3})\s+(.*)$/), c = n.match(/^\s*[-*•]\s+(.*)$/), l = n.match(/^\s*[0-9۰-۹]+[.)]\s+(.*)$/);
    r ? s.push({ id: G(), type: "heading", props: { ...e, level: r[1].length }, content: a(r[2]), children: [] }) : c ? s.push({ id: G(), type: "bulletListItem", props: e, content: a(c[1]), children: [] }) : l ? s.push({ id: G(), type: "numberedListItem", props: e, content: a(l[1]), children: [] }) : s.push({ id: G(), type: "paragraph", props: e, content: a(n), children: [] });
  }
  return s;
}
async function Dn(t, e, a, s) {
  const i = /* @__PURE__ */ new Map();
  for (const u of e.timeLogRecords ?? []) i.set(u.syncId, u);
  const n = /* @__PURE__ */ new Map(), r = (u) => {
    let g = n.get(u.id);
    return g || (g = { ...u.settings ?? {} }, n.set(u.id, g)), g;
  }, c = async (u, g, h) => {
    const I = e.projects.find((w) => w.id === u);
    if (!I) return;
    const f = r(I), A = { ...f[Et] ?? {} };
    A[g] = h, f[Et] = A, await S(`/projects/${u}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: f })
    }), I.settings = f;
  }, l = /* @__PURE__ */ new Set();
  let o = 0;
  for (const u of t.timeLogs ?? []) {
    if (Ee("در حال اعمال زمان‌های ثبت‌شده", ++o, (t.timeLogs ?? []).length), u.deleted) {
      const m = e.logBySync.get(u.syncId), j = m && e.tasks.find((k) => k.id === m.task_id);
      if (m && j)
        try {
          await S(
            `/plugins/${q}/projects/${j.project_id}/tasks/${j.id}/time-logs/${m.id}`,
            { method: "DELETE" }
          ), s.updatedTimeLogs += 1;
        } catch (k) {
          if (k instanceof _) throw k;
        }
      continue;
    }
    const g = de(u), h = String(u.date ?? "").slice(0, 10);
    if (!g || !/^\d{4}-\d{2}-\d{2}$/.test(h)) continue;
    const I = e.logBySync.get(u.syncId);
    if (I) {
      const m = i.get(u.syncId);
      if (!m || Ut(m) === Ut(u) || Date.parse(u.updatedAt) <= Date.parse(m.updatedAt)) continue;
      const j = e.tasks.find((k) => k.id === I.task_id);
      if (!j) continue;
      try {
        await S(
          `/plugins/${q}/projects/${j.project_id}/tasks/${j.id}/time-logs/${I.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ spent_date: h, minutes_spent: g, note: u.note ?? "" })
          }
        ), s.updatedTimeLogs += 1;
      } catch (k) {
        if (k instanceof _) throw k;
      }
      continue;
    }
    const f = e.taskBySync.get(u.taskSyncId);
    if (!f) continue;
    const A = e.localTimeLogs.find((m) => {
      const j = (i.get(m.id) ? m.id : "") || "";
      return j && !a.has(j) && !l.has(j) && m.task_id === f.id && String(m.spent_date).slice(0, 10) === h && Number(m.minutes_spent) === g && (m.note ?? "") === (u.note ?? "");
    });
    if (A) {
      await c(f.project_id, A.id, u.syncId), l.add(A.id);
      continue;
    }
    let w = null;
    try {
      w = await S(
        `/plugins/${q}/projects/${f.project_id}/tasks/${f.id}/time-logs`,
        {
          method: "POST",
          body: JSON.stringify({ spent_date: h, minutes_spent: g, note: u.note ?? "" })
        }
      );
    } catch (m) {
      if (m instanceof _) throw m;
      continue;
    }
    w?.id && await c(f.project_id, w.id, u.syncId), s.createdTimeLogs += 1;
  }
  l.size && (t.timeLogs = (t.timeLogs ?? []).filter((u) => !l.has(u.syncId)));
}
function Ln(t, e) {
  const a = (t || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), s = (e || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return ((a.length >= 2 ? a.slice(0, 4) : "P") + s.slice(-4)).slice(0, 10) || "PACA";
}
async function Cn(t, e) {
  const a = [];
  for (const s of t.projects) {
    if (!s.deleted) continue;
    const i = e.projectBySync.get(s.syncId);
    if (!i) continue;
    const n = new Set(e.tasks.filter((c) => c.project_id === i.id).map((c) => c.id));
    for (const c of e.localTimeLogs)
      n.has(c.task_id) && await S(
        `/plugins/${q}/projects/${i.id}/tasks/${c.task_id}/time-logs/${c.id}`,
        { method: "DELETE" }
      ).catch((l) => {
        if (l instanceof _) throw l;
      });
    try {
      await S(`/projects/${i.id}`, { method: "DELETE" });
    } catch (c) {
      if (c instanceof _) throw c;
      continue;
    }
    e.projectBySync.delete(s.syncId), e.projects = e.projects.filter((c) => c.id !== i.id);
    const r = /* @__PURE__ */ new Set();
    for (const [c, l] of e.taskBySync)
      l.project_id === i.id && (r.add(l.id), e.taskBySync.delete(c));
    for (const [c, l] of e.logBySync)
      r.has(l.task_id) && e.logBySync.delete(c);
    a.push(s.name);
  }
  return a;
}
function se(t) {
  if (!t) return "";
  const e = [...t.projects].sort((n, r) => n.syncId.localeCompare(r.syncId)).map((n) => [n.syncId, n.name, n.description, n.updatedAt, !!n.deleted]), a = [...t.tasks].sort((n, r) => n.syncId.localeCompare(r.syncId)).map((n) => [
    n.syncId,
    n.projectSyncId,
    n.title,
    JSON.stringify(n.description ?? null),
    n.importance,
    JSON.stringify(n.tags ?? []),
    n.updatedAt,
    n.statusName ?? null,
    n.assignee ?? null,
    n.startDate ?? null,
    n.dueDate ?? null,
    !!n.deleted,
    JSON.stringify(n.fields ?? null),
    JSON.stringify(n.driveFiles ? n.driveFiles.map((r) => r.id) : null),
    n.typeName ?? null,
    n.parentSyncId ?? null,
    n.storyPoints ?? null,
    n.sprintSyncId ?? null
  ]), s = [...t.timeLogs ?? []].sort((n, r) => n.syncId.localeCompare(r.syncId)).map((n) => [n.syncId, n.taskSyncId, n.date, n.minutes, n.note, n.updatedAt, !!n.deleted]), i = [...t.sprints ?? []].sort((n, r) => n.syncId.localeCompare(r.syncId)).map((n) => [n.syncId, n.projectSyncId, n.name, n.goal, n.startDate, n.endDate, n.status, n.updatedAt, !!n.deleted]);
  return JSON.stringify([e, a, s, i]);
}
function xn(t) {
  if (!t || !t.trim()) return null;
  try {
    const e = JSON.parse(t);
    return re(e) ? e : null;
  } catch {
    return null;
  }
}
const ve = "paca-sync.known-projects";
function Bn() {
  try {
    const t = localStorage.getItem(ve);
    if (!t) return null;
    const e = JSON.parse(t);
    return Array.isArray(e) ? new Set(e.map(String)) : null;
  } catch {
    return null;
  }
}
function Mn(t) {
  try {
    localStorage.setItem(ve, JSON.stringify(t));
  } catch {
  }
}
function Rn(t, e, a) {
  const s = (/* @__PURE__ */ new Date()).toISOString(), i = [], n = /* @__PURE__ */ new Set();
  a && ![...a].some((o) => e.has(o)) && (a = null);
  const r = t.projects.map((o) => o.deleted ? (n.add(o.syncId), o) : a && a.has(o.syncId) && !e.has(o.syncId) ? (n.add(o.syncId), i.push(o.name), { ...o, deleted: !0, updatedAt: s }) : o);
  if (!n.size) return { bundle: t, deletedHere: i };
  const c = t.tasks.map(
    (o) => n.has(o.projectSyncId) && !o.deleted ? { ...o, deleted: !0, updatedAt: s } : o
  ), l = t.timeLogs?.map(
    (o) => n.has(o.projectSyncId) && !o.deleted ? { ...o, deleted: !0, updatedAt: s } : o
  );
  return { bundle: { ...t, projects: r, tasks: c, ...l ? { timeLogs: l } : {} }, deletedHere: i };
}
let X = null;
const pt = "paca-sync.quick";
function Jn() {
  try {
    const t = JSON.parse(localStorage.getItem(pt) || "null");
    return t && typeof t.stamp == "string" ? t : null;
  } catch {
    return null;
  }
}
function Pe() {
  try {
    return `${ge()}:${JSON.stringify(it())}`;
  } catch {
    return "";
  }
}
async function Fn(t, e) {
  const a = await ke();
  try {
    a ? localStorage.setItem(pt, JSON.stringify({ stamp: a, file: je(t), here: e, link: Pe() })) : localStorage.removeItem(pt);
  } catch {
  }
}
function Hn() {
  try {
    localStorage.removeItem(pt);
  } catch {
  }
}
function Un(t = {}) {
  return X || (X = (async () => {
    const e = () => Date.now();
    try {
      if (!it())
        return {
          outcome: "NOT_LINKED",
          message: "هنوز به گوگل درایو یا گیت‌هاب وصل نشده.",
          at: e()
        };
      if (!he())
        return {
          outcome: "NEEDS_PERMISSION",
          message: "برای همگام‌سازی، دسترسی گوگل را دوباره تأیید کنید.",
          at: e()
        };
      t.onPhase?.("در حال خواندن فایل همگام‌سازی…");
      const a = await rn(), s = xn(a);
      if (!t.force && s && !Wt()) {
        const d = Jn();
        if (d && d.link === Pe() && d.file === je(a)) {
          const y = await ke();
          if (y && y === d.stamp)
            return console.info("[paca-sync] nothing changed; full read skipped"), { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${d.here}`, at: e() };
        }
      }
      Hn();
      const i = await hn(s).catch(() => s?.owner);
      t.onPhase?.("در حال خواندن داده‌های پاکا…");
      const n = Date.now(), r = await bn(
        (d, y) => t.onPhase?.(`در حال خواندن داده‌های پاکا… (${d} از ${y} پروژه)`)
      );
      console.info(`[paca-sync] read Paca in ${Date.now() - n} ms`), await Nn(r, s);
      const c = An(r, s?.sync?.rev ?? 0), l = Bn(), { bundle: o, deletedHere: u } = Rn(
        ce(c, s) ?? c,
        new Set(r.projectBySync.keys()),
        l
      ), g = await Cn(o, r), h = new Set((s?.timeLogs ?? []).map((d) => d.syncId));
      ne((d) => t.onPhase?.(d));
      const I = Date.now(), f = await En(o, r, h).finally(() => ne(null));
      console.info(`[paca-sync] applied in ${Date.now() - I} ms`);
      const A = se(s), w = se(o), m = f.createdProjects + f.createdTasks + f.updatedProjects + f.updatedTasks + f.createdTimeLogs + f.updatedTimeLogs + f.sprints + u.length + g.length;
      let j = a;
      const k = (i?.name ?? "") !== (s?.owner?.name ?? "");
      if (A !== w || !s || k || Wt()) {
        t.onPhase?.("در حال نوشتن فایل همگام‌سازی…");
        const d = Math.max(s?.sync?.rev ?? 0, 0) + 1, y = {
          ...o,
          ...i ? { owner: i } : {},
          exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
          sync: {
            rev: d,
            updatedBy: ge() === "github" ? "paca-github" : "paca-web",
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        };
        j = JSON.stringify(y), await cn(j);
      }
      Mn(f.presentProjects);
      const B = o.tasks.filter(
        (d) => !d.deleted && !r.taskBySync.has(d.syncId)
      ), N = (d) => String(d).replace(/\d/g, (y) => "۰۱۲۳۴۵۶۷۸۹"[Number(y)]), b = [];
      f.createdProjects && b.push(`${N(f.createdProjects)} پروژهٔ جدید`), f.createdTasks && b.push(`${N(f.createdTasks)} کار جدید`), f.updatedProjects && b.push(`${N(f.updatedProjects)} پروژهٔ به‌روزشده`), f.updatedTasks && b.push(`${N(f.updatedTasks)} کار به‌روزشده`), f.createdTimeLogs && b.push(`${N(f.createdTimeLogs)} زمان ثبت‌شدهٔ جدید`), f.sprints && b.push(`${N(f.sprints)} اسپرینت جدید یا به‌روزشده`), f.updatedTimeLogs && b.push(`${N(f.updatedTimeLogs)} زمان به‌روزشده`), u.length && b.push(`حذف پروژهٔ ${u.map((d) => `«${d}»`).join("، ")} در فایل ثبت شد`), g.length && b.push(`پروژهٔ ${g.map((d) => `«${d}»`).join("، ")} که جای دیگر حذف شده بود این‌جا هم حذف شد`);
      const p = `در این دستگاه: ${N(r.projects.length + f.createdProjects)} پروژه و ${N(r.taskBySync.size)} کار (کارها در «بک‌لاگ محصول» هر پروژه).`;
      if (!f.failures.length && !B.length && m === 0 && r.timeLogRecords && await Fn(j, p), f.failures.length || B.length) {
        const d = f.failures.slice(0, 3).join("؛ "), y = f.failures.length > 3 ? ` و ${N(f.failures.length - 3)} مورد دیگر` : "";
        return {
          outcome: "PARTIAL",
          message: `همگام‌سازی ناقص ماند: ${N(Math.max(B.length, f.failures.length))} مورد از فایل به پاکا نیامد.` + (d ? ` ${d}${y}.` : "") + (b.length ? ` انجام‌شده: ${b.join("، ")}.` : "") + ` ${p}`,
          at: e(),
          created: f.createdProjects + f.createdTasks + f.createdTimeLogs,
          updated: f.updatedProjects + f.updatedTasks + f.updatedTimeLogs,
          failures: f.failures
        };
      }
      return m > 0 ? {
        outcome: "MERGED",
        message: `همگام‌سازی انجام شد؛ ${b.join("، ")}. ${p}`,
        at: e(),
        created: f.createdProjects + f.createdTasks + f.createdTimeLogs,
        updated: f.updatedProjects + f.updatedTasks + f.updatedTimeLogs
      } : s ? A !== w ? {
        outcome: "PUSHED",
        message: "تغییرات پاکا ذخیره شد.",
        at: e()
      } : { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${p}`, at: e() } : {
        outcome: "PUSHED",
        message: "فایل همگام‌سازی ساخته شد و داده‌های پاکا در آن ذخیره شد.",
        at: e()
      };
    } catch (a) {
      const s = a?.message ?? String(a);
      return s === "auth" ? {
        outcome: "NEEDS_PERMISSION",
        message: "دسترسی گوگل منقضی شده؛ دوباره وارد شوید.",
        at: e()
      } : s === "unlinked" ? {
        outcome: "NOT_LINKED",
        message: "اتصال همگام‌سازی قطع است.",
        at: e()
      } : {
        outcome: "FAILED",
        message: `خطا در همگام‌سازی: ${s}`,
        at: e()
      };
    }
  })(), X.finally(() => {
    X = null;
  }));
}
const zn = "/api/v1", Oe = "paca-agent-autojoin.done";
async function tt(t, e, a) {
  try {
    const s = await fetch(zn + e, {
      method: t,
      credentials: "same-origin",
      headers: { Accept: "application/json", ...a ? { "Content-Type": "application/json" } : {} },
      body: a ? JSON.stringify(a) : void 0
    });
    if (!s.ok) return null;
    const i = await s.json().catch(() => null);
    return i?.data ?? i;
  } catch {
    return null;
  }
}
function ct(t) {
  if (Array.isArray(t)) return t;
  const e = t;
  return (e?.items ?? e?.projects ?? e?.agents ?? []) || [];
}
function Yn() {
  try {
    return new Set(JSON.parse(localStorage.getItem(Oe) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
let It = !1, ae = null;
async function Rt(t = !1) {
  if (It) return 0;
  const e = await Zt();
  if (!t && e && e === ae) return 0;
  try {
    if (localStorage.getItem("paca-agent-autojoin") === "off") return 0;
  } catch {
  }
  It = !0;
  let a = 0;
  try {
    const s = ct(await tt("GET", "/agents/")).filter((r) => r.id);
    if (!s.length) return 0;
    const i = ct(await tt("GET", "/projects?page_size=100")).filter((r) => r.id), n = Yn();
    for (const r of i) {
      const c = String(r.id), l = s.filter((h) => !n.has(`${c}:${h.id}`));
      if (!l.length) continue;
      const o = ct(await tt("GET", `/projects/${c}/members?page_size=100`)), u = new Set(o.map((h) => String(h.agent_id ?? "")).filter(Boolean)), g = l.filter((h) => !u.has(String(h.id)));
      for (const h of l) u.has(String(h.id)) && n.add(`${c}:${h.id}`);
      if (g.length) {
        const h = ct(await tt("GET", `/projects/${c}/roles`)), I = h.find((f) => String(f.name).toLowerCase() === "editor") ?? h.find((f) => String(f.name).toLowerCase() === "admin") ?? h[0];
        if (!I) continue;
        for (const f of g)
          await tt("POST", `/projects/${c}/members`, {
            agent_id: f.id,
            role_ids: [I.id]
          }) && (a++, n.add(`${c}:${f.id}`));
      }
    }
    try {
      localStorage.setItem(Oe, JSON.stringify([...n]));
    } catch {
    }
    ae = await Zt();
  } finally {
    It = !1;
  }
  return a;
}
setTimeout(() => void Rt(), 8e3);
setInterval(() => void Rt(), 6e4);
window.addEventListener("paca-sync-merged", () => void Rt(!0));
let ie = 0;
async function mt(t = !1) {
  if (!(!it() || !nn() || !he()) && !location.pathname.includes("/plugin-pages/com.karnameh.drive-sync") && !(!t && Date.now() - ie < 2e4)) {
    ie = Date.now();
    try {
      const e = await Un();
      sn(e), (e.outcome === "MERGED" || e.outcome === "PARTIAL") && (ln(), window.dispatchEvent(new CustomEvent("paca-sync-merged", { detail: e })));
    } catch {
    }
  }
}
setTimeout(() => void mt(!0), 6e3);
setInterval(() => void mt(), 6e4);
document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" && mt();
});
window.addEventListener("online", () => void mt(!0));
