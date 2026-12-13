const Wt = "pacaDriveFiles";
function he(t) {
  const e = t?.[Wt];
  if (Array.isArray(e))
    return e.filter(
      (a) => !!a && typeof a == "object" && typeof a.id == "string"
    );
}
function it(t) {
  return Array.isArray(t.driveFiles) ? { [Wt]: t.driveFiles } : {};
}
const we = ["word_count", "price_per_word", "amount"];
function Se(t) {
  const e = {};
  for (const a of we) {
    const s = t?.[a], o = typeof s == "number" ? s : typeof s == "string" && s.trim() !== "" ? Number(s) : NaN;
    Number.isFinite(o) && (e[a] = o);
  }
  return Object.keys(e).length ? e : void 0;
}
function Et(t) {
  return JSON.stringify([t.name ?? "", t.goal ?? null, Y(t.startDate), Y(t.endDate), t.status ?? "planned"]);
}
function Qt(t) {
  if (!t || typeof t != "object") return !1;
  const e = t;
  return e.format === "paca-sync" && Array.isArray(e.projects) && Array.isArray(e.tasks);
}
const Ot = (t) => {
  const e = Date.parse(t ?? "");
  return Number.isNaN(e) ? 0 : e;
}, ht = (t, e) => Ot(t.updatedAt) >= Ot(e.updatedAt) ? { ...e, ...t } : { ...t, ...e };
function Vt(t, e) {
  if (!t) return e;
  if (!e) return t;
  const a = /* @__PURE__ */ new Map();
  for (const o of e.projects) a.set(o.syncId, o);
  for (const o of t.projects) {
    const n = a.get(o.syncId);
    a.set(o.syncId, n ? ht(o, n) : o);
  }
  const s = /* @__PURE__ */ new Map();
  for (const o of e.tasks) s.set(o.syncId, o);
  for (const o of t.tasks) {
    const n = s.get(o.syncId);
    s.set(o.syncId, n ? ht(o, n) : o);
  }
  return {
    // Keep top-level keys Paca does not use (e.g. timeEntries from the offline apps).
    ...e,
    ...t,
    ..._e(t, e),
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
function _e(t, e) {
  const a = {}, s = [
    ["timeEntries", "id"],
    ["timeLogs", "syncId"],
    ["sprints", "syncId"]
  ];
  for (const [o, n] of s) {
    const r = t[o], d = e[o];
    if (!Array.isArray(r) && !Array.isArray(d)) continue;
    const i = /* @__PURE__ */ new Map();
    for (const c of d ?? []) i.set(String(c[n]), c);
    for (const c of r ?? []) {
      const f = i.get(String(c[n]));
      i.set(String(c[n]), f ? ht(c, f) : c);
    }
    a[o] = Array.from(i.values());
  }
  return a;
}
function Z(t) {
  return JSON.stringify([t.name ?? "", t.description ?? ""]);
}
function Dt(t) {
  return JSON.stringify([
    t.title ?? "",
    t.description ?? null,
    t.importance ?? 0,
    t.tags ?? [],
    t.statusName ?? null,
    Y(t.startDate),
    Y(t.dueDate),
    t.fields ?? null,
    t.driveFiles ? t.driveFiles.map((e) => e.id) : null,
    ...t.typeName !== void 0 ? [t.typeName] : [],
    ...t.parentSyncId !== void 0 ? [t.parentSyncId] : [],
    ...t.storyPoints !== void 0 ? [t.storyPoints] : [],
    ...t.sprintSyncId !== void 0 ? ["s:" + (t.sprintSyncId ?? "")] : []
  ]);
}
function Y(t) {
  if (!t) return null;
  const e = Date.parse(t);
  return Number.isNaN(e) ? null : new Date(e).toISOString().slice(0, 10);
}
function xt(t) {
  return JSON.stringify([
    t.taskSyncId ?? "",
    (t.date ?? "").slice(0, 10),
    Zt(t),
    t.note ?? ""
  ]);
}
function Zt(t) {
  const e = Number(t.minutes);
  if (Number.isFinite(e) && e > 0) return Math.round(e);
  const a = Number(t.seconds);
  return Number.isFinite(a) && a > 0 ? Math.max(1, Math.round(a / 60)) : 0;
}
const Ie = "https://api.github.com", je = "paca.sync.github";
function C() {
  try {
    const t = localStorage.getItem(je), e = t ? JSON.parse(t) : null;
    return e && e.repo && e.token ? e : null;
  } catch {
    return null;
  }
}
async function wt(t, e, a = {}) {
  return await fetch(`${Ie}${e}`, {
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
function St(t, e) {
  throw t.status === 401 ? new Error("توکن گیت‌هاب نامعتبر یا منقضی است") : t.status === 403 ? new Error("توکن اجازهٔ دسترسی ندارد (Contents: Read and write لازم است)") : t.status === 404 ? new Error("مخزن پیدا نشد یا توکن به آن دسترسی ندارد") : new Error(`${e}: GitHub ${t.status}`);
}
const Xt = (t) => t.split("/").map(encodeURIComponent).join("/");
function ke(t) {
  const e = new TextEncoder().encode(t);
  let a = "";
  for (let s = 0; s < e.length; s += 32768)
    a += String.fromCharCode(...e.subarray(s, s + 32768));
  return btoa(a);
}
const _t = "paca-sync.json.gz", Nt = () => typeof CompressionStream < "u" && typeof DecompressionStream < "u", te = "paca.sync.github.legacy-etag";
async function $e(t) {
  const e = new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(e).arrayBuffer());
}
async function be(t) {
  const e = new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(e).text();
}
function Ae(t) {
  let e = "";
  for (let a = 0; a < t.length; a += 32768) e += String.fromCharCode(...t.subarray(a, a + 32768));
  return btoa(e);
}
function Te(t) {
  const e = atob(t.replace(/\s/g, "")), a = new Uint8Array(e.length);
  for (let s = 0; s < e.length; s++) a[s] = e.charCodeAt(s);
  return a;
}
async function X(t, e, a) {
  const s = await wt(
    t.token,
    `/repos/${t.repo}/contents/${Xt(e)}?ref=${encodeURIComponent(t.branch || "main")}`,
    a ? { headers: { "If-None-Match": a } } : {}
  );
  if (s.status === 304) return { state: "same" };
  if (s.status === 404) return { state: "missing" };
  s.ok || St(s, "read");
  const o = s.headers.get("ETag") ?? "", n = await s.json();
  if (n.content && n.encoding === "base64") return { state: "new", bytes: Te(n.content), sha: n.sha, etag: o };
  const r = await wt(t.token, `/repos/${t.repo}/git/blobs/${n.sha}`, {
    headers: { Accept: "application/vnd.github.raw+json" }
  });
  return r.ok || St(r, "read"), { state: "new", bytes: new Uint8Array(await r.arrayBuffer()), sha: n.sha, etag: o };
}
let J = null, U = null, E = null, tt = !1, D = null;
const et = (t, e) => `${t.repo}@${t.branch}:${e}`;
function Ne() {
  return !!C() && Nt() && tt;
}
function ve(t) {
  try {
    const e = JSON.parse(localStorage.getItem(te) || "null");
    return e && e.key === et(t, t.path) ? String(e.etag) : null;
  } catch {
    return null;
  }
}
function ee(t, e) {
  try {
    localStorage.setItem(te, JSON.stringify({ key: et(t, t.path), etag: e }));
  } catch {
  }
}
const It = (t) => new TextDecoder().decode(t);
async function ne(t) {
  const e = et(t, t.path), a = U && U.key === e ? U : null, s = await X(t, t.path, a?.etag);
  if (s.state === "same" && a)
    return E = a.sha, a.text;
  if (s.state === "missing")
    return E = null, U = null, "";
  if (s.state !== "new") return ne({ ...t });
  const o = It(s.bytes);
  return U = { key: e, etag: s.etag, sha: s.sha, text: o }, E = s.sha, o;
}
function Ct(t) {
  try {
    const e = JSON.parse(t);
    return Qt(e) ? e : null;
  } catch {
    return null;
  }
}
async function se() {
  const t = C();
  if (!t) throw new Error("unlinked");
  if (!Nt()) return ne(t);
  const e = et(t, _t), a = J && J.key === e ? J : null, s = ve(t), [o, n] = await Promise.all([X(t, _t, a?.etag), X(t, t.path, s)]);
  let r = null;
  if (o.state === "same" && a)
    r = a.text, E = a.sha;
  else if (o.state === "new")
    r = a && a.sha === o.sha ? a.text : await be(o.bytes), J = { key: e, etag: o.etag, sha: o.sha, text: r }, E = o.sha;
  else {
    if (o.state === "same")
      return J = null, se();
    E = null, J = null;
  }
  tt = !1, D = null;
  let d = null;
  if (n.state === "new")
    d = It(n.bytes), D = n.etag;
  else if (n.state === "same" && r === null) {
    const i = await X(t, t.path);
    i.state === "new" && (d = It(i.bytes), D = i.etag);
  }
  if (r === null)
    return (d !== null || n.state !== "missing") && (tt = !0), d ?? "";
  if (d !== null) {
    const i = Ct(r), c = Ct(d);
    if (i && c) {
      const f = Vt(i, c), m = JSON.stringify(f);
      if (m !== r)
        return tt = !0, console.info("[paca-sync] merged the old paca-sync.json written by an older build"), m;
    }
    D && ee(t, D), D = null;
  }
  return r;
}
async function Lt(t, e, a, s) {
  return wt(t.token, `/repos/${t.repo}/contents/${Xt(e)}`, {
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
async function Pe(t) {
  const e = C();
  if (!e) throw new Error("unlinked");
  const a = Nt(), s = a ? _t : e.path, o = a ? Ae(await $e(t)) : ke(t);
  let n = await Lt(e, s, o, E);
  if (n.status === 409 || n.status === 422) {
    const c = await X(e, s);
    E = c.state === "new" ? c.sha : null, n = await Lt(e, s, o, E);
  }
  n.ok || St(n, "write"), E = (await n.json()).content?.sha ?? null;
  const d = et(e, s), i = E ? { key: d, etag: "", sha: E, text: t } : null;
  a ? (J = i, tt = !1, D && ee(e, D), D = null) : U = i;
}
function ae() {
  return C() ? "github" : le() ? "drive" : null;
}
const R = "https://www.googleapis.com/drive/v3", Ee = "https://www.googleapis.com/upload/drive/v3", Bt = "Paca", pt = "paca-sync.json", Jt = "application/vnd.google-apps.folder", G = "paca.sync.token", oe = "paca.sync.link", Oe = "paca.sync.auto", De = "paca.sync.status";
function rt(t, e) {
  try {
    const a = t.getItem(e);
    return a ? JSON.parse(a) : null;
  } catch {
    return null;
  }
}
function ct(t, e, a) {
  try {
    t.setItem(e, JSON.stringify(a));
  } catch {
  }
}
let P = rt(sessionStorage, G) ?? rt(localStorage, G);
function jt() {
  return P && P.value && P.exp - 6e4 > Date.now() ? P.value : null;
}
function ie() {
  return C() ? !0 : !!(P && P.value && P.exp - 6e4 > Date.now()) || ut();
}
const xe = "paca.google.desktop", kt = "paca.google.refresh", Ce = "https://oauth2.googleapis.com/token";
function re() {
  return window.pacaNative;
}
function ce() {
  const t = rt(localStorage, xe);
  return t && t.id && t.secret ? t : null;
}
function Le() {
  return !!(localStorage.getItem(kt) && ce());
}
let de = localStorage.getItem("paca.google.nativeSilent") === "1";
function ut() {
  return Le() || !!re() && de;
}
function Mt(t, e) {
  P = { value: t, exp: Date.now() + Math.max(60, Number(e) || 3600) * 1e3 }, ct(sessionStorage, G, P), ct(localStorage, G, P);
}
let W = null;
function vt() {
  return W || (W = (async () => {
    try {
      const t = localStorage.getItem(kt), e = ce();
      if (t && e) {
        const o = await (await fetch(Ce, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: e.id, client_secret: e.secret, refresh_token: t, grant_type: "refresh_token" })
        })).json().catch(() => ({}));
        return o.access_token ? (Mt(o.access_token, o.expires_in || 3600), !0) : ((o.error === "invalid_grant" || o.error === "invalid_client" || o.error === "unauthorized_client") && localStorage.removeItem(kt), !1);
      }
      const a = re();
      if (a) {
        const s = await a("googleToken", "0").catch(() => "");
        if (s)
          return Mt(s, 3300), !0;
        de = !1, localStorage.removeItem("paca.google.nativeSilent");
      }
      return !1;
    } catch {
      return !1;
    } finally {
      window.setTimeout(() => W = null, 0);
    }
  })(), W);
}
async function Be() {
  const t = jt();
  return t || (ut() && await vt() ? jt() : null);
}
window.setInterval(() => {
  ut() && (!P || P.exp - 5 * 6e4 < Date.now()) && vt();
}, 6e4);
ut() && !jt() && vt();
async function Je() {
  const t = await Be();
  if (t) return t;
  throw new Error("auth");
}
function nt() {
  return C() ? { folderId: "", fileId: "github" } : le();
}
function le() {
  const t = rt(localStorage, oe);
  return t && t.fileId ? t : null;
}
function Me(t) {
  ct(localStorage, oe, t);
}
function Re() {
  try {
    return localStorage.getItem(Oe) !== "false";
  } catch {
    return !0;
  }
}
function Fe(t) {
  ct(localStorage, De, t);
}
async function B(t, e = {}) {
  const a = await Je(), s = await fetch(t, {
    ...e,
    cache: "no-store",
    headers: { ...e.headers ?? {}, Authorization: `Bearer ${a}` }
  });
  if (s.status === 401) {
    P = null;
    try {
      sessionStorage.removeItem(G), localStorage.removeItem(G);
    } catch {
    }
    throw new Error("auth");
  }
  if (!s.ok) throw new Error(`drive ${s.status}`);
  return s;
}
const Ue = (t, e) => `${R}/files?${new URLSearchParams({
  q: t,
  fields: e,
  spaces: "drive",
  pageSize: "10"
}).toString()}`;
async function yt(t, e) {
  return (await (await B(Ue(t, e))).json()).files ?? [];
}
async function ze() {
  const e = (await (await B(`${R}/about?fields=user(emailAddress)`)).json()).user?.emailAddress;
  let s = (await yt(
    `name = '${Bt}' and mimeType = '${Jt}' and 'root' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  s || (s = (await (await B(`${R}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: Bt, mimeType: Jt })
  })).json()).id);
  let n = (await yt(
    `name = '${pt}' and '${s}' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  if (!n) {
    const d = await yt(
      `name = '${pt}' and 'root' in parents and trashed = false`,
      "files(id)"
    );
    d[0] && (await B(
      `${R}/files/${d[0].id}?addParents=${s}&removeParents=root&fields=id`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      }
    ), n = d[0].id);
  }
  n || (n = (await (await B(`${R}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: pt,
      parents: [s],
      mimeType: "application/json"
    })
  })).json()).id);
  const r = { folderId: s, fileId: n, email: e };
  return Me(r), r;
}
function Rt() {
  return C() ? Ne() : !1;
}
let M = null;
async function Ft(t) {
  const e = await (await B(`${R}/files/${t}?fields=md5Checksum,size`)).json();
  if (e.md5Checksum && M && M.fileId === t && M.md5 === e.md5Checksum)
    return M.text;
  const s = await (await B(`${R}/files/${t}?alt=media`)).text();
  return M = e.md5Checksum ? { fileId: t, md5: e.md5Checksum, text: s } : null, s;
}
async function He() {
  if (C()) return se();
  const t = nt();
  if (!t) throw new Error("unlinked");
  try {
    return await Ft(t.fileId);
  } catch (e) {
    if (String(e?.message).includes("404")) {
      const a = await ze();
      return await Ft(a.fileId);
    }
    throw e;
  }
}
async function Ke(t) {
  if (C()) return Pe(t);
  const e = nt();
  if (!e) throw new Error("unlinked");
  const a = await B(
    `${Ee}/files/${e.fileId}?uploadType=media&fields=id,md5Checksum`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: t
    }
  );
  try {
    const s = await a.json();
    M = s.md5Checksum ? { fileId: e.fileId, md5: s.md5Checksum, text: t } : null;
  } catch {
    M = null;
  }
}
let at = null;
function Ye() {
  if (at) return at;
  const t = [document.getElementById("root"), document.getElementById("app"), document.body.firstElementChild];
  for (const e of t) {
    if (!e) continue;
    const a = Object.keys(e).find((n) => n.startsWith("__reactContainer$"));
    if (!a) continue;
    let s = [e[a]], o = 0;
    for (; s.length && o < 2e4; ) {
      const n = s.pop();
      if (o += 1, !n) continue;
      const r = n.memoizedProps?.client;
      if (r && typeof r.invalidateQueries == "function")
        return at = r, at;
      n.sibling && s.push(n.sibling), n.child && s.push(n.child), s.length > 5e3 && (s = s.slice(-5e3));
    }
  }
  return null;
}
function Ge() {
  try {
    const t = Ye();
    t && t.invalidateQueries();
  } catch {
  }
  try {
    document.dispatchEvent(new Event("visibilitychange")), window.dispatchEvent(new Event("focus"));
  } catch {
  }
}
async function Ut() {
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
function ue(t) {
  let e = 2166136261, a = 0;
  for (let s = 0; s < t.length; s += 1) {
    const o = t.charCodeAt(s);
    e = Math.imul(e ^ o, 16777619), a = Math.imul(a, 31) + o | 0;
  }
  return `${t.length}:${(e >>> 0).toString(36)}:${(a >>> 0).toString(36)}`;
}
const qe = [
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
async function fe() {
  const t = globalThis;
  if (!t.__pacaDb || !t.__pacaPg?.run || t.__pacaPgClosed) return null;
  try {
    return await t.__pacaPg.run(async () => {
      const e = [];
      for (const a of qe) {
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
const We = "/api/v1", v = "pacaSyncId", z = "pacaSyncSeen", H = "pacaSyncUpdatedAt", $t = "pacaSyncTimeLogs", bt = "pacaSyncSprints", dt = "com.paca.time-logging";
class _ extends Error {
}
async function pe(t) {
  try {
    const e = await S(`/projects/${t}/task-types`);
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
async function Qe(t) {
  const e = [];
  let a = null;
  try {
    for (let s = 0; s < 20; s += 1) {
      const o = new URLSearchParams({ page_size: "100" });
      a && o.set("cursor", a);
      const n = await S(`/projects/${t}/sprints?${o.toString()}`);
      if (Array.isArray(n)) return n;
      if (e.push(...n.items ?? []), a = n.next_cursor ?? null, !a) break;
    }
  } catch (s) {
    if (s instanceof _) throw s;
  }
  return e;
}
const zt = 45e3;
async function S(t, e) {
  const a = fetch(`${We}${t}`, {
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
        () => r(new Error(`پاکا به درخواست ${t.split("?")[0]} پس از ${zt / 1e3} ثانیه جواب نداد`)),
        zt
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
  const o = await s.json();
  return o?.data ?? o;
}
async function Ve() {
  const t = [];
  let e = 1;
  for (; ; ) {
    const a = await S(
      `/projects?page=${e}&page_size=100`
    ), s = a.items ?? [];
    t.push(...s);
    const o = typeof a.total == "number" ? a.total : t.length;
    if (s.length === 0 || t.length >= o || e > 50) break;
    e += 1;
  }
  return t;
}
let gt = !0;
async function Ze(t) {
  try {
    return await Ht(t, gt);
  } catch (e) {
    if (!gt || e instanceof _) throw e;
    return gt = !1, Ht(t, !1);
  }
}
async function Ht(t, e) {
  const a = [];
  let s = null;
  for (; ; ) {
    const o = new URLSearchParams({ page_size: "200" });
    e && o.set("include", "assignees"), s && o.set("cursor", s);
    const n = await S(
      `/projects/${t}/tasks?${o.toString()}`
    );
    if (a.push(...n.items ?? []), s = n.next_cursor ?? null, !s) break;
  }
  return a;
}
async function Xe(t) {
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
async function tn(t) {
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
const Kt = (t) => t && (t.full_name || t.agent_name || t.username) || "";
async function en(t, e) {
  const a = await nn(t);
  if (a) return a;
  const s = [];
  for (const o of e)
    try {
      const n = await S(
        `/plugins/${dt}/projects/${t}/tasks/${o}/time-logs`
      );
      s.push(...Array.isArray(n) ? n : n?.logs ?? []);
    } catch (n) {
      if (n instanceof _) throw n;
      return null;
    }
  return s;
}
async function nn(t) {
  const e = [];
  for (let a = 1; a <= 200; a += 1) {
    let s;
    try {
      s = await S(
        `/plugins/${dt}/projects/${t}/time-logs?page_size=100&page=${a}`
      );
    } catch (r) {
      if (r instanceof _) throw r;
      return null;
    }
    const o = Array.isArray(s) ? s : s?.logs ?? [];
    e.push(...o);
    const n = Array.isArray(s) ? e.length : s?.total ?? e.length;
    if (o.length === 0 || e.length >= n || Array.isArray(s)) break;
  }
  return e;
}
function K() {
  return typeof crypto < "u" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
async function sn(t) {
  const e = await Ve(), a = [], s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  let d = [], i = !1;
  for (let u = 0; u < e.length; u += 1) {
    const p = e[u].id, y = await Ze(p);
    if (a.push(...y), s.set(p, await Xe(p)), o.set(p, await pe(p)), n.set(p, await Qe(p)), d) {
      const j = y.length ? await en(p, y.map((N) => N.id)) : [];
      j === null ? d = null : y.length && (i = !0, d.push(...j), j.length && r.set(p, await tn(p)));
    }
    t?.(u + 1, e.length);
  }
  const c = [], f = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), l = (/* @__PURE__ */ new Date()).toISOString();
  for (const u of e) {
    const p = { ...u.settings ?? {} }, y = Z({
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: u.created_at
    });
    let j = !1, N = typeof p[v] == "string" ? p[v] : "";
    N || (N = K(), p[v] = N, j = !0);
    const b = typeof p[z] == "string" ? p[z] : null;
    let O;
    b === null ? (p[z] = y, p[H] = u.created_at, O = u.created_at, j = !0) : b !== y ? (p[z] = y, p[H] = l, O = l, j = !0) : O = typeof p[H] == "string" ? p[H] : u.created_at, j && (await S(`/projects/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: p })
    }), u.settings = p), m.set(u.id, N), f.set(N, u), c.push({
      syncId: N,
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: O
    });
  }
  const g = [], h = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
  for (const u of e) {
    const p = u.settings?.[bt] ?? {};
    for (const y of n.get(u.id) ?? []) {
      const j = typeof p[y.id] == "string" ? p[y.id] : y.id;
      A.set(y.id, j), h.set(j, y), g.push({
        syncId: j,
        projectSyncId: m.get(u.id) ?? "",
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
  const I = [], $ = /* @__PURE__ */ new Map();
  for (const u of a) {
    const p = { ...u.custom_fields ?? {} };
    let y = typeof p[v] == "string" ? p[v] : "";
    if (!y) {
      y = K();
      const F = await S(
        `/projects/${u.project_id}/tasks/${u.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            custom_fields: { ...p, [v]: y }
          })
        }
      );
      F?.updated_at && (u.updated_at = F.updated_at);
    }
    $.set(y, u);
    const j = (s.get(u.project_id) ?? []).find(
      (F) => F.id === u.status_id
    ), N = (u.assignees ?? []).map(Kt).filter(Boolean), b = {
      syncId: y,
      projectSyncId: m.get(u.project_id) ?? "",
      title: u.title,
      description: u.description ?? null,
      importance: u.importance ?? 0,
      tags: u.tags ?? [],
      createdAt: u.created_at,
      updatedAt: u.updated_at ?? u.created_at,
      startDate: u.start_date ?? null,
      dueDate: u.due_date ?? null
    }, O = Se(u.custom_fields);
    O && (b.fields = O);
    const q = he(u.custom_fields);
    q && (b.driveFiles = q), j && (b.statusName = j.name, b.statusCategory = j.category), u.assignees && (b.assignee = N[0] ?? null, b.assignees = N);
    const st = (o.get(u.project_id) ?? []).find((F) => F.id === u.task_type_id);
    b.typeName = st ? st.name : null, b.storyPoints = typeof u.story_points == "number" ? u.story_points : null, b.sprintSyncId = u.sprint_id ? A.get(u.sprint_id) ?? null : null, I.push(b);
  }
  {
    const u = /* @__PURE__ */ new Map();
    for (const [p, y] of $) u.set(y.id, p);
    a.forEach((p, y) => {
      const j = I[y];
      j.parentSyncId = p.parent_task_id ? u.get(p.parent_task_id) ?? null : null;
    });
  }
  const k = new Map(a.map((u) => [u.id, u])), T = new Map(e.map((u) => [u.id, u])), L = /* @__PURE__ */ new Map();
  let w = null;
  if (d && i) {
    w = [];
    for (const p of d) {
      const y = k.get(p.task_id);
      if (!y) continue;
      const N = T.get(y.project_id)?.settings?.[$t] ?? {}, b = typeof N[p.id] == "string" ? N[p.id] : p.id;
      L.set(b, p);
      const O = Number(p.minutes_spent) || 0, q = (r.get(y.project_id) ?? []).find(
        (st) => st.id === p.member_id
      );
      w.push({
        syncId: b,
        taskSyncId: String(y.custom_fields?.[v] ?? ""),
        projectSyncId: m.get(y.project_id) ?? "",
        date: String(p.spent_date ?? "").slice(0, 10),
        minutes: O,
        seconds: O * 60,
        note: p.note ?? "",
        ...q ? { member: Kt(q) } : {},
        createdAt: p.created_at,
        updatedAt: p.updated_at || p.created_at
      });
    }
    const u = /* @__PURE__ */ new Map();
    for (const [p, y] of $) u.set(y.id, p);
    for (const p of w)
      if (!p.taskSyncId) {
        const y = L.get(p.syncId);
        p.taskSyncId = (y && u.get(y.task_id)) ?? "";
      }
  }
  return {
    projects: e,
    tasks: a,
    projectRecords: c,
    taskRecords: I,
    projectBySync: f,
    taskBySync: $,
    statusesByProject: s,
    typesByProject: o,
    sprintRecords: g,
    sprintBySync: h,
    timeLogRecords: w,
    logBySync: L,
    localTimeLogs: d ?? []
  };
}
function an(t, e) {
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
async function on(t, e, a) {
  const s = {
    title: e.title || "(بدون عنوان)",
    custom_fields: { ...it(e), [v]: e.syncId }
  };
  try {
    return await S(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        ...s,
        custom_fields: { ...e.fields ?? {}, ...it(e), [v]: e.syncId },
        description: Tt(e) ?? void 0,
        importance: e.importance ?? 0,
        tags: e.tags ?? [],
        ...At(e, null, a)
      })
    });
  } catch (o) {
    if (o instanceof _) throw o;
    const n = await S(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify(s)
    }).catch((d) => {
      throw d instanceof _ ? d : new Error(`${x(o)} / ${x(d)}`);
    }), r = [
      { description: Tt(e) ?? void 0 },
      { importance: e.importance ?? 0 },
      { tags: e.tags ?? [] },
      ...e.fields ? [{ custom_fields: { ...e.fields, ...it(e), [v]: e.syncId } }] : [],
      ...Object.entries(At(e, null, a)).map(([d, i]) => ({ [d]: i }))
    ];
    for (const d of r)
      try {
        await S(`/projects/${t}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(d)
        });
      } catch (i) {
        if (i instanceof _) throw i;
      }
    return n;
  }
}
async function rn(t, e) {
  if (!e) return 0;
  const a = new Set(e.projects.map((n) => n.syncId)), s = (n) => (n || "").replace(/\s+/g, " ").trim();
  let o = 0;
  for (const n of e.projects) {
    if (n.deleted || t.projectBySync.has(n.syncId)) continue;
    const r = t.projectRecords.filter(
      (m) => !a.has(m.syncId) && s(m.name) === s(n.name)
    );
    if (r.length !== 1) continue;
    const d = r[0], i = t.projectBySync.get(d.syncId);
    if (!i) continue;
    const c = { ...i.settings ?? {}, [v]: n.syncId };
    await S(`/projects/${i.id}`, { method: "PATCH", body: JSON.stringify({ settings: c }) }), i.settings = c;
    const f = d.syncId;
    t.projectBySync.delete(f), t.projectBySync.set(n.syncId, i), d.syncId = n.syncId;
    for (const m of t.taskRecords) m.projectSyncId === f && (m.projectSyncId = n.syncId);
    for (const m of t.timeLogRecords ?? []) m.projectSyncId === f && (m.projectSyncId = n.syncId);
    o += 1;
  }
  return o;
}
async function cn(t, e, a = /* @__PURE__ */ new Set()) {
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
  const r = /* @__PURE__ */ new Map();
  for (const i of t.projects) {
    const c = e.projectBySync.get(i.syncId);
    if (i.deleted) continue;
    if (!c) {
      let l;
      try {
        l = await S("/projects", {
          method: "POST",
          body: JSON.stringify({
            name: i.name,
            description: i.description ?? "",
            task_id_prefix: pn(i.name, i.syncId),
            settings: {
              [v]: i.syncId,
              [z]: Z(i),
              [H]: i.updatedAt
            }
          })
        });
      } catch (g) {
        if (g instanceof _) throw g;
        s.failures.push(`پروژهٔ «${i.name}» ساخته نشد: ${x(g)}`);
        continue;
      }
      r.set(i.syncId, l.id), e.projectBySync.has(i.syncId) || e.projectBySync.set(i.syncId, l), s.presentProjects.push(i.syncId), s.createdProjects += 1;
      continue;
    }
    r.set(i.syncId, c.id), s.presentProjects.push(i.syncId);
    const f = o.get(i.syncId);
    if (!f || Z(f) === Z(i) || Date.parse(i.updatedAt) <= Date.parse(f.updatedAt)) continue;
    const m = { ...c.settings ?? {} };
    m[v] = i.syncId, m[z] = Z(i), m[H] = i.updatedAt;
    try {
      await S(`/projects/${c.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: i.name,
          description: i.description ?? "",
          settings: m
        })
      }), s.updatedProjects += 1;
    } catch (l) {
      if (l instanceof _) throw l;
      s.failures.push(`پروژهٔ «${i.name}» به‌روز نشد: ${x(l)}`);
    }
  }
  const d = [];
  for (const i of t.tasks) {
    const c = e.taskBySync.get(i.syncId);
    if (!c && i.deleted) continue;
    if (!c) {
      const g = r.get(i.projectSyncId);
      if (!g) {
        const h = t.projects.find((A) => A.syncId === i.projectSyncId);
        s.failures.push(
          h ? `کار «${i.title}» منتقل نشد: پروژهٔ «${h.name}» در این دستگاه ساخته نشد` : `کار «${i.title}» منتقل نشد: پروژهٔ آن در فایل همگام‌سازی نیست`
        );
        continue;
      }
      try {
        const h = await on(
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
    const f = n.get(i.syncId);
    if (!f || Dt(f) === Dt(i) || Date.parse(i.updatedAt) <= Date.parse(f.updatedAt)) continue;
    d.push(i);
    const m = { ...c.custom_fields ?? {} }, l = (g) => S(`/projects/${c.project_id}/tasks/${c.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: i.title,
        description: Tt(i) ?? void 0,
        importance: i.importance ?? 0,
        tags: i.tags ?? [],
        custom_fields: { ...m, ...g ? i.fields ?? {} : {}, ...it(i), [v]: i.syncId },
        ...At(i, c, e.statusesByProject.get(c.project_id) ?? [])
      })
    });
    try {
      try {
        await l(!0);
      } catch (g) {
        if (g instanceof _ || !i.fields) throw g;
        await l(!1);
      }
      s.updatedTasks += 1;
    } catch (g) {
      if (g instanceof _) throw g;
      s.failures.push(`کار «${i.title}» به‌روز نشد: ${x(g)}`);
    }
  }
  if (await dn(t, e, s), await ln(d, e, s), e.timeLogRecords && Array.isArray(t.timeLogs))
    try {
      await fn(t, e, a, s);
    } catch (i) {
      if (i instanceof _) throw i;
      s.failures.push(`زمان‌های ثبت‌شده منتقل نشدند: ${x(i)}`);
    }
  return s;
}
async function dn(t, e, a) {
  if (!Array.isArray(t.sprints)) return;
  const s = new Map(e.sprintRecords.map((n) => [n.syncId, n])), o = (n) => n && !Number.isNaN(Date.parse(n)) ? new Date(n).toISOString() : null;
  for (const n of t.sprints) {
    if (n.deleted) continue;
    const r = e.projectBySync.get(n.projectSyncId);
    if (!r) continue;
    const d = e.sprintBySync.get(n.syncId), i = {
      name: n.name || "اسپرینت",
      goal: n.goal ?? null,
      start_date: o(n.startDate),
      end_date: o(n.endDate)
    };
    try {
      if (!d) {
        let f = null;
        for (const l of [n.status, "planned"])
          try {
            f = await S(`/projects/${r.id}/sprints`, {
              method: "POST",
              body: JSON.stringify({ ...i, status: l })
            });
            break;
          } catch (g) {
            if (g instanceof _ || l === "planned") throw g;
          }
        if (!f?.id) continue;
        e.sprintBySync.set(n.syncId, f);
        const m = { ...r.settings ?? {} };
        m[bt] = { ...m[bt] ?? {}, [f.id]: n.syncId }, await S(`/projects/${r.id}`, { method: "PATCH", body: JSON.stringify({ settings: m }) }), r.settings = m, a.sprints += 1;
        continue;
      }
      const c = s.get(n.syncId);
      if (!c || Et(c) === Et(n) || Date.parse(n.updatedAt) <= Date.parse(c.updatedAt)) continue;
      try {
        await S(`/projects/${r.id}/sprints/${d.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...i, status: n.status })
        });
      } catch (f) {
        if (f instanceof _ || n.status !== "completed") throw f;
        await S(`/projects/${r.id}/sprints/${d.id}`, { method: "PATCH", body: JSON.stringify(i) }), await S(`/projects/${r.id}/sprints/${d.id}/complete`, { method: "POST", body: "{}" });
      }
      a.sprints += 1;
    } catch (c) {
      if (c instanceof _) throw c;
      a.failures.push(`اسپرینت «${n.name}» منتقل نشد: ${x(c)}`);
    }
  }
}
async function ln(t, e, a) {
  const s = [...t].sort((o, n) => +(n.typeName === "Epic") - +(o.typeName === "Epic"));
  for (const o of s) {
    if (o.typeName === void 0 && o.parentSyncId === void 0 && o.storyPoints === void 0) continue;
    const n = e.taskBySync.get(o.syncId);
    if (!n) continue;
    const r = {};
    if (o.typeName !== void 0) {
      e.typesByProject.has(n.project_id) || e.typesByProject.set(n.project_id, await pe(n.project_id));
      let d = e.typesByProject.get(n.project_id) ?? [], i = o.typeName ? d.find((f) => f.name === o.typeName) : void 0;
      if (o.typeName && !i)
        try {
          const f = await S(`/projects/${n.project_id}/task-types`, {
            method: "POST",
            body: JSON.stringify({ name: o.typeName })
          });
          f?.id && (i = f, d = [...d, f], e.typesByProject.set(n.project_id, d));
        } catch (f) {
          if (f instanceof _) throw f;
        }
      const c = i ? i.id : null;
      (i || o.typeName === null) && (n.task_type_id ?? null) !== c && (r.task_type_id = c);
    }
    if (o.parentSyncId !== void 0) {
      const d = o.parentSyncId ? e.taskBySync.get(o.parentSyncId) : void 0, i = d && d.project_id === n.project_id ? d.id : null;
      o.parentSyncId && !d || (n.parent_task_id ?? null) !== i && (r.parent_task_id = i);
    }
    if (o.sprintSyncId !== void 0) {
      const d = o.sprintSyncId ? e.sprintBySync.get(o.sprintSyncId) : void 0, i = d && d.project_id === n.project_id ? d.id : null;
      o.sprintSyncId && !i || (n.sprint_id ?? null) !== i && (r.sprint_id = i);
    }
    if (o.storyPoints !== void 0 && (n.story_points ?? null) !== o.storyPoints && (r.story_points = o.storyPoints), !!Object.keys(r).length)
      try {
        const d = await S(`/projects/${n.project_id}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(r)
        });
        e.taskBySync.set(o.syncId, { ...n, ...r, ...d?.id ? d : {}, project_id: n.project_id });
      } catch (d) {
        if (d instanceof _) throw d;
        a.failures.push(`نوع یا والد کار «${o.title}» تنظیم نشد: ${x(d)}`);
      }
  }
}
function At(t, e, a) {
  const s = {};
  if (t.statusName !== void 0 || t.statusCategory !== void 0) {
    const o = a.find((n) => n.name === t.statusName) ?? a.find((n) => n.category === t.statusCategory);
    o && o.id !== e?.status_id && (s.status_id = o.id);
  }
  for (const [o, n] of [
    ["startDate", "start_date"],
    ["dueDate", "due_date"]
  ]) {
    const r = t[o];
    r !== void 0 && Y(r) !== Y(e?.[n] ?? null) && (r === null ? s[n] = null : Number.isNaN(Date.parse(r)) || (s[n] = new Date(r).toISOString()));
  }
  return s;
}
function Tt(t) {
  const e = t.description;
  if (Array.isArray(e)) return e;
  const a = typeof e == "string" ? e : t.descriptionMarkdown ?? null;
  return typeof a != "string" ? e ?? null : un(a);
}
function un(t) {
  const e = { textColor: "default", backgroundColor: "default", textAlignment: "right" }, a = (o) => o.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(
    (n) => n.startsWith("**") && n.endsWith("**") ? { type: "text", text: n.slice(2, -2), styles: { bold: !0 } } : { type: "text", text: n, styles: {} }
  ), s = [];
  for (const o of t.split(/\r?\n/)) {
    const n = o.trimEnd();
    if (!n.trim()) continue;
    const r = n.match(/^(#{1,3})\s+(.*)$/), d = n.match(/^\s*[-*•]\s+(.*)$/), i = n.match(/^\s*[0-9۰-۹]+[.)]\s+(.*)$/);
    r ? s.push({ id: K(), type: "heading", props: { ...e, level: r[1].length }, content: a(r[2]), children: [] }) : d ? s.push({ id: K(), type: "bulletListItem", props: e, content: a(d[1]), children: [] }) : i ? s.push({ id: K(), type: "numberedListItem", props: e, content: a(i[1]), children: [] }) : s.push({ id: K(), type: "paragraph", props: e, content: a(n), children: [] });
  }
  return s;
}
async function fn(t, e, a, s) {
  const o = /* @__PURE__ */ new Map();
  for (const c of e.timeLogRecords ?? []) o.set(c.syncId, c);
  const n = /* @__PURE__ */ new Map(), r = (c) => {
    let f = n.get(c.id);
    return f || (f = { ...c.settings ?? {} }, n.set(c.id, f)), f;
  }, d = async (c, f, m) => {
    const l = e.projects.find((A) => A.id === c);
    if (!l) return;
    const g = r(l), h = { ...g[$t] ?? {} };
    h[f] = m, g[$t] = h, await S(`/projects/${c}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: g })
    }), l.settings = g;
  }, i = /* @__PURE__ */ new Set();
  for (const c of t.timeLogs ?? []) {
    if (c.deleted) continue;
    const f = Zt(c), m = String(c.date ?? "").slice(0, 10);
    if (!f || !/^\d{4}-\d{2}-\d{2}$/.test(m)) continue;
    const l = e.logBySync.get(c.syncId);
    if (l) {
      const I = o.get(c.syncId);
      if (!I || xt(I) === xt(c) || Date.parse(c.updatedAt) <= Date.parse(I.updatedAt)) continue;
      const $ = e.tasks.find((k) => k.id === l.task_id);
      if (!$) continue;
      try {
        await S(
          `/plugins/${dt}/projects/${$.project_id}/tasks/${$.id}/time-logs/${l.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ spent_date: m, minutes_spent: f, note: c.note ?? "" })
          }
        ), s.updatedTimeLogs += 1;
      } catch (k) {
        if (k instanceof _) throw k;
      }
      continue;
    }
    const g = e.taskBySync.get(c.taskSyncId);
    if (!g) continue;
    const h = e.localTimeLogs.find((I) => {
      const $ = (o.get(I.id) ? I.id : "") || "";
      return $ && !a.has($) && !i.has($) && I.task_id === g.id && String(I.spent_date).slice(0, 10) === m && Number(I.minutes_spent) === f && (I.note ?? "") === (c.note ?? "");
    });
    if (h) {
      await d(g.project_id, h.id, c.syncId), i.add(h.id);
      continue;
    }
    let A = null;
    try {
      A = await S(
        `/plugins/${dt}/projects/${g.project_id}/tasks/${g.id}/time-logs`,
        {
          method: "POST",
          body: JSON.stringify({ spent_date: m, minutes_spent: f, note: c.note ?? "" })
        }
      );
    } catch (I) {
      if (I instanceof _) throw I;
      continue;
    }
    A?.id && await d(g.project_id, A.id, c.syncId), s.createdTimeLogs += 1;
  }
  i.size && (t.timeLogs = (t.timeLogs ?? []).filter((c) => !i.has(c.syncId)));
}
function pn(t, e) {
  const a = (t || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), s = (e || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return ((a.length >= 2 ? a.slice(0, 4) : "P") + s.slice(-4)).slice(0, 10) || "PACA";
}
async function yn(t, e) {
  const a = [];
  for (const s of t.projects) {
    if (!s.deleted) continue;
    const o = e.projectBySync.get(s.syncId);
    if (!o) continue;
    try {
      await S(`/projects/${o.id}`, { method: "DELETE" });
    } catch (r) {
      if (r instanceof _) throw r;
      continue;
    }
    e.projectBySync.delete(s.syncId), e.projects = e.projects.filter((r) => r.id !== o.id);
    const n = /* @__PURE__ */ new Set();
    for (const [r, d] of e.taskBySync)
      d.project_id === o.id && (n.add(d.id), e.taskBySync.delete(r));
    for (const [r, d] of e.logBySync)
      n.has(d.task_id) && e.logBySync.delete(r);
    a.push(s.name);
  }
  return a;
}
function Yt(t) {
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
  ]), s = [...t.timeLogs ?? []].sort((n, r) => n.syncId.localeCompare(r.syncId)).map((n) => [n.syncId, n.taskSyncId, n.date, n.minutes, n.note, n.updatedAt, !!n.deleted]), o = [...t.sprints ?? []].sort((n, r) => n.syncId.localeCompare(r.syncId)).map((n) => [n.syncId, n.projectSyncId, n.name, n.goal, n.startDate, n.endDate, n.status, n.updatedAt, !!n.deleted]);
  return JSON.stringify([e, a, s, o]);
}
function gn(t) {
  if (!t || !t.trim()) return null;
  try {
    const e = JSON.parse(t);
    return Qt(e) ? e : null;
  } catch {
    return null;
  }
}
const ye = "paca-sync.known-projects";
function mn() {
  try {
    const t = localStorage.getItem(ye);
    if (!t) return null;
    const e = JSON.parse(t);
    return Array.isArray(e) ? new Set(e.map(String)) : null;
  } catch {
    return null;
  }
}
function hn(t) {
  try {
    localStorage.setItem(ye, JSON.stringify(t));
  } catch {
  }
}
function wn(t, e, a) {
  const s = (/* @__PURE__ */ new Date()).toISOString(), o = [], n = /* @__PURE__ */ new Set();
  a && ![...a].some((c) => e.has(c)) && (a = null);
  const r = t.projects.map((c) => c.deleted ? (n.add(c.syncId), c) : a && a.has(c.syncId) && !e.has(c.syncId) ? (n.add(c.syncId), o.push(c.name), { ...c, deleted: !0, updatedAt: s }) : c);
  if (!n.size) return { bundle: t, deletedHere: o };
  const d = t.tasks.map(
    (c) => n.has(c.projectSyncId) && !c.deleted ? { ...c, deleted: !0, updatedAt: s } : c
  ), i = t.timeLogs?.map(
    (c) => n.has(c.projectSyncId) && !c.deleted ? { ...c, deleted: !0, updatedAt: s } : c
  );
  return { bundle: { ...t, projects: r, tasks: d, ...i ? { timeLogs: i } : {} }, deletedHere: o };
}
let Q = null;
const lt = "paca-sync.quick";
function Sn() {
  try {
    const t = JSON.parse(localStorage.getItem(lt) || "null");
    return t && typeof t.stamp == "string" ? t : null;
  } catch {
    return null;
  }
}
function ge() {
  try {
    return `${ae()}:${JSON.stringify(nt())}`;
  } catch {
    return "";
  }
}
async function _n(t, e) {
  const a = await fe();
  try {
    a ? localStorage.setItem(lt, JSON.stringify({ stamp: a, file: ue(t), here: e, link: ge() })) : localStorage.removeItem(lt);
  } catch {
  }
}
function In() {
  try {
    localStorage.removeItem(lt);
  } catch {
  }
}
function jn(t = {}) {
  return Q || (Q = (async () => {
    const e = () => Date.now();
    try {
      if (!nt())
        return {
          outcome: "NOT_LINKED",
          message: "هنوز به گوگل درایو یا گیت‌هاب وصل نشده.",
          at: e()
        };
      if (!ie())
        return {
          outcome: "NEEDS_PERMISSION",
          message: "برای همگام‌سازی، دسترسی گوگل را دوباره تأیید کنید.",
          at: e()
        };
      t.onPhase?.("در حال خواندن فایل همگام‌سازی…");
      const a = await He(), s = gn(a);
      if (!t.force && s && !Rt()) {
        const w = Sn();
        if (w && w.link === ge() && w.file === ue(a)) {
          const u = await fe();
          if (u && u === w.stamp)
            return console.info("[paca-sync] nothing changed; full read skipped"), { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${w.here}`, at: e() };
        }
      }
      In(), t.onPhase?.("در حال خواندن داده‌های پاکا…");
      const o = Date.now(), n = await sn(
        (w, u) => t.onPhase?.(`در حال خواندن داده‌های پاکا… (${w} از ${u} پروژه)`)
      );
      console.info(`[paca-sync] read Paca in ${Date.now() - o} ms`), await rn(n, s);
      const r = an(n, s?.sync?.rev ?? 0), d = mn(), { bundle: i, deletedHere: c } = wn(
        Vt(r, s) ?? r,
        new Set(n.projectBySync.keys()),
        d
      ), f = await yn(i, n), m = new Set((s?.timeLogs ?? []).map((w) => w.syncId)), l = await cn(i, n, m), g = Yt(s), h = Yt(i), A = l.createdProjects + l.createdTasks + l.updatedProjects + l.updatedTasks + l.createdTimeLogs + l.updatedTimeLogs + l.sprints + c.length + f.length;
      let I = a;
      if (g !== h || !s || Rt()) {
        t.onPhase?.("در حال نوشتن فایل همگام‌سازی…");
        const w = Math.max(s?.sync?.rev ?? 0, 0) + 1, u = {
          ...i,
          exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
          sync: {
            rev: w,
            updatedBy: ae() === "github" ? "paca-github" : "paca-web",
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        };
        I = JSON.stringify(u), await Ke(I);
      }
      hn(l.presentProjects);
      const $ = i.tasks.filter(
        (w) => !w.deleted && !n.taskBySync.has(w.syncId)
      ), k = (w) => String(w).replace(/\d/g, (u) => "۰۱۲۳۴۵۶۷۸۹"[Number(u)]), T = [];
      l.createdProjects && T.push(`${k(l.createdProjects)} پروژهٔ جدید`), l.createdTasks && T.push(`${k(l.createdTasks)} کار جدید`), l.updatedProjects && T.push(`${k(l.updatedProjects)} پروژهٔ به‌روزشده`), l.updatedTasks && T.push(`${k(l.updatedTasks)} کار به‌روزشده`), l.createdTimeLogs && T.push(`${k(l.createdTimeLogs)} زمان ثبت‌شدهٔ جدید`), l.sprints && T.push(`${k(l.sprints)} اسپرینت جدید یا به‌روزشده`), l.updatedTimeLogs && T.push(`${k(l.updatedTimeLogs)} زمان به‌روزشده`), c.length && T.push(`حذف پروژهٔ ${c.map((w) => `«${w}»`).join("، ")} در فایل ثبت شد`), f.length && T.push(`پروژهٔ ${f.map((w) => `«${w}»`).join("، ")} که جای دیگر حذف شده بود این‌جا هم حذف شد`);
      const L = `در این دستگاه: ${k(n.projects.length + l.createdProjects)} پروژه و ${k(n.taskBySync.size)} کار (کارها در «بک‌لاگ محصول» هر پروژه).`;
      if (!l.failures.length && !$.length && A === 0 && n.timeLogRecords && await _n(I, L), l.failures.length || $.length) {
        const w = l.failures.slice(0, 3).join("؛ "), u = l.failures.length > 3 ? ` و ${k(l.failures.length - 3)} مورد دیگر` : "";
        return {
          outcome: "PARTIAL",
          message: `همگام‌سازی ناقص ماند: ${k(Math.max($.length, l.failures.length))} مورد از فایل به پاکا نیامد.` + (w ? ` ${w}${u}.` : "") + (T.length ? ` انجام‌شده: ${T.join("، ")}.` : "") + ` ${L}`,
          at: e(),
          created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
          updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs,
          failures: l.failures
        };
      }
      return A > 0 ? {
        outcome: "MERGED",
        message: `همگام‌سازی انجام شد؛ ${T.join("، ")}. ${L}`,
        at: e(),
        created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
        updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs
      } : s ? g !== h ? {
        outcome: "PUSHED",
        message: "تغییرات پاکا ذخیره شد.",
        at: e()
      } : { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${L}`, at: e() } : {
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
  })(), Q.finally(() => {
    Q = null;
  }));
}
const kn = "/api/v1", me = "paca-agent-autojoin.done";
async function V(t, e, a) {
  try {
    const s = await fetch(kn + e, {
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
function ot(t) {
  if (Array.isArray(t)) return t;
  const e = t;
  return (e?.items ?? e?.projects ?? e?.agents ?? []) || [];
}
function $n() {
  try {
    return new Set(JSON.parse(localStorage.getItem(me) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
let mt = !1, Gt = null;
async function Pt(t = !1) {
  if (mt) return 0;
  const e = await Ut();
  if (!t && e && e === Gt) return 0;
  try {
    if (localStorage.getItem("paca-agent-autojoin") === "off") return 0;
  } catch {
  }
  mt = !0;
  let a = 0;
  try {
    const s = ot(await V("GET", "/agents/")).filter((r) => r.id);
    if (!s.length) return 0;
    const o = ot(await V("GET", "/projects?page_size=100")).filter((r) => r.id), n = $n();
    for (const r of o) {
      const d = String(r.id), i = s.filter((l) => !n.has(`${d}:${l.id}`));
      if (!i.length) continue;
      const c = ot(await V("GET", `/projects/${d}/members?page_size=100`)), f = new Set(c.map((l) => String(l.agent_id ?? "")).filter(Boolean)), m = i.filter((l) => !f.has(String(l.id)));
      for (const l of i) f.has(String(l.id)) && n.add(`${d}:${l.id}`);
      if (m.length) {
        const l = ot(await V("GET", `/projects/${d}/roles`)), g = l.find((h) => String(h.name).toLowerCase() === "editor") ?? l.find((h) => String(h.name).toLowerCase() === "admin") ?? l[0];
        if (!g) continue;
        for (const h of m)
          await V("POST", `/projects/${d}/members`, {
            agent_id: h.id,
            role_ids: [g.id]
          }) && (a++, n.add(`${d}:${h.id}`));
      }
    }
    try {
      localStorage.setItem(me, JSON.stringify([...n]));
    } catch {
    }
    Gt = await Ut();
  } finally {
    mt = !1;
  }
  return a;
}
setTimeout(() => void Pt(), 8e3);
setInterval(() => void Pt(), 6e4);
window.addEventListener("paca-sync-merged", () => void Pt(!0));
let qt = 0;
async function ft(t = !1) {
  if (!(!nt() || !Re() || !ie()) && !location.pathname.includes("/plugin-pages/com.karnameh.drive-sync") && !(!t && Date.now() - qt < 2e4)) {
    qt = Date.now();
    try {
      const e = await jn();
      Fe(e), (e.outcome === "MERGED" || e.outcome === "PARTIAL") && (Ge(), window.dispatchEvent(new CustomEvent("paca-sync-merged", { detail: e })));
    } catch {
    }
  }
}
setTimeout(() => void ft(!0), 6e3);
setInterval(() => void ft(), 6e4);
document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" && ft();
});
window.addEventListener("online", () => void ft(!0));
