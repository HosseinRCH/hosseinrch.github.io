const Wt = "https://api.github.com", Zt = "paca.sync.github";
function x() {
  try {
    const e = localStorage.getItem(Zt), t = e ? JSON.parse(e) : null;
    return t && t.repo && t.token ? t : null;
  } catch {
    return null;
  }
}
async function lt(e, t, o = {}) {
  return await fetch(`${Wt}${t}`, {
    ...o,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      Authorization: `Bearer ${e}`,
      ...o.headers ?? {}
    }
  });
}
function ut(e, t) {
  throw e.status === 401 ? new Error("توکن گیت‌هاب نامعتبر یا منقضی است") : e.status === 403 ? new Error("توکن اجازهٔ دسترسی ندارد (Contents: Read and write لازم است)") : e.status === 404 ? new Error("مخزن پیدا نشد یا توکن به آن دسترسی ندارد") : new Error(`${t}: GitHub ${e.status}`);
}
const Lt = (e) => e.split("/").map(encodeURIComponent).join("/");
function Xt(e) {
  const t = new TextEncoder().encode(e);
  let o = "";
  for (let s = 0; s < t.length; s += 32768)
    o += String.fromCharCode(...t.subarray(s, s + 32768));
  return btoa(o);
}
function te(e) {
  const t = atob(e.replace(/\s/g, "")), o = new Uint8Array(t.length);
  for (let s = 0; s < t.length; s++) o[s] = t.charCodeAt(s);
  return new TextDecoder().decode(o);
}
let G = null;
async function xt() {
  const e = x();
  if (!e) throw new Error("unlinked");
  const t = await lt(
    e.token,
    `/repos/${e.repo}/contents/${Lt(e.path)}?ref=${encodeURIComponent(e.branch || "main")}`
  );
  if (t.status === 404)
    return G = null, "";
  t.ok || ut(t, "read");
  const o = await t.json();
  if (G = o.sha, o.content && o.encoding === "base64") return te(o.content);
  const s = await lt(e.token, `/repos/${e.repo}/git/blobs/${o.sha}`, {
    headers: { Accept: "application/vnd.github.raw+json" }
  });
  return s.ok || ut(s, "read"), await s.text();
}
async function ee(e) {
  const t = x();
  if (!t) throw new Error("unlinked");
  const o = (n) => lt(t.token, `/repos/${t.repo}/contents/${Lt(t.path)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `paca sync ${(/* @__PURE__ */ new Date()).toISOString()}`,
      content: Xt(e),
      branch: t.branch || "main",
      ...n ? { sha: n } : {}
    })
  });
  let s = await o(G);
  (s.status === 409 || s.status === 422) && (await xt(), s = await o(G)), s.ok || ut(s, "write"), G = (await s.json()).content?.sha ?? null;
}
function Bt() {
  return x() ? "github" : Ut() ? "drive" : null;
}
const L = "https://www.googleapis.com/drive/v3", ne = "https://www.googleapis.com/upload/drive/v3", jt = "Paca", rt = "paca-sync.json", It = "application/vnd.google-apps.folder", F = "paca.sync.token", Ct = "paca.sync.link", se = "paca.sync.auto", oe = "paca.sync.status";
function tt(e, t) {
  try {
    const o = e.getItem(t);
    return o ? JSON.parse(o) : null;
  } catch {
    return null;
  }
}
function et(e, t, o) {
  try {
    e.setItem(t, JSON.stringify(o));
  } catch {
  }
}
let P = tt(sessionStorage, F) ?? tt(localStorage, F);
function ft() {
  return P && P.value && P.exp - 6e4 > Date.now() ? P.value : null;
}
function Mt() {
  return x() ? !0 : !!(P && P.value && P.exp - 6e4 > Date.now()) || ot();
}
const ie = "paca.google.desktop", pt = "paca.google.refresh", re = "https://oauth2.googleapis.com/token";
function Rt() {
  return window.pacaNative;
}
function Jt() {
  const e = tt(localStorage, ie);
  return e && e.id && e.secret ? e : null;
}
function ae() {
  return !!(localStorage.getItem(pt) && Jt());
}
let Ft = localStorage.getItem("paca.google.nativeSilent") === "1";
function ot() {
  return ae() || !!Rt() && Ft;
}
function kt(e, t) {
  P = { value: e, exp: Date.now() + Math.max(60, Number(t) || 3600) * 1e3 }, et(sessionStorage, F, P), et(localStorage, F, P);
}
let K = null;
function St() {
  return K || (K = (async () => {
    try {
      const e = localStorage.getItem(pt), t = Jt();
      if (e && t) {
        const i = await (await fetch(re, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: t.id, client_secret: t.secret, refresh_token: e, grant_type: "refresh_token" })
        })).json().catch(() => ({}));
        return i.access_token ? (kt(i.access_token, i.expires_in || 3600), !0) : ((i.error === "invalid_grant" || i.error === "invalid_client" || i.error === "unauthorized_client") && localStorage.removeItem(pt), !1);
      }
      const o = Rt();
      if (o) {
        const s = await o("googleToken", "0").catch(() => "");
        if (s)
          return kt(s, 3300), !0;
        Ft = !1, localStorage.removeItem("paca.google.nativeSilent");
      }
      return !1;
    } catch {
      return !1;
    } finally {
      window.setTimeout(() => K = null, 0);
    }
  })(), K);
}
async function ce() {
  const e = ft();
  return e || (ot() && await St() ? ft() : null);
}
window.setInterval(() => {
  ot() && (!P || P.exp - 5 * 6e4 < Date.now()) && St();
}, 6e4);
ot() && !ft() && St();
async function de() {
  const e = await ce();
  if (e) return e;
  throw new Error("auth");
}
function Q() {
  return x() ? { folderId: "", fileId: "github" } : Ut();
}
function Ut() {
  const e = tt(localStorage, Ct);
  return e && e.fileId ? e : null;
}
function le(e) {
  et(localStorage, Ct, e);
}
function ue() {
  try {
    return localStorage.getItem(se) !== "false";
  } catch {
    return !0;
  }
}
function fe(e) {
  et(localStorage, oe, e);
}
async function D(e, t = {}) {
  const o = await de(), s = await fetch(e, {
    ...t,
    cache: "no-store",
    headers: { ...t.headers ?? {}, Authorization: `Bearer ${o}` }
  });
  if (s.status === 401) {
    P = null;
    try {
      sessionStorage.removeItem(F), localStorage.removeItem(F);
    } catch {
    }
    throw new Error("auth");
  }
  if (!s.ok) throw new Error(`drive ${s.status}`);
  return s;
}
const pe = (e, t) => `${L}/files?${new URLSearchParams({
  q: e,
  fields: t,
  spaces: "drive",
  pageSize: "10"
}).toString()}`;
async function at(e, t) {
  return (await (await D(pe(e, t))).json()).files ?? [];
}
async function ye() {
  const t = (await (await D(`${L}/about?fields=user(emailAddress)`)).json()).user?.emailAddress;
  let s = (await at(
    `name = '${jt}' and mimeType = '${It}' and 'root' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  s || (s = (await (await D(`${L}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: jt, mimeType: It })
  })).json()).id);
  let n = (await at(
    `name = '${rt}' and '${s}' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  if (!n) {
    const c = await at(
      `name = '${rt}' and 'root' in parents and trashed = false`,
      "files(id)"
    );
    c[0] && (await D(
      `${L}/files/${c[0].id}?addParents=${s}&removeParents=root&fields=id`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      }
    ), n = c[0].id);
  }
  n || (n = (await (await D(`${L}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: rt,
      parents: [s],
      mimeType: "application/json"
    })
  })).json()).id);
  const d = { folderId: s, fileId: n, email: t };
  return le(d), d;
}
async function ge() {
  if (x()) return xt();
  const e = Q();
  if (!e) throw new Error("unlinked");
  try {
    return await (await D(`${L}/files/${e.fileId}?alt=media`)).text();
  } catch (t) {
    if (String(t?.message).includes("404")) {
      const o = await ye();
      return await (await D(`${L}/files/${o.fileId}?alt=media`)).text();
    }
    throw t;
  }
}
async function me(e) {
  if (x()) return ee(e);
  const t = Q();
  if (!t) throw new Error("unlinked");
  await D(
    `${ne}/files/${t.fileId}?uploadType=media&fields=id`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: e
    }
  );
}
let W = null;
function he() {
  if (W) return W;
  const e = [document.getElementById("root"), document.getElementById("app"), document.body.firstElementChild];
  for (const t of e) {
    if (!t) continue;
    const o = Object.keys(t).find((n) => n.startsWith("__reactContainer$"));
    if (!o) continue;
    let s = [t[o]], i = 0;
    for (; s.length && i < 2e4; ) {
      const n = s.pop();
      if (i += 1, !n) continue;
      const d = n.memoizedProps?.client;
      if (d && typeof d.invalidateQueries == "function")
        return W = d, W;
      n.sibling && s.push(n.sibling), n.child && s.push(n.child), s.length > 5e3 && (s = s.slice(-5e3));
    }
  }
  return null;
}
function we() {
  try {
    const e = he();
    e && e.invalidateQueries();
  } catch {
  }
  try {
    document.dispatchEvent(new Event("visibilitychange")), window.dispatchEvent(new Event("focus"));
  } catch {
  }
}
async function $t() {
  const e = globalThis;
  if (!e.__pacaDb || !e.__pacaPg?.run || e.__pacaPgClosed) return null;
  try {
    const t = await e.__pacaPg.run(
      () => e.__pacaDb.query("SELECT pg_snapshot_xmax(pg_current_snapshot())::text AS x")
    );
    return String(t?.rows?.[0]?.x ?? "") || null;
  } catch {
    return null;
  }
}
function Ht(e) {
  let t = 2166136261, o = 0;
  for (let s = 0; s < e.length; s += 1) {
    const i = e.charCodeAt(s);
    t = Math.imul(t ^ i, 16777619), o = Math.imul(o, 31) + i | 0;
  }
  return `${e.length}:${(t >>> 0).toString(36)}:${(o >>> 0).toString(36)}`;
}
const Se = [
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
async function Kt() {
  const e = globalThis;
  if (!e.__pacaDb || !e.__pacaPg?.run || e.__pacaPgClosed) return null;
  try {
    return await e.__pacaPg.run(async () => {
      const t = [];
      for (const o of Se) {
        if (!(await e.__pacaDb.query("SELECT to_regclass($1) IS NOT NULL AS ok", [o])).rows?.[0]?.ok) {
          t.push(`${o}:-`);
          continue;
        }
        const i = await e.__pacaDb.query(
          `SELECT count(*)::text AS n, COALESCE(sum(hashtext(x::text)::bigint), 0)::text AS h FROM ${o} x`
        );
        t.push(`${o}:${i.rows?.[0]?.n}:${i.rows?.[0]?.h}`);
      }
      return t.join("|");
    });
  } catch {
    return null;
  }
}
const Yt = "pacaDriveFiles";
function _e(e) {
  const t = e?.[Yt];
  if (Array.isArray(t))
    return t.filter(
      (o) => !!o && typeof o == "object" && typeof o.id == "string"
    );
}
function X(e) {
  return Array.isArray(e.driveFiles) ? { [Yt]: e.driveFiles } : {};
}
const je = ["word_count", "price_per_word", "amount"];
function Ie(e) {
  const t = {};
  for (const o of je) {
    const s = e?.[o], i = typeof s == "number" ? s : typeof s == "string" && s.trim() !== "" ? Number(s) : NaN;
    Number.isFinite(i) && (t[o] = i);
  }
  return Object.keys(t).length ? t : void 0;
}
function At(e) {
  return JSON.stringify([e.name ?? "", e.goal ?? null, U(e.startDate), U(e.endDate), e.status ?? "planned"]);
}
function ke(e) {
  if (!e || typeof e != "object") return !1;
  const t = e;
  return t.format === "paca-sync" && Array.isArray(t.projects) && Array.isArray(t.tasks);
}
const bt = (e) => {
  const t = Date.parse(e ?? "");
  return Number.isNaN(t) ? 0 : t;
}, yt = (e, t) => bt(e.updatedAt) >= bt(t.updatedAt) ? { ...t, ...e } : { ...e, ...t };
function $e(e, t) {
  if (!e) return t;
  if (!t) return e;
  const o = /* @__PURE__ */ new Map();
  for (const i of t.projects) o.set(i.syncId, i);
  for (const i of e.projects) {
    const n = o.get(i.syncId);
    o.set(i.syncId, n ? yt(i, n) : i);
  }
  const s = /* @__PURE__ */ new Map();
  for (const i of t.tasks) s.set(i.syncId, i);
  for (const i of e.tasks) {
    const n = s.get(i.syncId);
    s.set(i.syncId, n ? yt(i, n) : i);
  }
  return {
    // Keep top-level keys Paca does not use (e.g. timeEntries from the offline apps).
    ...t,
    ...e,
    ...Ae(e, t),
    format: "paca-sync",
    version: 1,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    sync: {
      rev: Math.max(e.sync?.rev ?? 0, t.sync?.rev ?? 0),
      updatedBy: e.sync?.updatedBy ?? "paca",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    projects: Array.from(o.values()),
    tasks: Array.from(s.values())
  };
}
function Ae(e, t) {
  const o = {}, s = [
    ["timeEntries", "id"],
    ["timeLogs", "syncId"],
    ["sprints", "syncId"]
  ];
  for (const [i, n] of s) {
    const d = e[i], c = t[i];
    if (!Array.isArray(d) && !Array.isArray(c)) continue;
    const r = /* @__PURE__ */ new Map();
    for (const a of c ?? []) r.set(String(a[n]), a);
    for (const a of d ?? []) {
      const p = r.get(String(a[n]));
      r.set(String(a[n]), p ? yt(a, p) : a);
    }
    o[i] = Array.from(r.values());
  }
  return o;
}
function q(e) {
  return JSON.stringify([e.name ?? "", e.description ?? ""]);
}
function Tt(e) {
  return JSON.stringify([
    e.title ?? "",
    e.description ?? null,
    e.importance ?? 0,
    e.tags ?? [],
    e.statusName ?? null,
    U(e.startDate),
    U(e.dueDate),
    e.fields ?? null,
    e.driveFiles ? e.driveFiles.map((t) => t.id) : null,
    ...e.typeName !== void 0 ? [e.typeName] : [],
    ...e.parentSyncId !== void 0 ? [e.parentSyncId] : [],
    ...e.storyPoints !== void 0 ? [e.storyPoints] : [],
    ...e.sprintSyncId !== void 0 ? ["s:" + (e.sprintSyncId ?? "")] : []
  ]);
}
function U(e) {
  if (!e) return null;
  const t = Date.parse(e);
  return Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 10);
}
function Nt(e) {
  return JSON.stringify([
    e.taskSyncId ?? "",
    (e.date ?? "").slice(0, 10),
    zt(e),
    e.note ?? ""
  ]);
}
function zt(e) {
  const t = Number(e.minutes);
  if (Number.isFinite(t) && t > 0) return Math.round(t);
  const o = Number(e.seconds);
  return Number.isFinite(o) && o > 0 ? Math.max(1, Math.round(o / 60)) : 0;
}
const be = "/api/v1", N = "pacaSyncId", M = "pacaSyncSeen", R = "pacaSyncUpdatedAt", gt = "pacaSyncTimeLogs", mt = "pacaSyncSprints", nt = "com.paca.time-logging";
class _ extends Error {
}
async function qt(e) {
  try {
    const t = await w(`/projects/${e}/task-types`);
    return Array.isArray(t) ? t : t.items ?? [];
  } catch (t) {
    if (t instanceof _) throw t;
    return [];
  }
}
async function Te(e) {
  const t = [];
  let o = null;
  try {
    for (let s = 0; s < 20; s += 1) {
      const i = new URLSearchParams({ page_size: "100" });
      o && i.set("cursor", o);
      const n = await w(`/projects/${e}/sprints?${i.toString()}`);
      if (Array.isArray(n)) return n;
      if (t.push(...n.items ?? []), o = n.next_cursor ?? null, !o) break;
    }
  } catch (s) {
    if (s instanceof _) throw s;
  }
  return t;
}
async function w(e, t) {
  const o = await fetch(`${be}${e}`, {
    ...t,
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...t?.body ? { "Content-Type": "application/json" } : {},
      ...t?.headers ?? {}
    }
  });
  if (o.status === 401) throw new _("unauthorized");
  if (!o.ok) {
    let i = "";
    try {
      const n = await o.json();
      i = n?.error ? `: ${n.error}` : "";
    } catch {
    }
    throw new Error(`HTTP ${o.status}${i}`);
  }
  if (o.status === 204) return;
  const s = await o.json();
  return s?.data ?? s;
}
async function Ne() {
  const e = [];
  let t = 1;
  for (; ; ) {
    const o = await w(
      `/projects?page=${t}&page_size=100`
    ), s = o.items ?? [];
    e.push(...s);
    const i = typeof o.total == "number" ? o.total : e.length;
    if (s.length === 0 || e.length >= i || t > 50) break;
    t += 1;
  }
  return e;
}
let ct = !0;
async function ve(e) {
  try {
    return await vt(e, ct);
  } catch (t) {
    if (!ct || t instanceof _) throw t;
    return ct = !1, vt(e, !1);
  }
}
async function vt(e, t) {
  const o = [];
  let s = null;
  for (; ; ) {
    const i = new URLSearchParams({ page_size: "200" });
    t && i.set("include", "assignees"), s && i.set("cursor", s);
    const n = await w(
      `/projects/${e}/tasks?${i.toString()}`
    );
    if (o.push(...n.items ?? []), s = n.next_cursor ?? null, !s) break;
  }
  return o;
}
async function Pe(e) {
  try {
    const t = await w(
      `/projects/${e}/task-statuses`
    );
    return Array.isArray(t) ? t : t.items ?? [];
  } catch (t) {
    if (t instanceof _) throw t;
    return [];
  }
}
async function Ee(e) {
  try {
    const t = await w(
      `/projects/${e}/members?page_size=100`
    );
    return Array.isArray(t) ? t : t.items ?? [];
  } catch (t) {
    if (t instanceof _) throw t;
    return [];
  }
}
const Pt = (e) => e && (e.full_name || e.agent_name || e.username) || "";
async function Oe(e, t) {
  const o = await De(e);
  if (o) return o;
  const s = [];
  for (const i of t)
    try {
      const n = await w(
        `/plugins/${nt}/projects/${e}/tasks/${i}/time-logs`
      );
      s.push(...Array.isArray(n) ? n : n?.logs ?? []);
    } catch (n) {
      if (n instanceof _) throw n;
      return null;
    }
  return s;
}
async function De(e) {
  const t = [];
  for (let o = 1; o <= 200; o += 1) {
    let s;
    try {
      s = await w(
        `/plugins/${nt}/projects/${e}/time-logs?page_size=100&page=${o}`
      );
    } catch (d) {
      if (d instanceof _) throw d;
      return null;
    }
    const i = Array.isArray(s) ? s : s?.logs ?? [];
    t.push(...i);
    const n = Array.isArray(s) ? t.length : s?.total ?? t.length;
    if (i.length === 0 || t.length >= n || Array.isArray(s)) break;
  }
  return t;
}
function J() {
  return typeof crypto < "u" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (e) => {
    const t = Math.random() * 16 | 0;
    return (e === "x" ? t : t & 3 | 8).toString(16);
  });
}
async function Le(e) {
  const t = await Ne(), o = [], s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map();
  let c = [], r = !1;
  for (let u = 0; u < t.length; u += 1) {
    const f = t[u].id, y = await ve(f);
    if (o.push(...y), s.set(f, await Pe(f)), i.set(f, await qt(f)), n.set(f, await Te(f)), c) {
      const $ = y.length ? await Oe(f, y.map((T) => T.id)) : [];
      $ === null ? c = null : y.length && (r = !0, c.push(...$), $.length && d.set(f, await Ee(f)));
    }
  }
  const a = [], p = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), m = (/* @__PURE__ */ new Date()).toISOString();
  for (const u of t) {
    const f = { ...u.settings ?? {} }, y = q({
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: u.created_at
    });
    let $ = !1, T = typeof f[N] == "string" ? f[N] : "";
    T || (T = J(), f[N] = T, $ = !0);
    const A = typeof f[M] == "string" ? f[M] : null;
    let E;
    A === null ? (f[M] = y, f[R] = u.created_at, E = u.created_at, $ = !0) : A !== y ? (f[M] = y, f[R] = m, E = m, $ = !0) : E = typeof f[R] == "string" ? f[R] : u.created_at, $ && (await w(`/projects/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: f })
    }), u.settings = f), l.set(u.id, T), p.set(T, u), a.push({
      syncId: T,
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: E
    });
  }
  const g = [], h = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map();
  for (const u of t) {
    const f = u.settings?.[mt] ?? {};
    for (const y of n.get(u.id) ?? []) {
      const $ = typeof f[y.id] == "string" ? f[y.id] : y.id;
      b.set(y.id, $), h.set($, y), g.push({
        syncId: $,
        projectSyncId: l.get(u.id) ?? "",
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
  const I = [], j = /* @__PURE__ */ new Map();
  for (const u of o) {
    const f = { ...u.custom_fields ?? {} };
    let y = typeof f[N] == "string" ? f[N] : "";
    if (!y) {
      y = J();
      const C = await w(
        `/projects/${u.project_id}/tasks/${u.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            custom_fields: { ...f, [N]: y }
          })
        }
      );
      C?.updated_at && (u.updated_at = C.updated_at);
    }
    j.set(y, u);
    const $ = (s.get(u.project_id) ?? []).find(
      (C) => C.id === u.status_id
    ), T = (u.assignees ?? []).map(Pt).filter(Boolean), A = {
      syncId: y,
      projectSyncId: l.get(u.project_id) ?? "",
      title: u.title,
      description: u.description ?? null,
      importance: u.importance ?? 0,
      tags: u.tags ?? [],
      createdAt: u.created_at,
      updatedAt: u.updated_at ?? u.created_at,
      startDate: u.start_date ?? null,
      dueDate: u.due_date ?? null
    }, E = Ie(u.custom_fields);
    E && (A.fields = E);
    const H = _e(u.custom_fields);
    H && (A.driveFiles = H), $ && (A.statusName = $.name, A.statusCategory = $.category), u.assignees && (A.assignee = T[0] ?? null, A.assignees = T);
    const V = (i.get(u.project_id) ?? []).find((C) => C.id === u.task_type_id);
    A.typeName = V ? V.name : null, A.storyPoints = typeof u.story_points == "number" ? u.story_points : null, A.sprintSyncId = u.sprint_id ? b.get(u.sprint_id) ?? null : null, I.push(A);
  }
  {
    const u = /* @__PURE__ */ new Map();
    for (const [f, y] of j) u.set(y.id, f);
    o.forEach((f, y) => {
      const $ = I[y];
      $.parentSyncId = f.parent_task_id ? u.get(f.parent_task_id) ?? null : null;
    });
  }
  const k = new Map(o.map((u) => [u.id, u])), B = new Map(t.map((u) => [u.id, u])), S = /* @__PURE__ */ new Map();
  let v = null;
  if (c && r) {
    v = [];
    for (const f of c) {
      const y = k.get(f.task_id);
      if (!y) continue;
      const T = B.get(y.project_id)?.settings?.[gt] ?? {}, A = typeof T[f.id] == "string" ? T[f.id] : f.id;
      S.set(A, f);
      const E = Number(f.minutes_spent) || 0, H = (d.get(y.project_id) ?? []).find(
        (V) => V.id === f.member_id
      );
      v.push({
        syncId: A,
        taskSyncId: String(y.custom_fields?.[N] ?? ""),
        projectSyncId: l.get(y.project_id) ?? "",
        date: String(f.spent_date ?? "").slice(0, 10),
        minutes: E,
        seconds: E * 60,
        note: f.note ?? "",
        ...H ? { member: Pt(H) } : {},
        createdAt: f.created_at,
        updatedAt: f.updated_at || f.created_at
      });
    }
    const u = /* @__PURE__ */ new Map();
    for (const [f, y] of j) u.set(y.id, f);
    for (const f of v)
      if (!f.taskSyncId) {
        const y = S.get(f.syncId);
        f.taskSyncId = (y && u.get(y.task_id)) ?? "";
      }
  }
  return {
    projects: t,
    tasks: o,
    projectRecords: a,
    taskRecords: I,
    projectBySync: p,
    taskBySync: j,
    statusesByProject: s,
    typesByProject: i,
    sprintRecords: g,
    sprintBySync: h,
    timeLogRecords: v,
    logBySync: S,
    localTimeLogs: c ?? []
  };
}
function xe(e, t) {
  return {
    format: "paca-sync",
    version: 1,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    sync: {
      rev: t,
      updatedBy: "paca-web",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    },
    projects: e.projectRecords,
    tasks: e.taskRecords,
    ...e.timeLogRecords ? { timeLogs: e.timeLogRecords } : {},
    sprints: e.sprintRecords
  };
}
const O = (e) => {
  const t = e?.message ?? String(e);
  return /Failed to fetch|NetworkError|Load failed/i.test(t) ? "ارتباط با سرور محلی پاکا برقرار نشد" : t;
};
async function Be(e, t, o) {
  const s = {
    title: t.title || "(بدون عنوان)",
    custom_fields: { ...X(t), [N]: t.syncId }
  };
  try {
    return await w(`/projects/${e}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        ...s,
        custom_fields: { ...t.fields ?? {}, ...X(t), [N]: t.syncId },
        description: wt(t) ?? void 0,
        importance: t.importance ?? 0,
        tags: t.tags ?? [],
        ...ht(t, null, o)
      })
    });
  } catch (i) {
    if (i instanceof _) throw i;
    const n = await w(`/projects/${e}/tasks`, {
      method: "POST",
      body: JSON.stringify(s)
    }).catch((c) => {
      throw c instanceof _ ? c : new Error(`${O(i)} / ${O(c)}`);
    }), d = [
      { description: wt(t) ?? void 0 },
      { importance: t.importance ?? 0 },
      { tags: t.tags ?? [] },
      ...t.fields ? [{ custom_fields: { ...t.fields, ...X(t), [N]: t.syncId } }] : [],
      ...Object.entries(ht(t, null, o)).map(([c, r]) => ({ [c]: r }))
    ];
    for (const c of d)
      try {
        await w(`/projects/${e}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(c)
        });
      } catch (r) {
        if (r instanceof _) throw r;
      }
    return n;
  }
}
async function Ce(e, t) {
  if (!t) return 0;
  const o = new Set(t.projects.map((n) => n.syncId)), s = (n) => (n || "").replace(/\s+/g, " ").trim();
  let i = 0;
  for (const n of t.projects) {
    if (n.deleted || e.projectBySync.has(n.syncId)) continue;
    const d = e.projectRecords.filter(
      (l) => !o.has(l.syncId) && s(l.name) === s(n.name)
    );
    if (d.length !== 1) continue;
    const c = d[0], r = e.projectBySync.get(c.syncId);
    if (!r) continue;
    const a = { ...r.settings ?? {}, [N]: n.syncId };
    await w(`/projects/${r.id}`, { method: "PATCH", body: JSON.stringify({ settings: a }) }), r.settings = a;
    const p = c.syncId;
    e.projectBySync.delete(p), e.projectBySync.set(n.syncId, r), c.syncId = n.syncId;
    for (const l of e.taskRecords) l.projectSyncId === p && (l.projectSyncId = n.syncId);
    for (const l of e.timeLogRecords ?? []) l.projectSyncId === p && (l.projectSyncId = n.syncId);
    i += 1;
  }
  return i;
}
async function Me(e, t, o = /* @__PURE__ */ new Set()) {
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
  for (const r of t.projectRecords)
    i.set(r.syncId, r);
  const n = /* @__PURE__ */ new Map();
  for (const r of t.taskRecords)
    n.set(r.syncId, r);
  const d = /* @__PURE__ */ new Map();
  for (const r of e.projects) {
    const a = t.projectBySync.get(r.syncId);
    if (r.deleted) continue;
    if (!a) {
      let m;
      try {
        m = await w("/projects", {
          method: "POST",
          body: JSON.stringify({
            name: r.name,
            description: r.description ?? "",
            task_id_prefix: He(r.name, r.syncId),
            settings: {
              [N]: r.syncId,
              [M]: q(r),
              [R]: r.updatedAt
            }
          })
        });
      } catch (g) {
        if (g instanceof _) throw g;
        s.failures.push(`پروژهٔ «${r.name}» ساخته نشد: ${O(g)}`);
        continue;
      }
      d.set(r.syncId, m.id), t.projectBySync.has(r.syncId) || t.projectBySync.set(r.syncId, m), s.presentProjects.push(r.syncId), s.createdProjects += 1;
      continue;
    }
    d.set(r.syncId, a.id), s.presentProjects.push(r.syncId);
    const p = i.get(r.syncId);
    if (!p || q(p) === q(r) || Date.parse(r.updatedAt) <= Date.parse(p.updatedAt)) continue;
    const l = { ...a.settings ?? {} };
    l[N] = r.syncId, l[M] = q(r), l[R] = r.updatedAt;
    try {
      await w(`/projects/${a.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: r.name,
          description: r.description ?? "",
          settings: l
        })
      }), s.updatedProjects += 1;
    } catch (m) {
      if (m instanceof _) throw m;
      s.failures.push(`پروژهٔ «${r.name}» به‌روز نشد: ${O(m)}`);
    }
  }
  const c = [];
  for (const r of e.tasks) {
    const a = t.taskBySync.get(r.syncId);
    if (!a && r.deleted) continue;
    if (!a) {
      const g = d.get(r.projectSyncId);
      if (!g) {
        const h = e.projects.find((b) => b.syncId === r.projectSyncId);
        s.failures.push(
          h ? `کار «${r.title}» منتقل نشد: پروژهٔ «${h.name}» در این دستگاه ساخته نشد` : `کار «${r.title}» منتقل نشد: پروژهٔ آن در فایل همگام‌سازی نیست`
        );
        continue;
      }
      try {
        const h = await Be(
          g,
          r,
          t.statusesByProject.get(g) ?? []
        );
        h?.id && (t.taskBySync.set(r.syncId, { ...h, project_id: g }), c.push(r)), s.createdTasks += 1;
      } catch (h) {
        if (h instanceof _) throw h;
        s.failures.push(`کار «${r.title}» ساخته نشد: ${O(h)}`);
      }
      continue;
    }
    const p = n.get(r.syncId);
    if (!p || Tt(p) === Tt(r) || Date.parse(r.updatedAt) <= Date.parse(p.updatedAt)) continue;
    c.push(r);
    const l = { ...a.custom_fields ?? {} }, m = (g) => w(`/projects/${a.project_id}/tasks/${a.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: r.title,
        description: wt(r) ?? void 0,
        importance: r.importance ?? 0,
        tags: r.tags ?? [],
        custom_fields: { ...l, ...g ? r.fields ?? {} : {}, ...X(r), [N]: r.syncId },
        ...ht(r, a, t.statusesByProject.get(a.project_id) ?? [])
      })
    });
    try {
      try {
        await m(!0);
      } catch (g) {
        if (g instanceof _ || !r.fields) throw g;
        await m(!1);
      }
      s.updatedTasks += 1;
    } catch (g) {
      if (g instanceof _) throw g;
      s.failures.push(`کار «${r.title}» به‌روز نشد: ${O(g)}`);
    }
  }
  if (await Re(e, t, s), await Je(c, t, s), t.timeLogRecords && Array.isArray(e.timeLogs))
    try {
      await Ue(e, t, o, s);
    } catch (r) {
      if (r instanceof _) throw r;
      s.failures.push(`زمان‌های ثبت‌شده منتقل نشدند: ${O(r)}`);
    }
  return s;
}
async function Re(e, t, o) {
  if (!Array.isArray(e.sprints)) return;
  const s = new Map(t.sprintRecords.map((n) => [n.syncId, n])), i = (n) => n && !Number.isNaN(Date.parse(n)) ? new Date(n).toISOString() : null;
  for (const n of e.sprints) {
    if (n.deleted) continue;
    const d = t.projectBySync.get(n.projectSyncId);
    if (!d) continue;
    const c = t.sprintBySync.get(n.syncId), r = {
      name: n.name || "اسپرینت",
      goal: n.goal ?? null,
      start_date: i(n.startDate),
      end_date: i(n.endDate)
    };
    try {
      if (!c) {
        let p = null;
        for (const m of [n.status, "planned"])
          try {
            p = await w(`/projects/${d.id}/sprints`, {
              method: "POST",
              body: JSON.stringify({ ...r, status: m })
            });
            break;
          } catch (g) {
            if (g instanceof _ || m === "planned") throw g;
          }
        if (!p?.id) continue;
        t.sprintBySync.set(n.syncId, p);
        const l = { ...d.settings ?? {} };
        l[mt] = { ...l[mt] ?? {}, [p.id]: n.syncId }, await w(`/projects/${d.id}`, { method: "PATCH", body: JSON.stringify({ settings: l }) }), d.settings = l, o.sprints += 1;
        continue;
      }
      const a = s.get(n.syncId);
      if (!a || At(a) === At(n) || Date.parse(n.updatedAt) <= Date.parse(a.updatedAt)) continue;
      try {
        await w(`/projects/${d.id}/sprints/${c.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...r, status: n.status })
        });
      } catch (p) {
        if (p instanceof _ || n.status !== "completed") throw p;
        await w(`/projects/${d.id}/sprints/${c.id}`, { method: "PATCH", body: JSON.stringify(r) }), await w(`/projects/${d.id}/sprints/${c.id}/complete`, { method: "POST", body: "{}" });
      }
      o.sprints += 1;
    } catch (a) {
      if (a instanceof _) throw a;
      o.failures.push(`اسپرینت «${n.name}» منتقل نشد: ${O(a)}`);
    }
  }
}
async function Je(e, t, o) {
  const s = [...e].sort((i, n) => +(n.typeName === "Epic") - +(i.typeName === "Epic"));
  for (const i of s) {
    if (i.typeName === void 0 && i.parentSyncId === void 0 && i.storyPoints === void 0) continue;
    const n = t.taskBySync.get(i.syncId);
    if (!n) continue;
    const d = {};
    if (i.typeName !== void 0) {
      t.typesByProject.has(n.project_id) || t.typesByProject.set(n.project_id, await qt(n.project_id));
      let c = t.typesByProject.get(n.project_id) ?? [], r = i.typeName ? c.find((p) => p.name === i.typeName) : void 0;
      if (i.typeName && !r)
        try {
          const p = await w(`/projects/${n.project_id}/task-types`, {
            method: "POST",
            body: JSON.stringify({ name: i.typeName })
          });
          p?.id && (r = p, c = [...c, p], t.typesByProject.set(n.project_id, c));
        } catch (p) {
          if (p instanceof _) throw p;
        }
      const a = r ? r.id : null;
      (r || i.typeName === null) && (n.task_type_id ?? null) !== a && (d.task_type_id = a);
    }
    if (i.parentSyncId !== void 0) {
      const c = i.parentSyncId ? t.taskBySync.get(i.parentSyncId) : void 0, r = c && c.project_id === n.project_id ? c.id : null;
      i.parentSyncId && !c || (n.parent_task_id ?? null) !== r && (d.parent_task_id = r);
    }
    if (i.sprintSyncId !== void 0) {
      const c = i.sprintSyncId ? t.sprintBySync.get(i.sprintSyncId) : void 0, r = c && c.project_id === n.project_id ? c.id : null;
      i.sprintSyncId && !r || (n.sprint_id ?? null) !== r && (d.sprint_id = r);
    }
    if (i.storyPoints !== void 0 && (n.story_points ?? null) !== i.storyPoints && (d.story_points = i.storyPoints), !!Object.keys(d).length)
      try {
        const c = await w(`/projects/${n.project_id}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(d)
        });
        t.taskBySync.set(i.syncId, { ...n, ...d, ...c?.id ? c : {}, project_id: n.project_id });
      } catch (c) {
        if (c instanceof _) throw c;
        o.failures.push(`نوع یا والد کار «${i.title}» تنظیم نشد: ${O(c)}`);
      }
  }
}
function ht(e, t, o) {
  const s = {};
  if (e.statusName !== void 0 || e.statusCategory !== void 0) {
    const i = o.find((n) => n.name === e.statusName) ?? o.find((n) => n.category === e.statusCategory);
    i && i.id !== t?.status_id && (s.status_id = i.id);
  }
  for (const [i, n] of [
    ["startDate", "start_date"],
    ["dueDate", "due_date"]
  ]) {
    const d = e[i];
    d !== void 0 && U(d) !== U(t?.[n] ?? null) && (d === null ? s[n] = null : Number.isNaN(Date.parse(d)) || (s[n] = new Date(d).toISOString()));
  }
  return s;
}
function wt(e) {
  const t = e.description;
  if (Array.isArray(t)) return t;
  const o = typeof t == "string" ? t : e.descriptionMarkdown ?? null;
  return typeof o != "string" ? t ?? null : Fe(o);
}
function Fe(e) {
  const t = { textColor: "default", backgroundColor: "default", textAlignment: "right" }, o = (i) => i.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(
    (n) => n.startsWith("**") && n.endsWith("**") ? { type: "text", text: n.slice(2, -2), styles: { bold: !0 } } : { type: "text", text: n, styles: {} }
  ), s = [];
  for (const i of e.split(/\r?\n/)) {
    const n = i.trimEnd();
    if (!n.trim()) continue;
    const d = n.match(/^(#{1,3})\s+(.*)$/), c = n.match(/^\s*[-*•]\s+(.*)$/), r = n.match(/^\s*[0-9۰-۹]+[.)]\s+(.*)$/);
    d ? s.push({ id: J(), type: "heading", props: { ...t, level: d[1].length }, content: o(d[2]), children: [] }) : c ? s.push({ id: J(), type: "bulletListItem", props: t, content: o(c[1]), children: [] }) : r ? s.push({ id: J(), type: "numberedListItem", props: t, content: o(r[1]), children: [] }) : s.push({ id: J(), type: "paragraph", props: t, content: o(n), children: [] });
  }
  return s;
}
async function Ue(e, t, o, s) {
  const i = /* @__PURE__ */ new Map();
  for (const a of t.timeLogRecords ?? []) i.set(a.syncId, a);
  const n = /* @__PURE__ */ new Map(), d = (a) => {
    let p = n.get(a.id);
    return p || (p = { ...a.settings ?? {} }, n.set(a.id, p)), p;
  }, c = async (a, p, l) => {
    const m = t.projects.find((b) => b.id === a);
    if (!m) return;
    const g = d(m), h = { ...g[gt] ?? {} };
    h[p] = l, g[gt] = h, await w(`/projects/${a}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: g })
    }), m.settings = g;
  }, r = /* @__PURE__ */ new Set();
  for (const a of e.timeLogs ?? []) {
    if (a.deleted) continue;
    const p = zt(a), l = String(a.date ?? "").slice(0, 10);
    if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(l)) continue;
    const m = t.logBySync.get(a.syncId);
    if (m) {
      const I = i.get(a.syncId);
      if (!I || Nt(I) === Nt(a) || Date.parse(a.updatedAt) <= Date.parse(I.updatedAt)) continue;
      const j = t.tasks.find((k) => k.id === m.task_id);
      if (!j) continue;
      try {
        await w(
          `/plugins/${nt}/projects/${j.project_id}/tasks/${j.id}/time-logs/${m.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ spent_date: l, minutes_spent: p, note: a.note ?? "" })
          }
        ), s.updatedTimeLogs += 1;
      } catch (k) {
        if (k instanceof _) throw k;
      }
      continue;
    }
    const g = t.taskBySync.get(a.taskSyncId);
    if (!g) continue;
    const h = t.localTimeLogs.find((I) => {
      const j = (i.get(I.id) ? I.id : "") || "";
      return j && !o.has(j) && !r.has(j) && I.task_id === g.id && String(I.spent_date).slice(0, 10) === l && Number(I.minutes_spent) === p && (I.note ?? "") === (a.note ?? "");
    });
    if (h) {
      await c(g.project_id, h.id, a.syncId), r.add(h.id);
      continue;
    }
    let b = null;
    try {
      b = await w(
        `/plugins/${nt}/projects/${g.project_id}/tasks/${g.id}/time-logs`,
        {
          method: "POST",
          body: JSON.stringify({ spent_date: l, minutes_spent: p, note: a.note ?? "" })
        }
      );
    } catch (I) {
      if (I instanceof _) throw I;
      continue;
    }
    b?.id && await c(g.project_id, b.id, a.syncId), s.createdTimeLogs += 1;
  }
  r.size && (e.timeLogs = (e.timeLogs ?? []).filter((a) => !r.has(a.syncId)));
}
function He(e, t) {
  const o = (e || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), s = (t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return ((o.length >= 2 ? o.slice(0, 4) : "P") + s.slice(-4)).slice(0, 10) || "PACA";
}
async function Ke(e, t) {
  const o = [];
  for (const s of e.projects) {
    if (!s.deleted) continue;
    const i = t.projectBySync.get(s.syncId);
    if (!i) continue;
    try {
      await w(`/projects/${i.id}`, { method: "DELETE" });
    } catch (d) {
      if (d instanceof _) throw d;
      continue;
    }
    t.projectBySync.delete(s.syncId), t.projects = t.projects.filter((d) => d.id !== i.id);
    const n = /* @__PURE__ */ new Set();
    for (const [d, c] of t.taskBySync)
      c.project_id === i.id && (n.add(c.id), t.taskBySync.delete(d));
    for (const [d, c] of t.logBySync)
      n.has(c.task_id) && t.logBySync.delete(d);
    o.push(s.name);
  }
  return o;
}
function Et(e) {
  if (!e) return "";
  const t = [...e.projects].sort((n, d) => n.syncId.localeCompare(d.syncId)).map((n) => [n.syncId, n.name, n.description, n.updatedAt, !!n.deleted]), o = [...e.tasks].sort((n, d) => n.syncId.localeCompare(d.syncId)).map((n) => [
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
    JSON.stringify(n.driveFiles ? n.driveFiles.map((d) => d.id) : null),
    n.typeName ?? null,
    n.parentSyncId ?? null,
    n.storyPoints ?? null,
    n.sprintSyncId ?? null
  ]), s = [...e.timeLogs ?? []].sort((n, d) => n.syncId.localeCompare(d.syncId)).map((n) => [n.syncId, n.taskSyncId, n.date, n.minutes, n.note, n.updatedAt, !!n.deleted]), i = [...e.sprints ?? []].sort((n, d) => n.syncId.localeCompare(d.syncId)).map((n) => [n.syncId, n.projectSyncId, n.name, n.goal, n.startDate, n.endDate, n.status, n.updatedAt, !!n.deleted]);
  return JSON.stringify([t, o, s, i]);
}
function Ye(e) {
  if (!e || !e.trim()) return null;
  try {
    const t = JSON.parse(e);
    return ke(t) ? t : null;
  } catch {
    return null;
  }
}
const Gt = "paca-sync.known-projects";
function ze() {
  try {
    const e = localStorage.getItem(Gt);
    if (!e) return null;
    const t = JSON.parse(e);
    return Array.isArray(t) ? new Set(t.map(String)) : null;
  } catch {
    return null;
  }
}
function qe(e) {
  try {
    localStorage.setItem(Gt, JSON.stringify(e));
  } catch {
  }
}
function Ge(e, t, o) {
  const s = (/* @__PURE__ */ new Date()).toISOString(), i = [], n = /* @__PURE__ */ new Set();
  o && ![...o].some((a) => t.has(a)) && (o = null);
  const d = e.projects.map((a) => a.deleted ? (n.add(a.syncId), a) : o && o.has(a.syncId) && !t.has(a.syncId) ? (n.add(a.syncId), i.push(a.name), { ...a, deleted: !0, updatedAt: s }) : a);
  if (!n.size) return { bundle: e, deletedHere: i };
  const c = e.tasks.map(
    (a) => n.has(a.projectSyncId) && !a.deleted ? { ...a, deleted: !0, updatedAt: s } : a
  ), r = e.timeLogs?.map(
    (a) => n.has(a.projectSyncId) && !a.deleted ? { ...a, deleted: !0, updatedAt: s } : a
  );
  return { bundle: { ...e, projects: d, tasks: c, ...r ? { timeLogs: r } : {} }, deletedHere: i };
}
let Y = null;
const st = "paca-sync.quick";
function Qe() {
  try {
    const e = JSON.parse(localStorage.getItem(st) || "null");
    return e && typeof e.stamp == "string" ? e : null;
  } catch {
    return null;
  }
}
function Qt() {
  try {
    return `${Bt()}:${JSON.stringify(Q())}`;
  } catch {
    return "";
  }
}
async function Ve(e, t) {
  const o = await Kt();
  try {
    o ? localStorage.setItem(st, JSON.stringify({ stamp: o, file: Ht(e), here: t, link: Qt() })) : localStorage.removeItem(st);
  } catch {
  }
}
function We() {
  try {
    localStorage.removeItem(st);
  } catch {
  }
}
function Ze(e = {}) {
  return Y || (Y = (async () => {
    const t = () => Date.now();
    try {
      if (!Q())
        return {
          outcome: "NOT_LINKED",
          message: "هنوز به گوگل درایو یا گیت‌هاب وصل نشده.",
          at: t()
        };
      if (!Mt())
        return {
          outcome: "NEEDS_PERMISSION",
          message: "برای همگام‌سازی، دسترسی گوگل را دوباره تأیید کنید.",
          at: t()
        };
      e.onPhase?.("در حال خواندن فایل همگام‌سازی…");
      const o = await ge(), s = Ye(o);
      if (!e.force && s) {
        const S = Qe();
        if (S && S.link === Qt() && S.file === Ht(o)) {
          const v = await Kt();
          if (v && v === S.stamp)
            return console.info("[paca-sync] nothing changed; full read skipped"), { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${S.here}`, at: t() };
        }
      }
      We(), e.onPhase?.("در حال خواندن داده‌های پاکا…");
      const i = await Le();
      await Ce(i, s);
      const n = xe(i, s?.sync?.rev ?? 0), d = ze(), { bundle: c, deletedHere: r } = Ge(
        $e(n, s) ?? n,
        new Set(i.projectBySync.keys()),
        d
      ), a = await Ke(c, i), p = new Set((s?.timeLogs ?? []).map((S) => S.syncId)), l = await Me(c, i, p), m = Et(s), g = Et(c), h = l.createdProjects + l.createdTasks + l.updatedProjects + l.updatedTasks + l.createdTimeLogs + l.updatedTimeLogs + l.sprints + r.length + a.length;
      let b = o;
      if (m !== g || !s) {
        e.onPhase?.("در حال نوشتن فایل همگام‌سازی…");
        const S = Math.max(s?.sync?.rev ?? 0, 0) + 1, v = {
          ...c,
          exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
          sync: {
            rev: S,
            updatedBy: Bt() === "github" ? "paca-github" : "paca-web",
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        };
        b = JSON.stringify(v, null, 2), await me(b);
      }
      qe(l.presentProjects);
      const I = c.tasks.filter(
        (S) => !S.deleted && !i.taskBySync.has(S.syncId)
      ), j = (S) => String(S).replace(/\d/g, (v) => "۰۱۲۳۴۵۶۷۸۹"[Number(v)]), k = [];
      l.createdProjects && k.push(`${j(l.createdProjects)} پروژهٔ جدید`), l.createdTasks && k.push(`${j(l.createdTasks)} کار جدید`), l.updatedProjects && k.push(`${j(l.updatedProjects)} پروژهٔ به‌روزشده`), l.updatedTasks && k.push(`${j(l.updatedTasks)} کار به‌روزشده`), l.createdTimeLogs && k.push(`${j(l.createdTimeLogs)} زمان ثبت‌شدهٔ جدید`), l.sprints && k.push(`${j(l.sprints)} اسپرینت جدید یا به‌روزشده`), l.updatedTimeLogs && k.push(`${j(l.updatedTimeLogs)} زمان به‌روزشده`), r.length && k.push(`حذف پروژهٔ ${r.map((S) => `«${S}»`).join("، ")} در فایل ثبت شد`), a.length && k.push(`پروژهٔ ${a.map((S) => `«${S}»`).join("، ")} که جای دیگر حذف شده بود این‌جا هم حذف شد`);
      const B = `در این دستگاه: ${j(i.projects.length + l.createdProjects)} پروژه و ${j(i.taskBySync.size)} کار (کارها در «بک‌لاگ محصول» هر پروژه).`;
      if (!l.failures.length && !I.length && h === 0 && i.timeLogRecords && await Ve(b, B), l.failures.length || I.length) {
        const S = l.failures.slice(0, 3).join("؛ "), v = l.failures.length > 3 ? ` و ${j(l.failures.length - 3)} مورد دیگر` : "";
        return {
          outcome: "PARTIAL",
          message: `همگام‌سازی ناقص ماند: ${j(Math.max(I.length, l.failures.length))} مورد از فایل به پاکا نیامد.` + (S ? ` ${S}${v}.` : "") + (k.length ? ` انجام‌شده: ${k.join("، ")}.` : "") + ` ${B}`,
          at: t(),
          created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
          updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs,
          failures: l.failures
        };
      }
      return h > 0 ? {
        outcome: "MERGED",
        message: `همگام‌سازی انجام شد؛ ${k.join("، ")}. ${B}`,
        at: t(),
        created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
        updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs
      } : s ? m !== g ? {
        outcome: "PUSHED",
        message: "تغییرات پاکا ذخیره شد.",
        at: t()
      } : { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${B}`, at: t() } : {
        outcome: "PUSHED",
        message: "فایل همگام‌سازی ساخته شد و داده‌های پاکا در آن ذخیره شد.",
        at: t()
      };
    } catch (o) {
      const s = o?.message ?? String(o);
      return s === "auth" ? {
        outcome: "NEEDS_PERMISSION",
        message: "دسترسی گوگل منقضی شده؛ دوباره وارد شوید.",
        at: t()
      } : s === "unlinked" ? {
        outcome: "NOT_LINKED",
        message: "اتصال همگام‌سازی قطع است.",
        at: t()
      } : {
        outcome: "FAILED",
        message: `خطا در همگام‌سازی: ${s}`,
        at: t()
      };
    }
  })(), Y.finally(() => {
    Y = null;
  }));
}
const Xe = "/api/v1", Vt = "paca-agent-autojoin.done";
async function z(e, t, o) {
  try {
    const s = await fetch(Xe + t, {
      method: e,
      credentials: "same-origin",
      headers: { Accept: "application/json", ...o ? { "Content-Type": "application/json" } : {} },
      body: o ? JSON.stringify(o) : void 0
    });
    if (!s.ok) return null;
    const i = await s.json().catch(() => null);
    return i?.data ?? i;
  } catch {
    return null;
  }
}
function Z(e) {
  if (Array.isArray(e)) return e;
  const t = e;
  return (t?.items ?? t?.projects ?? t?.agents ?? []) || [];
}
function tn() {
  try {
    return new Set(JSON.parse(localStorage.getItem(Vt) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
let dt = !1, Ot = null;
async function _t(e = !1) {
  if (dt) return 0;
  const t = await $t();
  if (!e && t && t === Ot) return 0;
  try {
    if (localStorage.getItem("paca-agent-autojoin") === "off") return 0;
  } catch {
  }
  dt = !0;
  let o = 0;
  try {
    const s = Z(await z("GET", "/agents/")).filter((d) => d.id);
    if (!s.length) return 0;
    const i = Z(await z("GET", "/projects?page_size=100")).filter((d) => d.id), n = tn();
    for (const d of i) {
      const c = String(d.id), r = s.filter((m) => !n.has(`${c}:${m.id}`));
      if (!r.length) continue;
      const a = Z(await z("GET", `/projects/${c}/members?page_size=100`)), p = new Set(a.map((m) => String(m.agent_id ?? "")).filter(Boolean)), l = r.filter((m) => !p.has(String(m.id)));
      for (const m of r) p.has(String(m.id)) && n.add(`${c}:${m.id}`);
      if (l.length) {
        const m = Z(await z("GET", `/projects/${c}/roles`)), g = m.find((h) => String(h.name).toLowerCase() === "editor") ?? m.find((h) => String(h.name).toLowerCase() === "admin") ?? m[0];
        if (!g) continue;
        for (const h of l)
          await z("POST", `/projects/${c}/members`, {
            agent_id: h.id,
            role_ids: [g.id]
          }) && (o++, n.add(`${c}:${h.id}`));
      }
    }
    try {
      localStorage.setItem(Vt, JSON.stringify([...n]));
    } catch {
    }
    Ot = await $t();
  } finally {
    dt = !1;
  }
  return o;
}
setTimeout(() => void _t(), 8e3);
setInterval(() => void _t(), 6e4);
window.addEventListener("paca-sync-merged", () => void _t(!0));
let Dt = 0;
async function it(e = !1) {
  if (!(!Q() || !ue() || !Mt()) && !location.pathname.includes("/plugin-pages/com.karnameh.drive-sync") && !(!e && Date.now() - Dt < 2e4)) {
    Dt = Date.now();
    try {
      const t = await Ze();
      fe(t), (t.outcome === "MERGED" || t.outcome === "PARTIAL") && (we(), window.dispatchEvent(new CustomEvent("paca-sync-merged", { detail: t })));
    } catch {
    }
  }
}
setTimeout(() => void it(!0), 6e3);
setInterval(() => void it(), 6e4);
document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" && it();
});
window.addEventListener("online", () => void it(!0));
