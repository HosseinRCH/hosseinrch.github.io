const Yt = "pacaDriveFiles";
function ye(t) {
  const e = t?.[Yt];
  if (Array.isArray(e))
    return e.filter(
      (a) => !!a && typeof a == "object" && typeof a.id == "string"
    );
}
function ot(t) {
  return Array.isArray(t.driveFiles) ? { [Yt]: t.driveFiles } : {};
}
const ge = ["word_count", "price_per_word", "amount"];
function me(t) {
  const e = {};
  for (const a of ge) {
    const s = t?.[a], o = typeof s == "number" ? s : typeof s == "string" && s.trim() !== "" ? Number(s) : NaN;
    Number.isFinite(o) && (e[a] = o);
  }
  return Object.keys(e).length ? e : void 0;
}
function Pt(t) {
  return JSON.stringify([t.name ?? "", t.goal ?? null, K(t.startDate), K(t.endDate), t.status ?? "planned"]);
}
function Gt(t) {
  if (!t || typeof t != "object") return !1;
  const e = t;
  return e.format === "paca-sync" && Array.isArray(e.projects) && Array.isArray(e.tasks);
}
const Et = (t) => {
  const e = Date.parse(t ?? "");
  return Number.isNaN(e) ? 0 : e;
}, mt = (t, e) => Et(t.updatedAt) >= Et(e.updatedAt) ? { ...e, ...t } : { ...t, ...e };
function qt(t, e) {
  if (!t) return e;
  if (!e) return t;
  const a = /* @__PURE__ */ new Map();
  for (const o of e.projects) a.set(o.syncId, o);
  for (const o of t.projects) {
    const n = a.get(o.syncId);
    a.set(o.syncId, n ? mt(o, n) : o);
  }
  const s = /* @__PURE__ */ new Map();
  for (const o of e.tasks) s.set(o.syncId, o);
  for (const o of t.tasks) {
    const n = s.get(o.syncId);
    s.set(o.syncId, n ? mt(o, n) : o);
  }
  return {
    // Keep top-level keys Paca does not use (e.g. timeEntries from the offline apps).
    ...e,
    ...t,
    ...he(t, e),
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
function he(t, e) {
  const a = {}, s = [
    ["timeEntries", "id"],
    ["timeLogs", "syncId"],
    ["sprints", "syncId"]
  ];
  for (const [o, n] of s) {
    const c = t[o], d = e[o];
    if (!Array.isArray(c) && !Array.isArray(d)) continue;
    const i = /* @__PURE__ */ new Map();
    for (const r of d ?? []) i.set(String(r[n]), r);
    for (const r of c ?? []) {
      const p = i.get(String(r[n]));
      i.set(String(r[n]), p ? mt(r, p) : r);
    }
    a[o] = Array.from(i.values());
  }
  return a;
}
function V(t) {
  return JSON.stringify([t.name ?? "", t.description ?? ""]);
}
function Ot(t) {
  return JSON.stringify([
    t.title ?? "",
    t.description ?? null,
    t.importance ?? 0,
    t.tags ?? [],
    t.statusName ?? null,
    K(t.startDate),
    K(t.dueDate),
    t.fields ?? null,
    t.driveFiles ? t.driveFiles.map((e) => e.id) : null,
    ...t.typeName !== void 0 ? [t.typeName] : [],
    ...t.parentSyncId !== void 0 ? [t.parentSyncId] : [],
    ...t.storyPoints !== void 0 ? [t.storyPoints] : [],
    ...t.sprintSyncId !== void 0 ? ["s:" + (t.sprintSyncId ?? "")] : []
  ]);
}
function K(t) {
  if (!t) return null;
  const e = Date.parse(t);
  return Number.isNaN(e) ? null : new Date(e).toISOString().slice(0, 10);
}
function Dt(t) {
  return JSON.stringify([
    t.taskSyncId ?? "",
    (t.date ?? "").slice(0, 10),
    Wt(t),
    t.note ?? ""
  ]);
}
function Wt(t) {
  const e = Number(t.minutes);
  if (Number.isFinite(e) && e > 0) return Math.round(e);
  const a = Number(t.seconds);
  return Number.isFinite(a) && a > 0 ? Math.max(1, Math.round(a / 60)) : 0;
}
const we = "https://api.github.com", Se = "paca.sync.github";
function L() {
  try {
    const t = localStorage.getItem(Se), e = t ? JSON.parse(t) : null;
    return e && e.repo && e.token ? e : null;
  } catch {
    return null;
  }
}
async function ht(t, e, a = {}) {
  return await fetch(`${we}${e}`, {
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
function wt(t, e) {
  throw t.status === 401 ? new Error("توکن گیت‌هاب نامعتبر یا منقضی است") : t.status === 403 ? new Error("توکن اجازهٔ دسترسی ندارد (Contents: Read and write لازم است)") : t.status === 404 ? new Error("مخزن پیدا نشد یا توکن به آن دسترسی ندارد") : new Error(`${e}: GitHub ${t.status}`);
}
const Qt = (t) => t.split("/").map(encodeURIComponent).join("/");
function _e(t) {
  const e = new TextEncoder().encode(t);
  let a = "";
  for (let s = 0; s < e.length; s += 32768)
    a += String.fromCharCode(...e.subarray(s, s + 32768));
  return btoa(a);
}
const St = "paca-sync.json.gz", Tt = () => typeof CompressionStream < "u" && typeof DecompressionStream < "u", Vt = "paca.sync.github.legacy-etag";
async function Ie(t) {
  const e = new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(e).arrayBuffer());
}
async function je(t) {
  const e = new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(e).text();
}
function ke(t) {
  let e = "";
  for (let a = 0; a < t.length; a += 32768) e += String.fromCharCode(...t.subarray(a, a + 32768));
  return btoa(e);
}
function $e(t) {
  const e = atob(t.replace(/\s/g, "")), a = new Uint8Array(e.length);
  for (let s = 0; s < e.length; s++) a[s] = e.charCodeAt(s);
  return a;
}
async function Z(t, e, a) {
  const s = await ht(
    t.token,
    `/repos/${t.repo}/contents/${Qt(e)}?ref=${encodeURIComponent(t.branch || "main")}`,
    a ? { headers: { "If-None-Match": a } } : {}
  );
  if (s.status === 304) return { state: "same" };
  if (s.status === 404) return { state: "missing" };
  s.ok || wt(s, "read");
  const o = s.headers.get("ETag") ?? "", n = await s.json();
  if (n.content && n.encoding === "base64") return { state: "new", bytes: $e(n.content), sha: n.sha, etag: o };
  const c = await ht(t.token, `/repos/${t.repo}/git/blobs/${n.sha}`, {
    headers: { Accept: "application/vnd.github.raw+json" }
  });
  return c.ok || wt(c, "read"), { state: "new", bytes: new Uint8Array(await c.arrayBuffer()), sha: n.sha, etag: o };
}
let C = null, F = null, E = null, X = !1, D = null;
const tt = (t, e) => `${t.repo}@${t.branch}:${e}`;
function be() {
  return !!L() && Tt() && X;
}
function Ae(t) {
  try {
    const e = JSON.parse(localStorage.getItem(Vt) || "null");
    return e && e.key === tt(t, t.path) ? String(e.etag) : null;
  } catch {
    return null;
  }
}
function Zt(t, e) {
  try {
    localStorage.setItem(Vt, JSON.stringify({ key: tt(t, t.path), etag: e }));
  } catch {
  }
}
const _t = (t) => new TextDecoder().decode(t);
async function Xt(t) {
  const e = tt(t, t.path), a = F && F.key === e ? F : null, s = await Z(t, t.path, a?.etag);
  if (s.state === "same" && a)
    return E = a.sha, a.text;
  if (s.state === "missing")
    return E = null, F = null, "";
  if (s.state !== "new") return Xt({ ...t });
  const o = _t(s.bytes);
  return F = { key: e, etag: s.etag, sha: s.sha, text: o }, E = s.sha, o;
}
function xt(t) {
  try {
    const e = JSON.parse(t);
    return Gt(e) ? e : null;
  } catch {
    return null;
  }
}
async function te() {
  const t = L();
  if (!t) throw new Error("unlinked");
  if (!Tt()) return Xt(t);
  const e = tt(t, St), a = C && C.key === e ? C : null, s = Ae(t), [o, n] = await Promise.all([Z(t, St, a?.etag), Z(t, t.path, s)]);
  let c = null;
  if (o.state === "same" && a)
    c = a.text, E = a.sha;
  else if (o.state === "new")
    c = a && a.sha === o.sha ? a.text : await je(o.bytes), C = { key: e, etag: o.etag, sha: o.sha, text: c }, E = o.sha;
  else {
    if (o.state === "same")
      return C = null, te();
    E = null, C = null;
  }
  X = !1, D = null;
  let d = null;
  if (n.state === "new")
    d = _t(n.bytes), D = n.etag;
  else if (n.state === "same" && c === null) {
    const i = await Z(t, t.path);
    i.state === "new" && (d = _t(i.bytes), D = i.etag);
  }
  if (c === null)
    return (d !== null || n.state !== "missing") && (X = !0), d ?? "";
  if (d !== null) {
    const i = xt(c), r = xt(d);
    if (i && r) {
      const p = qt(i, r), l = JSON.stringify(p);
      if (l !== c)
        return X = !0, console.info("[paca-sync] merged the old paca-sync.json written by an older build"), l;
    }
    D && Zt(t, D), D = null;
  }
  return c;
}
async function Lt(t, e, a, s) {
  return ht(t.token, `/repos/${t.repo}/contents/${Qt(e)}`, {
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
async function Te(t) {
  const e = L();
  if (!e) throw new Error("unlinked");
  const a = Tt(), s = a ? St : e.path, o = a ? ke(await Ie(t)) : _e(t);
  let n = await Lt(e, s, o, E);
  if (n.status === 409 || n.status === 422) {
    const r = await Z(e, s);
    E = r.state === "new" ? r.sha : null, n = await Lt(e, s, o, E);
  }
  n.ok || wt(n, "write"), E = (await n.json()).content?.sha ?? null;
  const d = tt(e, s), i = E ? { key: d, etag: "", sha: E, text: t } : null;
  a ? (C = i, X = !1, D && Zt(e, D), D = null) : F = i;
}
function ee() {
  return L() ? "github" : re() ? "drive" : null;
}
const J = "https://www.googleapis.com/drive/v3", Ne = "https://www.googleapis.com/upload/drive/v3", Bt = "Paca", ft = "paca-sync.json", Ct = "application/vnd.google-apps.folder", Y = "paca.sync.token", ne = "paca.sync.link", ve = "paca.sync.auto", Pe = "paca.sync.status";
function it(t, e) {
  try {
    const a = t.getItem(e);
    return a ? JSON.parse(a) : null;
  } catch {
    return null;
  }
}
function rt(t, e, a) {
  try {
    t.setItem(e, JSON.stringify(a));
  } catch {
  }
}
let P = it(sessionStorage, Y) ?? it(localStorage, Y);
function It() {
  return P && P.value && P.exp - 6e4 > Date.now() ? P.value : null;
}
function se() {
  return L() ? !0 : !!(P && P.value && P.exp - 6e4 > Date.now()) || lt();
}
const Ee = "paca.google.desktop", jt = "paca.google.refresh", Oe = "https://oauth2.googleapis.com/token";
function ae() {
  return window.pacaNative;
}
function oe() {
  const t = it(localStorage, Ee);
  return t && t.id && t.secret ? t : null;
}
function De() {
  return !!(localStorage.getItem(jt) && oe());
}
let ie = localStorage.getItem("paca.google.nativeSilent") === "1";
function lt() {
  return De() || !!ae() && ie;
}
function Jt(t, e) {
  P = { value: t, exp: Date.now() + Math.max(60, Number(e) || 3600) * 1e3 }, rt(sessionStorage, Y, P), rt(localStorage, Y, P);
}
let q = null;
function Nt() {
  return q || (q = (async () => {
    try {
      const t = localStorage.getItem(jt), e = oe();
      if (t && e) {
        const o = await (await fetch(Oe, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: e.id, client_secret: e.secret, refresh_token: t, grant_type: "refresh_token" })
        })).json().catch(() => ({}));
        return o.access_token ? (Jt(o.access_token, o.expires_in || 3600), !0) : ((o.error === "invalid_grant" || o.error === "invalid_client" || o.error === "unauthorized_client") && localStorage.removeItem(jt), !1);
      }
      const a = ae();
      if (a) {
        const s = await a("googleToken", "0").catch(() => "");
        if (s)
          return Jt(s, 3300), !0;
        ie = !1, localStorage.removeItem("paca.google.nativeSilent");
      }
      return !1;
    } catch {
      return !1;
    } finally {
      window.setTimeout(() => q = null, 0);
    }
  })(), q);
}
async function xe() {
  const t = It();
  return t || (lt() && await Nt() ? It() : null);
}
window.setInterval(() => {
  lt() && (!P || P.exp - 5 * 6e4 < Date.now()) && Nt();
}, 6e4);
lt() && !It() && Nt();
async function Le() {
  const t = await xe();
  if (t) return t;
  throw new Error("auth");
}
function et() {
  return L() ? { folderId: "", fileId: "github" } : re();
}
function re() {
  const t = it(localStorage, ne);
  return t && t.fileId ? t : null;
}
function Be(t) {
  rt(localStorage, ne, t);
}
function Ce() {
  try {
    return localStorage.getItem(ve) !== "false";
  } catch {
    return !0;
  }
}
function Je(t) {
  rt(localStorage, Pe, t);
}
async function B(t, e = {}) {
  const a = await Le(), s = await fetch(t, {
    ...e,
    cache: "no-store",
    headers: { ...e.headers ?? {}, Authorization: `Bearer ${a}` }
  });
  if (s.status === 401) {
    P = null;
    try {
      sessionStorage.removeItem(Y), localStorage.removeItem(Y);
    } catch {
    }
    throw new Error("auth");
  }
  if (!s.ok) throw new Error(`drive ${s.status}`);
  return s;
}
const Re = (t, e) => `${J}/files?${new URLSearchParams({
  q: t,
  fields: e,
  spaces: "drive",
  pageSize: "10"
}).toString()}`;
async function pt(t, e) {
  return (await (await B(Re(t, e))).json()).files ?? [];
}
async function Me() {
  const e = (await (await B(`${J}/about?fields=user(emailAddress)`)).json()).user?.emailAddress;
  let s = (await pt(
    `name = '${Bt}' and mimeType = '${Ct}' and 'root' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  s || (s = (await (await B(`${J}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: Bt, mimeType: Ct })
  })).json()).id);
  let n = (await pt(
    `name = '${ft}' and '${s}' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  if (!n) {
    const d = await pt(
      `name = '${ft}' and 'root' in parents and trashed = false`,
      "files(id)"
    );
    d[0] && (await B(
      `${J}/files/${d[0].id}?addParents=${s}&removeParents=root&fields=id`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      }
    ), n = d[0].id);
  }
  n || (n = (await (await B(`${J}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: ft,
      parents: [s],
      mimeType: "application/json"
    })
  })).json()).id);
  const c = { folderId: s, fileId: n, email: e };
  return Be(c), c;
}
function Rt() {
  return L() ? be() : !1;
}
async function Fe() {
  if (L()) return te();
  const t = et();
  if (!t) throw new Error("unlinked");
  try {
    return await (await B(`${J}/files/${t.fileId}?alt=media`)).text();
  } catch (e) {
    if (String(e?.message).includes("404")) {
      const a = await Me();
      return await (await B(`${J}/files/${a.fileId}?alt=media`)).text();
    }
    throw e;
  }
}
async function Ue(t) {
  if (L()) return Te(t);
  const e = et();
  if (!e) throw new Error("unlinked");
  await B(
    `${Ne}/files/${e.fileId}?uploadType=media&fields=id`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: t
    }
  );
}
let st = null;
function ze() {
  if (st) return st;
  const t = [document.getElementById("root"), document.getElementById("app"), document.body.firstElementChild];
  for (const e of t) {
    if (!e) continue;
    const a = Object.keys(e).find((n) => n.startsWith("__reactContainer$"));
    if (!a) continue;
    let s = [e[a]], o = 0;
    for (; s.length && o < 2e4; ) {
      const n = s.pop();
      if (o += 1, !n) continue;
      const c = n.memoizedProps?.client;
      if (c && typeof c.invalidateQueries == "function")
        return st = c, st;
      n.sibling && s.push(n.sibling), n.child && s.push(n.child), s.length > 5e3 && (s = s.slice(-5e3));
    }
  }
  return null;
}
function He() {
  try {
    const t = ze();
    t && t.invalidateQueries();
  } catch {
  }
  try {
    document.dispatchEvent(new Event("visibilitychange")), window.dispatchEvent(new Event("focus"));
  } catch {
  }
}
async function Mt() {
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
function ce(t) {
  let e = 2166136261, a = 0;
  for (let s = 0; s < t.length; s += 1) {
    const o = t.charCodeAt(s);
    e = Math.imul(e ^ o, 16777619), a = Math.imul(a, 31) + o | 0;
  }
  return `${t.length}:${(e >>> 0).toString(36)}:${(a >>> 0).toString(36)}`;
}
const Ke = [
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
async function de() {
  const t = globalThis;
  if (!t.__pacaDb || !t.__pacaPg?.run || t.__pacaPgClosed) return null;
  try {
    return await t.__pacaPg.run(async () => {
      const e = [];
      for (const a of Ke) {
        if (!(await t.__pacaDb.query("SELECT to_regclass($1) IS NOT NULL AS ok", [a])).rows?.[0]?.ok) {
          e.push(`${a}:-`);
          continue;
        }
        const o = await t.__pacaDb.query(
          `SELECT count(*)::text AS n, COALESCE(sum(hashtext(x::text)::bigint), 0)::text AS h FROM ${a} x`
        );
        e.push(`${a}:${o.rows?.[0]?.n}:${o.rows?.[0]?.h}`);
      }
      return e.join("|");
    });
  } catch {
    return null;
  }
}
const Ye = "/api/v1", N = "pacaSyncId", U = "pacaSyncSeen", z = "pacaSyncUpdatedAt", kt = "pacaSyncTimeLogs", $t = "pacaSyncSprints", ct = "com.paca.time-logging";
class _ extends Error {
}
async function le(t) {
  try {
    const e = await w(`/projects/${t}/task-types`);
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
async function Ge(t) {
  const e = [];
  let a = null;
  try {
    for (let s = 0; s < 20; s += 1) {
      const o = new URLSearchParams({ page_size: "100" });
      a && o.set("cursor", a);
      const n = await w(`/projects/${t}/sprints?${o.toString()}`);
      if (Array.isArray(n)) return n;
      if (e.push(...n.items ?? []), a = n.next_cursor ?? null, !a) break;
    }
  } catch (s) {
    if (s instanceof _) throw s;
  }
  return e;
}
async function w(t, e) {
  const a = await fetch(`${Ye}${t}`, {
    ...e,
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...e?.body ? { "Content-Type": "application/json" } : {},
      ...e?.headers ?? {}
    }
  });
  if (a.status === 401) throw new _("unauthorized");
  if (!a.ok) {
    let o = "";
    try {
      const n = await a.json();
      o = n?.error ? `: ${n.error}` : "";
    } catch {
    }
    throw new Error(`HTTP ${a.status}${o}`);
  }
  if (a.status === 204) return;
  const s = await a.json();
  return s?.data ?? s;
}
async function qe() {
  const t = [];
  let e = 1;
  for (; ; ) {
    const a = await w(
      `/projects?page=${e}&page_size=100`
    ), s = a.items ?? [];
    t.push(...s);
    const o = typeof a.total == "number" ? a.total : t.length;
    if (s.length === 0 || t.length >= o || e > 50) break;
    e += 1;
  }
  return t;
}
let yt = !0;
async function We(t) {
  try {
    return await Ft(t, yt);
  } catch (e) {
    if (!yt || e instanceof _) throw e;
    return yt = !1, Ft(t, !1);
  }
}
async function Ft(t, e) {
  const a = [];
  let s = null;
  for (; ; ) {
    const o = new URLSearchParams({ page_size: "200" });
    e && o.set("include", "assignees"), s && o.set("cursor", s);
    const n = await w(
      `/projects/${t}/tasks?${o.toString()}`
    );
    if (a.push(...n.items ?? []), s = n.next_cursor ?? null, !s) break;
  }
  return a;
}
async function Qe(t) {
  try {
    const e = await w(
      `/projects/${t}/task-statuses`
    );
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
async function Ve(t) {
  try {
    const e = await w(
      `/projects/${t}/members?page_size=100`
    );
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
const Ut = (t) => t && (t.full_name || t.agent_name || t.username) || "";
async function Ze(t, e) {
  const a = await Xe(t);
  if (a) return a;
  const s = [];
  for (const o of e)
    try {
      const n = await w(
        `/plugins/${ct}/projects/${t}/tasks/${o}/time-logs`
      );
      s.push(...Array.isArray(n) ? n : n?.logs ?? []);
    } catch (n) {
      if (n instanceof _) throw n;
      return null;
    }
  return s;
}
async function Xe(t) {
  const e = [];
  for (let a = 1; a <= 200; a += 1) {
    let s;
    try {
      s = await w(
        `/plugins/${ct}/projects/${t}/time-logs?page_size=100&page=${a}`
      );
    } catch (c) {
      if (c instanceof _) throw c;
      return null;
    }
    const o = Array.isArray(s) ? s : s?.logs ?? [];
    e.push(...o);
    const n = Array.isArray(s) ? e.length : s?.total ?? e.length;
    if (o.length === 0 || e.length >= n || Array.isArray(s)) break;
  }
  return e;
}
function H() {
  return typeof crypto < "u" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
async function tn(t) {
  const e = await qe(), a = [], s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
  let d = [], i = !1;
  for (let u = 0; u < e.length; u += 1) {
    const f = e[u].id, y = await We(f);
    if (a.push(...y), s.set(f, await Qe(f)), o.set(f, await le(f)), n.set(f, await Ge(f)), d) {
      const $ = y.length ? await Ze(f, y.map((T) => T.id)) : [];
      $ === null ? d = null : y.length && (i = !0, d.push(...$), $.length && c.set(f, await Ve(f)));
    }
  }
  const r = [], p = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), m = (/* @__PURE__ */ new Date()).toISOString();
  for (const u of e) {
    const f = { ...u.settings ?? {} }, y = V({
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: u.created_at
    });
    let $ = !1, T = typeof f[N] == "string" ? f[N] : "";
    T || (T = H(), f[N] = T, $ = !0);
    const b = typeof f[U] == "string" ? f[U] : null;
    let O;
    b === null ? (f[U] = y, f[z] = u.created_at, O = u.created_at, $ = !0) : b !== y ? (f[U] = y, f[z] = m, O = m, $ = !0) : O = typeof f[z] == "string" ? f[z] : u.created_at, $ && (await w(`/projects/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: f })
    }), u.settings = f), l.set(u.id, T), p.set(T, u), r.push({
      syncId: T,
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: O
    });
  }
  const g = [], h = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
  for (const u of e) {
    const f = u.settings?.[$t] ?? {};
    for (const y of n.get(u.id) ?? []) {
      const $ = typeof f[y.id] == "string" ? f[y.id] : y.id;
      A.set(y.id, $), h.set($, y), g.push({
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
  const j = [], I = /* @__PURE__ */ new Map();
  for (const u of a) {
    const f = { ...u.custom_fields ?? {} };
    let y = typeof f[N] == "string" ? f[N] : "";
    if (!y) {
      y = H();
      const M = await w(
        `/projects/${u.project_id}/tasks/${u.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            custom_fields: { ...f, [N]: y }
          })
        }
      );
      M?.updated_at && (u.updated_at = M.updated_at);
    }
    I.set(y, u);
    const $ = (s.get(u.project_id) ?? []).find(
      (M) => M.id === u.status_id
    ), T = (u.assignees ?? []).map(Ut).filter(Boolean), b = {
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
    }, O = me(u.custom_fields);
    O && (b.fields = O);
    const G = ye(u.custom_fields);
    G && (b.driveFiles = G), $ && (b.statusName = $.name, b.statusCategory = $.category), u.assignees && (b.assignee = T[0] ?? null, b.assignees = T);
    const nt = (o.get(u.project_id) ?? []).find((M) => M.id === u.task_type_id);
    b.typeName = nt ? nt.name : null, b.storyPoints = typeof u.story_points == "number" ? u.story_points : null, b.sprintSyncId = u.sprint_id ? A.get(u.sprint_id) ?? null : null, j.push(b);
  }
  {
    const u = /* @__PURE__ */ new Map();
    for (const [f, y] of I) u.set(y.id, f);
    a.forEach((f, y) => {
      const $ = j[y];
      $.parentSyncId = f.parent_task_id ? u.get(f.parent_task_id) ?? null : null;
    });
  }
  const k = new Map(a.map((u) => [u.id, u])), R = new Map(e.map((u) => [u.id, u])), S = /* @__PURE__ */ new Map();
  let v = null;
  if (d && i) {
    v = [];
    for (const f of d) {
      const y = k.get(f.task_id);
      if (!y) continue;
      const T = R.get(y.project_id)?.settings?.[kt] ?? {}, b = typeof T[f.id] == "string" ? T[f.id] : f.id;
      S.set(b, f);
      const O = Number(f.minutes_spent) || 0, G = (c.get(y.project_id) ?? []).find(
        (nt) => nt.id === f.member_id
      );
      v.push({
        syncId: b,
        taskSyncId: String(y.custom_fields?.[N] ?? ""),
        projectSyncId: l.get(y.project_id) ?? "",
        date: String(f.spent_date ?? "").slice(0, 10),
        minutes: O,
        seconds: O * 60,
        note: f.note ?? "",
        ...G ? { member: Ut(G) } : {},
        createdAt: f.created_at,
        updatedAt: f.updated_at || f.created_at
      });
    }
    const u = /* @__PURE__ */ new Map();
    for (const [f, y] of I) u.set(y.id, f);
    for (const f of v)
      if (!f.taskSyncId) {
        const y = S.get(f.syncId);
        f.taskSyncId = (y && u.get(y.task_id)) ?? "";
      }
  }
  return {
    projects: e,
    tasks: a,
    projectRecords: r,
    taskRecords: j,
    projectBySync: p,
    taskBySync: I,
    statusesByProject: s,
    typesByProject: o,
    sprintRecords: g,
    sprintBySync: h,
    timeLogRecords: v,
    logBySync: S,
    localTimeLogs: d ?? []
  };
}
function en(t, e) {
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
const x = (t) => {
  const e = t?.message ?? String(t);
  return /Failed to fetch|NetworkError|Load failed/i.test(e) ? "ارتباط با سرور محلی پاکا برقرار نشد" : e;
};
async function nn(t, e, a) {
  const s = {
    title: e.title || "(بدون عنوان)",
    custom_fields: { ...ot(e), [N]: e.syncId }
  };
  try {
    return await w(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        ...s,
        custom_fields: { ...e.fields ?? {}, ...ot(e), [N]: e.syncId },
        description: At(e) ?? void 0,
        importance: e.importance ?? 0,
        tags: e.tags ?? [],
        ...bt(e, null, a)
      })
    });
  } catch (o) {
    if (o instanceof _) throw o;
    const n = await w(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify(s)
    }).catch((d) => {
      throw d instanceof _ ? d : new Error(`${x(o)} / ${x(d)}`);
    }), c = [
      { description: At(e) ?? void 0 },
      { importance: e.importance ?? 0 },
      { tags: e.tags ?? [] },
      ...e.fields ? [{ custom_fields: { ...e.fields, ...ot(e), [N]: e.syncId } }] : [],
      ...Object.entries(bt(e, null, a)).map(([d, i]) => ({ [d]: i }))
    ];
    for (const d of c)
      try {
        await w(`/projects/${t}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(d)
        });
      } catch (i) {
        if (i instanceof _) throw i;
      }
    return n;
  }
}
async function sn(t, e) {
  if (!e) return 0;
  const a = new Set(e.projects.map((n) => n.syncId)), s = (n) => (n || "").replace(/\s+/g, " ").trim();
  let o = 0;
  for (const n of e.projects) {
    if (n.deleted || t.projectBySync.has(n.syncId)) continue;
    const c = t.projectRecords.filter(
      (l) => !a.has(l.syncId) && s(l.name) === s(n.name)
    );
    if (c.length !== 1) continue;
    const d = c[0], i = t.projectBySync.get(d.syncId);
    if (!i) continue;
    const r = { ...i.settings ?? {}, [N]: n.syncId };
    await w(`/projects/${i.id}`, { method: "PATCH", body: JSON.stringify({ settings: r }) }), i.settings = r;
    const p = d.syncId;
    t.projectBySync.delete(p), t.projectBySync.set(n.syncId, i), d.syncId = n.syncId;
    for (const l of t.taskRecords) l.projectSyncId === p && (l.projectSyncId = n.syncId);
    for (const l of t.timeLogRecords ?? []) l.projectSyncId === p && (l.projectSyncId = n.syncId);
    o += 1;
  }
  return o;
}
async function an(t, e, a = /* @__PURE__ */ new Set()) {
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
  }, o = /* @__PURE__ */ new Map();
  for (const i of e.projectRecords)
    o.set(i.syncId, i);
  const n = /* @__PURE__ */ new Map();
  for (const i of e.taskRecords)
    n.set(i.syncId, i);
  const c = /* @__PURE__ */ new Map();
  for (const i of t.projects) {
    const r = e.projectBySync.get(i.syncId);
    if (i.deleted) continue;
    if (!r) {
      let m;
      try {
        m = await w("/projects", {
          method: "POST",
          body: JSON.stringify({
            name: i.name,
            description: i.description ?? "",
            task_id_prefix: ln(i.name, i.syncId),
            settings: {
              [N]: i.syncId,
              [U]: V(i),
              [z]: i.updatedAt
            }
          })
        });
      } catch (g) {
        if (g instanceof _) throw g;
        s.failures.push(`پروژهٔ «${i.name}» ساخته نشد: ${x(g)}`);
        continue;
      }
      c.set(i.syncId, m.id), e.projectBySync.has(i.syncId) || e.projectBySync.set(i.syncId, m), s.presentProjects.push(i.syncId), s.createdProjects += 1;
      continue;
    }
    c.set(i.syncId, r.id), s.presentProjects.push(i.syncId);
    const p = o.get(i.syncId);
    if (!p || V(p) === V(i) || Date.parse(i.updatedAt) <= Date.parse(p.updatedAt)) continue;
    const l = { ...r.settings ?? {} };
    l[N] = i.syncId, l[U] = V(i), l[z] = i.updatedAt;
    try {
      await w(`/projects/${r.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: i.name,
          description: i.description ?? "",
          settings: l
        })
      }), s.updatedProjects += 1;
    } catch (m) {
      if (m instanceof _) throw m;
      s.failures.push(`پروژهٔ «${i.name}» به‌روز نشد: ${x(m)}`);
    }
  }
  const d = [];
  for (const i of t.tasks) {
    const r = e.taskBySync.get(i.syncId);
    if (!r && i.deleted) continue;
    if (!r) {
      const g = c.get(i.projectSyncId);
      if (!g) {
        const h = t.projects.find((A) => A.syncId === i.projectSyncId);
        s.failures.push(
          h ? `کار «${i.title}» منتقل نشد: پروژهٔ «${h.name}» در این دستگاه ساخته نشد` : `کار «${i.title}» منتقل نشد: پروژهٔ آن در فایل همگام‌سازی نیست`
        );
        continue;
      }
      try {
        const h = await nn(
          g,
          i,
          e.statusesByProject.get(g) ?? []
        );
        h?.id && (e.taskBySync.set(i.syncId, { ...h, project_id: g }), d.push(i)), s.createdTasks += 1;
      } catch (h) {
        if (h instanceof _) throw h;
        s.failures.push(`کار «${i.title}» ساخته نشد: ${x(h)}`);
      }
      continue;
    }
    const p = n.get(i.syncId);
    if (!p || Ot(p) === Ot(i) || Date.parse(i.updatedAt) <= Date.parse(p.updatedAt)) continue;
    d.push(i);
    const l = { ...r.custom_fields ?? {} }, m = (g) => w(`/projects/${r.project_id}/tasks/${r.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: i.title,
        description: At(i) ?? void 0,
        importance: i.importance ?? 0,
        tags: i.tags ?? [],
        custom_fields: { ...l, ...g ? i.fields ?? {} : {}, ...ot(i), [N]: i.syncId },
        ...bt(i, r, e.statusesByProject.get(r.project_id) ?? [])
      })
    });
    try {
      try {
        await m(!0);
      } catch (g) {
        if (g instanceof _ || !i.fields) throw g;
        await m(!1);
      }
      s.updatedTasks += 1;
    } catch (g) {
      if (g instanceof _) throw g;
      s.failures.push(`کار «${i.title}» به‌روز نشد: ${x(g)}`);
    }
  }
  if (await on(t, e, s), await rn(d, e, s), e.timeLogRecords && Array.isArray(t.timeLogs))
    try {
      await dn(t, e, a, s);
    } catch (i) {
      if (i instanceof _) throw i;
      s.failures.push(`زمان‌های ثبت‌شده منتقل نشدند: ${x(i)}`);
    }
  return s;
}
async function on(t, e, a) {
  if (!Array.isArray(t.sprints)) return;
  const s = new Map(e.sprintRecords.map((n) => [n.syncId, n])), o = (n) => n && !Number.isNaN(Date.parse(n)) ? new Date(n).toISOString() : null;
  for (const n of t.sprints) {
    if (n.deleted) continue;
    const c = e.projectBySync.get(n.projectSyncId);
    if (!c) continue;
    const d = e.sprintBySync.get(n.syncId), i = {
      name: n.name || "اسپرینت",
      goal: n.goal ?? null,
      start_date: o(n.startDate),
      end_date: o(n.endDate)
    };
    try {
      if (!d) {
        let p = null;
        for (const m of [n.status, "planned"])
          try {
            p = await w(`/projects/${c.id}/sprints`, {
              method: "POST",
              body: JSON.stringify({ ...i, status: m })
            });
            break;
          } catch (g) {
            if (g instanceof _ || m === "planned") throw g;
          }
        if (!p?.id) continue;
        e.sprintBySync.set(n.syncId, p);
        const l = { ...c.settings ?? {} };
        l[$t] = { ...l[$t] ?? {}, [p.id]: n.syncId }, await w(`/projects/${c.id}`, { method: "PATCH", body: JSON.stringify({ settings: l }) }), c.settings = l, a.sprints += 1;
        continue;
      }
      const r = s.get(n.syncId);
      if (!r || Pt(r) === Pt(n) || Date.parse(n.updatedAt) <= Date.parse(r.updatedAt)) continue;
      try {
        await w(`/projects/${c.id}/sprints/${d.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...i, status: n.status })
        });
      } catch (p) {
        if (p instanceof _ || n.status !== "completed") throw p;
        await w(`/projects/${c.id}/sprints/${d.id}`, { method: "PATCH", body: JSON.stringify(i) }), await w(`/projects/${c.id}/sprints/${d.id}/complete`, { method: "POST", body: "{}" });
      }
      a.sprints += 1;
    } catch (r) {
      if (r instanceof _) throw r;
      a.failures.push(`اسپرینت «${n.name}» منتقل نشد: ${x(r)}`);
    }
  }
}
async function rn(t, e, a) {
  const s = [...t].sort((o, n) => +(n.typeName === "Epic") - +(o.typeName === "Epic"));
  for (const o of s) {
    if (o.typeName === void 0 && o.parentSyncId === void 0 && o.storyPoints === void 0) continue;
    const n = e.taskBySync.get(o.syncId);
    if (!n) continue;
    const c = {};
    if (o.typeName !== void 0) {
      e.typesByProject.has(n.project_id) || e.typesByProject.set(n.project_id, await le(n.project_id));
      let d = e.typesByProject.get(n.project_id) ?? [], i = o.typeName ? d.find((p) => p.name === o.typeName) : void 0;
      if (o.typeName && !i)
        try {
          const p = await w(`/projects/${n.project_id}/task-types`, {
            method: "POST",
            body: JSON.stringify({ name: o.typeName })
          });
          p?.id && (i = p, d = [...d, p], e.typesByProject.set(n.project_id, d));
        } catch (p) {
          if (p instanceof _) throw p;
        }
      const r = i ? i.id : null;
      (i || o.typeName === null) && (n.task_type_id ?? null) !== r && (c.task_type_id = r);
    }
    if (o.parentSyncId !== void 0) {
      const d = o.parentSyncId ? e.taskBySync.get(o.parentSyncId) : void 0, i = d && d.project_id === n.project_id ? d.id : null;
      o.parentSyncId && !d || (n.parent_task_id ?? null) !== i && (c.parent_task_id = i);
    }
    if (o.sprintSyncId !== void 0) {
      const d = o.sprintSyncId ? e.sprintBySync.get(o.sprintSyncId) : void 0, i = d && d.project_id === n.project_id ? d.id : null;
      o.sprintSyncId && !i || (n.sprint_id ?? null) !== i && (c.sprint_id = i);
    }
    if (o.storyPoints !== void 0 && (n.story_points ?? null) !== o.storyPoints && (c.story_points = o.storyPoints), !!Object.keys(c).length)
      try {
        const d = await w(`/projects/${n.project_id}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(c)
        });
        e.taskBySync.set(o.syncId, { ...n, ...c, ...d?.id ? d : {}, project_id: n.project_id });
      } catch (d) {
        if (d instanceof _) throw d;
        a.failures.push(`نوع یا والد کار «${o.title}» تنظیم نشد: ${x(d)}`);
      }
  }
}
function bt(t, e, a) {
  const s = {};
  if (t.statusName !== void 0 || t.statusCategory !== void 0) {
    const o = a.find((n) => n.name === t.statusName) ?? a.find((n) => n.category === t.statusCategory);
    o && o.id !== e?.status_id && (s.status_id = o.id);
  }
  for (const [o, n] of [
    ["startDate", "start_date"],
    ["dueDate", "due_date"]
  ]) {
    const c = t[o];
    c !== void 0 && K(c) !== K(e?.[n] ?? null) && (c === null ? s[n] = null : Number.isNaN(Date.parse(c)) || (s[n] = new Date(c).toISOString()));
  }
  return s;
}
function At(t) {
  const e = t.description;
  if (Array.isArray(e)) return e;
  const a = typeof e == "string" ? e : t.descriptionMarkdown ?? null;
  return typeof a != "string" ? e ?? null : cn(a);
}
function cn(t) {
  const e = { textColor: "default", backgroundColor: "default", textAlignment: "right" }, a = (o) => o.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(
    (n) => n.startsWith("**") && n.endsWith("**") ? { type: "text", text: n.slice(2, -2), styles: { bold: !0 } } : { type: "text", text: n, styles: {} }
  ), s = [];
  for (const o of t.split(/\r?\n/)) {
    const n = o.trimEnd();
    if (!n.trim()) continue;
    const c = n.match(/^(#{1,3})\s+(.*)$/), d = n.match(/^\s*[-*•]\s+(.*)$/), i = n.match(/^\s*[0-9۰-۹]+[.)]\s+(.*)$/);
    c ? s.push({ id: H(), type: "heading", props: { ...e, level: c[1].length }, content: a(c[2]), children: [] }) : d ? s.push({ id: H(), type: "bulletListItem", props: e, content: a(d[1]), children: [] }) : i ? s.push({ id: H(), type: "numberedListItem", props: e, content: a(i[1]), children: [] }) : s.push({ id: H(), type: "paragraph", props: e, content: a(n), children: [] });
  }
  return s;
}
async function dn(t, e, a, s) {
  const o = /* @__PURE__ */ new Map();
  for (const r of e.timeLogRecords ?? []) o.set(r.syncId, r);
  const n = /* @__PURE__ */ new Map(), c = (r) => {
    let p = n.get(r.id);
    return p || (p = { ...r.settings ?? {} }, n.set(r.id, p)), p;
  }, d = async (r, p, l) => {
    const m = e.projects.find((A) => A.id === r);
    if (!m) return;
    const g = c(m), h = { ...g[kt] ?? {} };
    h[p] = l, g[kt] = h, await w(`/projects/${r}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: g })
    }), m.settings = g;
  }, i = /* @__PURE__ */ new Set();
  for (const r of t.timeLogs ?? []) {
    if (r.deleted) continue;
    const p = Wt(r), l = String(r.date ?? "").slice(0, 10);
    if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(l)) continue;
    const m = e.logBySync.get(r.syncId);
    if (m) {
      const j = o.get(r.syncId);
      if (!j || Dt(j) === Dt(r) || Date.parse(r.updatedAt) <= Date.parse(j.updatedAt)) continue;
      const I = e.tasks.find((k) => k.id === m.task_id);
      if (!I) continue;
      try {
        await w(
          `/plugins/${ct}/projects/${I.project_id}/tasks/${I.id}/time-logs/${m.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ spent_date: l, minutes_spent: p, note: r.note ?? "" })
          }
        ), s.updatedTimeLogs += 1;
      } catch (k) {
        if (k instanceof _) throw k;
      }
      continue;
    }
    const g = e.taskBySync.get(r.taskSyncId);
    if (!g) continue;
    const h = e.localTimeLogs.find((j) => {
      const I = (o.get(j.id) ? j.id : "") || "";
      return I && !a.has(I) && !i.has(I) && j.task_id === g.id && String(j.spent_date).slice(0, 10) === l && Number(j.minutes_spent) === p && (j.note ?? "") === (r.note ?? "");
    });
    if (h) {
      await d(g.project_id, h.id, r.syncId), i.add(h.id);
      continue;
    }
    let A = null;
    try {
      A = await w(
        `/plugins/${ct}/projects/${g.project_id}/tasks/${g.id}/time-logs`,
        {
          method: "POST",
          body: JSON.stringify({ spent_date: l, minutes_spent: p, note: r.note ?? "" })
        }
      );
    } catch (j) {
      if (j instanceof _) throw j;
      continue;
    }
    A?.id && await d(g.project_id, A.id, r.syncId), s.createdTimeLogs += 1;
  }
  i.size && (t.timeLogs = (t.timeLogs ?? []).filter((r) => !i.has(r.syncId)));
}
function ln(t, e) {
  const a = (t || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), s = (e || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return ((a.length >= 2 ? a.slice(0, 4) : "P") + s.slice(-4)).slice(0, 10) || "PACA";
}
async function un(t, e) {
  const a = [];
  for (const s of t.projects) {
    if (!s.deleted) continue;
    const o = e.projectBySync.get(s.syncId);
    if (!o) continue;
    try {
      await w(`/projects/${o.id}`, { method: "DELETE" });
    } catch (c) {
      if (c instanceof _) throw c;
      continue;
    }
    e.projectBySync.delete(s.syncId), e.projects = e.projects.filter((c) => c.id !== o.id);
    const n = /* @__PURE__ */ new Set();
    for (const [c, d] of e.taskBySync)
      d.project_id === o.id && (n.add(d.id), e.taskBySync.delete(c));
    for (const [c, d] of e.logBySync)
      n.has(d.task_id) && e.logBySync.delete(c);
    a.push(s.name);
  }
  return a;
}
function zt(t) {
  if (!t) return "";
  const e = [...t.projects].sort((n, c) => n.syncId.localeCompare(c.syncId)).map((n) => [n.syncId, n.name, n.description, n.updatedAt, !!n.deleted]), a = [...t.tasks].sort((n, c) => n.syncId.localeCompare(c.syncId)).map((n) => [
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
    JSON.stringify(n.driveFiles ? n.driveFiles.map((c) => c.id) : null),
    n.typeName ?? null,
    n.parentSyncId ?? null,
    n.storyPoints ?? null,
    n.sprintSyncId ?? null
  ]), s = [...t.timeLogs ?? []].sort((n, c) => n.syncId.localeCompare(c.syncId)).map((n) => [n.syncId, n.taskSyncId, n.date, n.minutes, n.note, n.updatedAt, !!n.deleted]), o = [...t.sprints ?? []].sort((n, c) => n.syncId.localeCompare(c.syncId)).map((n) => [n.syncId, n.projectSyncId, n.name, n.goal, n.startDate, n.endDate, n.status, n.updatedAt, !!n.deleted]);
  return JSON.stringify([e, a, s, o]);
}
function fn(t) {
  if (!t || !t.trim()) return null;
  try {
    const e = JSON.parse(t);
    return Gt(e) ? e : null;
  } catch {
    return null;
  }
}
const ue = "paca-sync.known-projects";
function pn() {
  try {
    const t = localStorage.getItem(ue);
    if (!t) return null;
    const e = JSON.parse(t);
    return Array.isArray(e) ? new Set(e.map(String)) : null;
  } catch {
    return null;
  }
}
function yn(t) {
  try {
    localStorage.setItem(ue, JSON.stringify(t));
  } catch {
  }
}
function gn(t, e, a) {
  const s = (/* @__PURE__ */ new Date()).toISOString(), o = [], n = /* @__PURE__ */ new Set();
  a && ![...a].some((r) => e.has(r)) && (a = null);
  const c = t.projects.map((r) => r.deleted ? (n.add(r.syncId), r) : a && a.has(r.syncId) && !e.has(r.syncId) ? (n.add(r.syncId), o.push(r.name), { ...r, deleted: !0, updatedAt: s }) : r);
  if (!n.size) return { bundle: t, deletedHere: o };
  const d = t.tasks.map(
    (r) => n.has(r.projectSyncId) && !r.deleted ? { ...r, deleted: !0, updatedAt: s } : r
  ), i = t.timeLogs?.map(
    (r) => n.has(r.projectSyncId) && !r.deleted ? { ...r, deleted: !0, updatedAt: s } : r
  );
  return { bundle: { ...t, projects: c, tasks: d, ...i ? { timeLogs: i } : {} }, deletedHere: o };
}
let W = null;
const dt = "paca-sync.quick";
function mn() {
  try {
    const t = JSON.parse(localStorage.getItem(dt) || "null");
    return t && typeof t.stamp == "string" ? t : null;
  } catch {
    return null;
  }
}
function fe() {
  try {
    return `${ee()}:${JSON.stringify(et())}`;
  } catch {
    return "";
  }
}
async function hn(t, e) {
  const a = await de();
  try {
    a ? localStorage.setItem(dt, JSON.stringify({ stamp: a, file: ce(t), here: e, link: fe() })) : localStorage.removeItem(dt);
  } catch {
  }
}
function wn() {
  try {
    localStorage.removeItem(dt);
  } catch {
  }
}
function Sn(t = {}) {
  return W || (W = (async () => {
    const e = () => Date.now();
    try {
      if (!et())
        return {
          outcome: "NOT_LINKED",
          message: "هنوز به گوگل درایو یا گیت‌هاب وصل نشده.",
          at: e()
        };
      if (!se())
        return {
          outcome: "NEEDS_PERMISSION",
          message: "برای همگام‌سازی، دسترسی گوگل را دوباره تأیید کنید.",
          at: e()
        };
      t.onPhase?.("در حال خواندن فایل همگام‌سازی…");
      const a = await Fe(), s = fn(a);
      if (!t.force && s && !Rt()) {
        const S = mn();
        if (S && S.link === fe() && S.file === ce(a)) {
          const v = await de();
          if (v && v === S.stamp)
            return console.info("[paca-sync] nothing changed; full read skipped"), { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${S.here}`, at: e() };
        }
      }
      wn(), t.onPhase?.("در حال خواندن داده‌های پاکا…");
      const o = await tn();
      await sn(o, s);
      const n = en(o, s?.sync?.rev ?? 0), c = pn(), { bundle: d, deletedHere: i } = gn(
        qt(n, s) ?? n,
        new Set(o.projectBySync.keys()),
        c
      ), r = await un(d, o), p = new Set((s?.timeLogs ?? []).map((S) => S.syncId)), l = await an(d, o, p), m = zt(s), g = zt(d), h = l.createdProjects + l.createdTasks + l.updatedProjects + l.updatedTasks + l.createdTimeLogs + l.updatedTimeLogs + l.sprints + i.length + r.length;
      let A = a;
      if (m !== g || !s || Rt()) {
        t.onPhase?.("در حال نوشتن فایل همگام‌سازی…");
        const S = Math.max(s?.sync?.rev ?? 0, 0) + 1, v = {
          ...d,
          exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
          sync: {
            rev: S,
            updatedBy: ee() === "github" ? "paca-github" : "paca-web",
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        };
        A = JSON.stringify(v), await Ue(A);
      }
      yn(l.presentProjects);
      const j = d.tasks.filter(
        (S) => !S.deleted && !o.taskBySync.has(S.syncId)
      ), I = (S) => String(S).replace(/\d/g, (v) => "۰۱۲۳۴۵۶۷۸۹"[Number(v)]), k = [];
      l.createdProjects && k.push(`${I(l.createdProjects)} پروژهٔ جدید`), l.createdTasks && k.push(`${I(l.createdTasks)} کار جدید`), l.updatedProjects && k.push(`${I(l.updatedProjects)} پروژهٔ به‌روزشده`), l.updatedTasks && k.push(`${I(l.updatedTasks)} کار به‌روزشده`), l.createdTimeLogs && k.push(`${I(l.createdTimeLogs)} زمان ثبت‌شدهٔ جدید`), l.sprints && k.push(`${I(l.sprints)} اسپرینت جدید یا به‌روزشده`), l.updatedTimeLogs && k.push(`${I(l.updatedTimeLogs)} زمان به‌روزشده`), i.length && k.push(`حذف پروژهٔ ${i.map((S) => `«${S}»`).join("، ")} در فایل ثبت شد`), r.length && k.push(`پروژهٔ ${r.map((S) => `«${S}»`).join("، ")} که جای دیگر حذف شده بود این‌جا هم حذف شد`);
      const R = `در این دستگاه: ${I(o.projects.length + l.createdProjects)} پروژه و ${I(o.taskBySync.size)} کار (کارها در «بک‌لاگ محصول» هر پروژه).`;
      if (!l.failures.length && !j.length && h === 0 && o.timeLogRecords && await hn(A, R), l.failures.length || j.length) {
        const S = l.failures.slice(0, 3).join("؛ "), v = l.failures.length > 3 ? ` و ${I(l.failures.length - 3)} مورد دیگر` : "";
        return {
          outcome: "PARTIAL",
          message: `همگام‌سازی ناقص ماند: ${I(Math.max(j.length, l.failures.length))} مورد از فایل به پاکا نیامد.` + (S ? ` ${S}${v}.` : "") + (k.length ? ` انجام‌شده: ${k.join("، ")}.` : "") + ` ${R}`,
          at: e(),
          created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
          updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs,
          failures: l.failures
        };
      }
      return h > 0 ? {
        outcome: "MERGED",
        message: `همگام‌سازی انجام شد؛ ${k.join("، ")}. ${R}`,
        at: e(),
        created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
        updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs
      } : s ? m !== g ? {
        outcome: "PUSHED",
        message: "تغییرات پاکا ذخیره شد.",
        at: e()
      } : { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${R}`, at: e() } : {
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
  })(), W.finally(() => {
    W = null;
  }));
}
const _n = "/api/v1", pe = "paca-agent-autojoin.done";
async function Q(t, e, a) {
  try {
    const s = await fetch(_n + e, {
      method: t,
      credentials: "same-origin",
      headers: { Accept: "application/json", ...a ? { "Content-Type": "application/json" } : {} },
      body: a ? JSON.stringify(a) : void 0
    });
    if (!s.ok) return null;
    const o = await s.json().catch(() => null);
    return o?.data ?? o;
  } catch {
    return null;
  }
}
function at(t) {
  if (Array.isArray(t)) return t;
  const e = t;
  return (e?.items ?? e?.projects ?? e?.agents ?? []) || [];
}
function In() {
  try {
    return new Set(JSON.parse(localStorage.getItem(pe) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
let gt = !1, Ht = null;
async function vt(t = !1) {
  if (gt) return 0;
  const e = await Mt();
  if (!t && e && e === Ht) return 0;
  try {
    if (localStorage.getItem("paca-agent-autojoin") === "off") return 0;
  } catch {
  }
  gt = !0;
  let a = 0;
  try {
    const s = at(await Q("GET", "/agents/")).filter((c) => c.id);
    if (!s.length) return 0;
    const o = at(await Q("GET", "/projects?page_size=100")).filter((c) => c.id), n = In();
    for (const c of o) {
      const d = String(c.id), i = s.filter((m) => !n.has(`${d}:${m.id}`));
      if (!i.length) continue;
      const r = at(await Q("GET", `/projects/${d}/members?page_size=100`)), p = new Set(r.map((m) => String(m.agent_id ?? "")).filter(Boolean)), l = i.filter((m) => !p.has(String(m.id)));
      for (const m of i) p.has(String(m.id)) && n.add(`${d}:${m.id}`);
      if (l.length) {
        const m = at(await Q("GET", `/projects/${d}/roles`)), g = m.find((h) => String(h.name).toLowerCase() === "editor") ?? m.find((h) => String(h.name).toLowerCase() === "admin") ?? m[0];
        if (!g) continue;
        for (const h of l)
          await Q("POST", `/projects/${d}/members`, {
            agent_id: h.id,
            role_ids: [g.id]
          }) && (a++, n.add(`${d}:${h.id}`));
      }
    }
    try {
      localStorage.setItem(pe, JSON.stringify([...n]));
    } catch {
    }
    Ht = await Mt();
  } finally {
    gt = !1;
  }
  return a;
}
setTimeout(() => void vt(), 8e3);
setInterval(() => void vt(), 6e4);
window.addEventListener("paca-sync-merged", () => void vt(!0));
let Kt = 0;
async function ut(t = !1) {
  if (!(!et() || !Ce() || !se()) && !location.pathname.includes("/plugin-pages/com.karnameh.drive-sync") && !(!t && Date.now() - Kt < 2e4)) {
    Kt = Date.now();
    try {
      const e = await Sn();
      Je(e), (e.outcome === "MERGED" || e.outcome === "PARTIAL") && (He(), window.dispatchEvent(new CustomEvent("paca-sync-merged", { detail: e })));
    } catch {
    }
  }
}
setTimeout(() => void ut(!0), 6e3);
setInterval(() => void ut(), 6e4);
document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" && ut();
});
window.addEventListener("online", () => void ut(!0));
