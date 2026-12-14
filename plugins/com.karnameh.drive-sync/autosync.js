const le = "pacaDriveFiles";
function xe(t) {
  const e = t?.[le];
  if (Array.isArray(e))
    return e.filter(
      (a) => !!a && typeof a == "object" && typeof a.id == "string"
    );
}
function dt(t) {
  return Array.isArray(t.driveFiles) ? { [le]: t.driveFiles } : {};
}
const Be = ["word_count", "price_per_word", "amount"];
function Me(t) {
  const e = {};
  for (const a of Be) {
    const s = t?.[a], o = typeof s == "number" ? s : typeof s == "string" && s.trim() !== "" ? Number(s) : NaN;
    Number.isFinite(o) && (e[a] = o);
  }
  return Object.keys(e).length ? e : void 0;
}
function Ht(t) {
  return JSON.stringify([t.name ?? "", t.goal ?? null, W(t.startDate), W(t.endDate), t.status ?? "planned"]);
}
function ue(t) {
  if (!t || typeof t != "object") return !1;
  const e = t;
  return e.format === "paca-sync" && Array.isArray(e.projects) && Array.isArray(e.tasks);
}
const zt = (t) => {
  const e = Date.parse(t ?? "");
  return Number.isNaN(e) ? 0 : e;
}, jt = (t, e) => zt(t.updatedAt) >= zt(e.updatedAt) ? { ...e, ...t } : { ...t, ...e };
function fe(t, e) {
  if (!t) return e;
  if (!e) return t;
  const a = /* @__PURE__ */ new Map();
  for (const o of e.projects) a.set(o.syncId, o);
  for (const o of t.projects) {
    const n = a.get(o.syncId);
    a.set(o.syncId, n ? jt(o, n) : o);
  }
  const s = /* @__PURE__ */ new Map();
  for (const o of e.tasks) s.set(o.syncId, o);
  for (const o of t.tasks) {
    const n = s.get(o.syncId);
    s.set(o.syncId, n ? jt(o, n) : o);
  }
  return {
    // Keep top-level keys Paca does not use (e.g. timeEntries from the offline apps).
    ...e,
    ...t,
    ...Je(t, e),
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
function Je(t, e) {
  const a = {}, s = [
    ["timeEntries", "id"],
    ["timeLogs", "syncId"],
    ["sprints", "syncId"]
  ];
  for (const [o, n] of s) {
    const i = t[o], c = e[o];
    if (!Array.isArray(i) && !Array.isArray(c)) continue;
    const d = /* @__PURE__ */ new Map();
    for (const r of c ?? []) d.set(String(r[n]), r);
    for (const r of i ?? []) {
      const l = d.get(String(r[n]));
      d.set(String(r[n]), l ? jt(r, l) : r);
    }
    a[o] = Array.from(d.values());
  }
  return a;
}
function et(t) {
  return JSON.stringify([t.name ?? "", t.description ?? ""]);
}
function Yt(t) {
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
function Kt(t) {
  return JSON.stringify([
    t.taskSyncId ?? "",
    (t.date ?? "").slice(0, 10),
    pe(t),
    t.note ?? ""
  ]);
}
function pe(t) {
  const e = Number(t.minutes);
  if (Number.isFinite(e) && e > 0) return Math.round(e);
  const a = Number(t.seconds);
  return Number.isFinite(a) && a > 0 ? Math.max(1, Math.round(a / 60)) : 0;
}
const Re = "https://api.github.com", Fe = "paca.sync.github";
function L() {
  try {
    const t = localStorage.getItem(Fe), e = t ? JSON.parse(t) : null;
    return e && e.repo && e.token ? e : null;
  } catch {
    return null;
  }
}
async function $t(t, e, a = {}) {
  return await fetch(`${Re}${e}`, {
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
function bt(t, e) {
  throw t.status === 401 ? new Error("توکن گیت‌هاب نامعتبر یا منقضی است") : t.status === 403 ? new Error("توکن اجازهٔ دسترسی ندارد (Contents: Read and write لازم است)") : t.status === 404 ? new Error("مخزن پیدا نشد یا توکن به آن دسترسی ندارد") : new Error(`${e}: GitHub ${t.status}`);
}
const ye = (t) => t.split("/").map(encodeURIComponent).join("/");
function Ue(t) {
  const e = new TextEncoder().encode(t);
  let a = "";
  for (let s = 0; s < e.length; s += 32768)
    a += String.fromCharCode(...e.subarray(s, s + 32768));
  return btoa(a);
}
const At = "paca-sync.json.gz", Mt = () => typeof CompressionStream < "u" && typeof DecompressionStream < "u", ge = "paca.sync.github.legacy-etag";
async function He(t) {
  const e = new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(e).arrayBuffer());
}
async function ze(t) {
  const e = new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(e).text();
}
function Ye(t) {
  let e = "";
  for (let a = 0; a < t.length; a += 32768) e += String.fromCharCode(...t.subarray(a, a + 32768));
  return btoa(e);
}
function Ke(t) {
  const e = atob(t.replace(/\s/g, "")), a = new Uint8Array(e.length);
  for (let s = 0; s < e.length; s++) a[s] = e.charCodeAt(s);
  return a;
}
async function nt(t, e, a) {
  const s = await $t(
    t.token,
    `/repos/${t.repo}/contents/${ye(e)}?ref=${encodeURIComponent(t.branch || "main")}`,
    a ? { headers: { "If-None-Match": a } } : {}
  );
  if (s.status === 304) return { state: "same" };
  if (s.status === 404) return { state: "missing" };
  s.ok || bt(s, "read");
  const o = s.headers.get("ETag") ?? "", n = await s.json();
  if (n.content && n.encoding === "base64") return { state: "new", bytes: Ke(n.content), sha: n.sha, etag: o };
  const i = await $t(t.token, `/repos/${t.repo}/git/blobs/${n.sha}`, {
    headers: { Accept: "application/vnd.github.raw+json" }
  });
  return i.ok || bt(i, "read"), { state: "new", bytes: new Uint8Array(await i.arrayBuffer()), sha: n.sha, etag: o };
}
let R = null, z = null, P = null, st = !1, D = null;
const at = (t, e) => `${t.repo}@${t.branch}:${e}`;
function Ge() {
  return !!L() && Mt() && st;
}
function qe(t) {
  try {
    const e = JSON.parse(localStorage.getItem(ge) || "null");
    return e && e.key === at(t, t.path) ? String(e.etag) : null;
  } catch {
    return null;
  }
}
function me(t, e) {
  try {
    localStorage.setItem(ge, JSON.stringify({ key: at(t, t.path), etag: e }));
  } catch {
  }
}
const Tt = (t) => new TextDecoder().decode(t);
async function he(t) {
  const e = at(t, t.path), a = z && z.key === e ? z : null, s = await nt(t, t.path, a?.etag);
  if (s.state === "same" && a)
    return P = a.sha, a.text;
  if (s.state === "missing")
    return P = null, z = null, "";
  if (s.state !== "new") return he({ ...t });
  const o = Tt(s.bytes);
  return z = { key: e, etag: s.etag, sha: s.sha, text: o }, P = s.sha, o;
}
function Gt(t) {
  try {
    const e = JSON.parse(t);
    return ue(e) ? e : null;
  } catch {
    return null;
  }
}
async function we() {
  const t = L();
  if (!t) throw new Error("unlinked");
  if (!Mt()) return he(t);
  const e = at(t, At), a = R && R.key === e ? R : null, s = qe(t), [o, n] = await Promise.all([nt(t, At, a?.etag), nt(t, t.path, s)]);
  let i = null;
  if (o.state === "same" && a)
    i = a.text, P = a.sha;
  else if (o.state === "new")
    i = a && a.sha === o.sha ? a.text : await ze(o.bytes), R = { key: e, etag: o.etag, sha: o.sha, text: i }, P = o.sha;
  else {
    if (o.state === "same")
      return R = null, we();
    P = null, R = null;
  }
  st = !1, D = null;
  let c = null;
  if (n.state === "new")
    c = Tt(n.bytes), D = n.etag;
  else if (n.state === "same" && i === null) {
    const d = await nt(t, t.path);
    d.state === "new" && (c = Tt(d.bytes), D = d.etag);
  }
  if (i === null)
    return (c !== null || n.state !== "missing") && (st = !0), c ?? "";
  if (c !== null) {
    const d = Gt(i), r = Gt(c);
    if (d && r) {
      const l = fe(d, r), g = JSON.stringify(l);
      if (g !== i)
        return st = !0, console.info("[paca-sync] merged the old paca-sync.json written by an older build"), g;
    }
    D && me(t, D), D = null;
  }
  return i;
}
async function qt(t, e, a, s) {
  return $t(t.token, `/repos/${t.repo}/contents/${ye(e)}`, {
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
async function We(t) {
  const e = L();
  if (!e) throw new Error("unlinked");
  const a = Mt(), s = a ? At : e.path, o = a ? Ye(await He(t)) : Ue(t);
  let n = await qt(e, s, o, P);
  if (n.status === 409 || n.status === 422) {
    const r = await nt(e, s);
    P = r.state === "new" ? r.sha : null, n = await qt(e, s, o, P);
  }
  n.ok || bt(n, "write"), P = (await n.json()).content?.sha ?? null;
  const c = at(e, s), d = P ? { key: c, etag: "", sha: P, text: t } : null;
  a ? (R = d, st = !1, D && me(e, D), D = null) : z = d;
}
function Se() {
  return L() ? "github" : be() ? "drive" : null;
}
const U = "https://www.googleapis.com/drive/v3", Qe = "https://www.googleapis.com/upload/drive/v3", Wt = "Paca", wt = "paca-sync.json", Qt = "application/vnd.google-apps.folder", Q = "paca.sync.token", _e = "paca.sync.link", Ze = "paca.sync.auto", Ve = "paca.sync.status";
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
let v = lt(sessionStorage, Q) ?? lt(localStorage, Q);
function Nt() {
  return v && v.value && v.exp - 6e4 > Date.now() ? v.value : null;
}
function Ie() {
  return L() ? !0 : !!(v && v.value && v.exp - 6e4 > Date.now()) || yt();
}
const Xe = "paca.google.desktop", Et = "paca.google.refresh", tn = "https://oauth2.googleapis.com/token";
function ke() {
  return window.pacaNative;
}
function je() {
  const t = lt(localStorage, Xe);
  return t && t.id && t.secret ? t : null;
}
function en() {
  return !!(localStorage.getItem(Et) && je());
}
let $e = localStorage.getItem("paca.google.nativeSilent") === "1";
function yt() {
  return en() || !!ke() && $e;
}
function Zt(t, e) {
  v = { value: t, exp: Date.now() + Math.max(60, Number(e) || 3600) * 1e3 }, ut(sessionStorage, Q, v), ut(localStorage, Q, v);
}
let V = null;
function Jt() {
  return V || (V = (async () => {
    try {
      const t = localStorage.getItem(Et), e = je();
      if (t && e) {
        const o = await (await fetch(tn, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: e.id, client_secret: e.secret, refresh_token: t, grant_type: "refresh_token" })
        })).json().catch(() => ({}));
        return o.access_token ? (Zt(o.access_token, o.expires_in || 3600), !0) : ((o.error === "invalid_grant" || o.error === "invalid_client" || o.error === "unauthorized_client") && localStorage.removeItem(Et), !1);
      }
      const a = ke();
      if (a) {
        const s = await a("googleToken", "0").catch(() => "");
        if (s)
          return Zt(s, 3300), !0;
        $e = !1, localStorage.removeItem("paca.google.nativeSilent");
      }
      return !1;
    } catch {
      return !1;
    } finally {
      window.setTimeout(() => V = null, 0);
    }
  })(), V);
}
async function nn() {
  const t = Nt();
  return t || (yt() && await Jt() ? Nt() : null);
}
window.setInterval(() => {
  yt() && (!v || v.exp - 5 * 6e4 < Date.now()) && Jt();
}, 6e4);
yt() && !Nt() && Jt();
async function sn() {
  const t = await nn();
  if (t) return t;
  throw new Error("auth");
}
function ot() {
  return L() ? { folderId: "", fileId: "github" } : be();
}
function be() {
  const t = lt(localStorage, _e);
  return t && t.fileId ? t : null;
}
function an(t) {
  ut(localStorage, _e, t);
}
function on() {
  try {
    return localStorage.getItem(Ze) !== "false";
  } catch {
    return !0;
  }
}
function rn(t) {
  ut(localStorage, Ve, t);
}
async function M(t, e = {}) {
  const a = await sn(), s = await fetch(t, {
    ...e,
    cache: "no-store",
    headers: { ...e.headers ?? {}, Authorization: `Bearer ${a}` }
  });
  if (s.status === 401) {
    v = null;
    try {
      sessionStorage.removeItem(Q), localStorage.removeItem(Q);
    } catch {
    }
    throw new Error("auth");
  }
  if (!s.ok) throw new Error(`drive ${s.status}`);
  return s;
}
const cn = (t, e) => `${U}/files?${new URLSearchParams({
  q: t,
  fields: e,
  spaces: "drive",
  pageSize: "10"
}).toString()}`;
async function St(t, e) {
  return (await (await M(cn(t, e))).json()).files ?? [];
}
async function dn() {
  const e = (await (await M(`${U}/about?fields=user(emailAddress)`)).json()).user?.emailAddress;
  let s = (await St(
    `name = '${Wt}' and mimeType = '${Qt}' and 'root' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  s || (s = (await (await M(`${U}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: Wt, mimeType: Qt })
  })).json()).id);
  let n = (await St(
    `name = '${wt}' and '${s}' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  if (!n) {
    const c = await St(
      `name = '${wt}' and 'root' in parents and trashed = false`,
      "files(id)"
    );
    c[0] && (await M(
      `${U}/files/${c[0].id}?addParents=${s}&removeParents=root&fields=id`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      }
    ), n = c[0].id);
  }
  n || (n = (await (await M(`${U}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: wt,
      parents: [s],
      mimeType: "application/json"
    })
  })).json()).id);
  const i = { folderId: s, fileId: n, email: e };
  return an(i), i;
}
function Vt() {
  return L() ? Ge() : !1;
}
let F = null;
async function Xt(t) {
  const e = await (await M(`${U}/files/${t}?fields=md5Checksum,size`)).json();
  if (e.md5Checksum && F && F.fileId === t && F.md5 === e.md5Checksum)
    return F.text;
  const s = await (await M(`${U}/files/${t}?alt=media`)).text();
  return F = e.md5Checksum ? { fileId: t, md5: e.md5Checksum, text: s } : null, s;
}
async function ln() {
  if (L()) return we();
  const t = ot();
  if (!t) throw new Error("unlinked");
  try {
    return await Xt(t.fileId);
  } catch (e) {
    if (String(e?.message).includes("404")) {
      const a = await dn();
      return await Xt(a.fileId);
    }
    throw e;
  }
}
async function un(t) {
  if (L()) return We(t);
  const e = ot();
  if (!e) throw new Error("unlinked");
  const a = await M(
    `${Qe}/files/${e.fileId}?uploadType=media&fields=id,md5Checksum`,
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
function fn() {
  if (rt) return rt;
  const t = [document.getElementById("root"), document.getElementById("app"), document.body.firstElementChild];
  for (const e of t) {
    if (!e) continue;
    const a = Object.keys(e).find((n) => n.startsWith("__reactContainer$"));
    if (!a) continue;
    let s = [e[a]], o = 0;
    for (; s.length && o < 2e4; ) {
      const n = s.pop();
      if (o += 1, !n) continue;
      const i = n.memoizedProps?.client;
      if (i && typeof i.invalidateQueries == "function")
        return rt = i, rt;
      n.sibling && s.push(n.sibling), n.child && s.push(n.child), s.length > 5e3 && (s = s.slice(-5e3));
    }
  }
  return null;
}
function pn() {
  try {
    const t = fn();
    t && t.invalidateQueries();
  } catch {
  }
  try {
    document.dispatchEvent(new Event("visibilitychange")), window.dispatchEvent(new Event("focus"));
  } catch {
  }
}
async function te() {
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
function Rt(t) {
  let e = 2166136261, a = 0;
  for (let s = 0; s < t.length; s += 1) {
    const o = t.charCodeAt(s);
    e = Math.imul(e ^ o, 16777619), a = Math.imul(a, 31) + o | 0;
  }
  return `${t.length}:${(e >>> 0).toString(36)}:${(a >>> 0).toString(36)}`;
}
const yn = [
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
async function Ae() {
  const t = globalThis;
  if (!t.__pacaDb || !t.__pacaPg?.run || t.__pacaPgClosed) return null;
  try {
    return await t.__pacaPg.run(async () => {
      const e = [];
      for (const a of yn) {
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
const gn = "/api/v1", E = "pacaSyncId", Y = "pacaSyncSeen", K = "pacaSyncUpdatedAt", vt = "pacaSyncTimeLogs", Pt = "pacaSyncSprints", q = "com.paca.time-logging";
class _ extends Error {
}
async function Te(t) {
  try {
    const e = await S(`/projects/${t}/task-types`);
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof _) throw e;
    return [];
  }
}
async function mn(t) {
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
const ee = 45e3;
async function S(t, e) {
  const a = performance.now();
  try {
    return await hn(t, e);
  } finally {
    const s = performance.now() - a;
    s > 300 && console.info(`[paca-sync] slow ${e?.method ?? "GET"} ${t.split("?")[0]} ${Math.round(s)} ms`);
  }
}
async function hn(t, e) {
  const a = fetch(`${gn}${t}`, {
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
      (n, i) => setTimeout(
        () => i(new Error(`پاکا به درخواست ${t.split("?")[0]} پس از ${ee / 1e3} ثانیه جواب نداد`)),
        ee
      )
    )
  ]);
  if (s.status === 401) throw new _("unauthorized");
  if (!s.ok) {
    let n = "";
    try {
      const i = await s.json();
      n = i?.error ? `: ${i.error}` : "";
    } catch {
    }
    throw new Error(`HTTP ${s.status}${n}`);
  }
  if (s.status === 204) return;
  const o = await s.json();
  return o?.data ?? o;
}
async function wn() {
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
let _t = !0;
async function Sn(t) {
  try {
    return await ne(t, _t);
  } catch (e) {
    if (!_t || e instanceof _) throw e;
    return _t = !1, ne(t, !1);
  }
}
async function ne(t, e) {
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
async function Ne(t) {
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
async function Ee(t) {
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
let B;
async function Ft() {
  if (B !== void 0) return B;
  try {
    const t = await S("/users/me");
    B = { id: t?.id, name: t?.full_name || t?.username || "" };
  } catch (t) {
    if (t instanceof _) throw t;
    B = null;
  }
  return B;
}
const It = "paca.sync.ownerSeen";
async function _n(t) {
  B || (B = void 0);
  const e = await Ft();
  if (!e)
    return console.info("[paca-sync] owner: no current user"), t?.owner;
  const a = (e.name || "").trim();
  let s = "";
  try {
    s = localStorage.getItem(It) ?? "";
  } catch {
  }
  let o = (t?.owner?.name || "").trim();
  if (!o && /^admin$/i.test(a)) {
    const i = /* @__PURE__ */ new Map();
    for (const d of t?.tasks ?? []) for (const r of d.assignees ?? []) i.set(r, (i.get(r) ?? 0) + 1);
    const c = [...i.entries()].sort((d, r) => r[1] - d[1])[0];
    c && i.size === 1 && (o = c[0]);
  }
  if (console.info(`[paca-sync] owner: local "${a}", seen "${s}", file "${o}"`), !!s && a && a !== s && !/^admin$/i.test(a) || !o && a && !/^admin$/i.test(a)) {
    try {
      localStorage.setItem(It, a), localStorage.setItem(ft, a);
    } catch {
    }
    return o === a && t?.owner ? t.owner : { name: a, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
  }
  if (!o) return t?.owner;
  if (a !== o) {
    console.info(`[paca-sync] owner: renaming "${a}" to "${o}"`);
    try {
      await S("/users/me", { method: "PATCH", body: JSON.stringify({ full_name: o }) }), B = { ...e, name: o };
    } catch (i) {
      if (i instanceof _) throw i;
      return console.warn("[paca-sync] owner rename failed", i), t?.owner;
    }
  }
  try {
    localStorage.setItem(It, o), localStorage.setItem(ft, o);
  } catch {
  }
  return t?.owner ?? { name: o, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
}
function ve() {
  try {
    return localStorage.getItem(ft) ?? "";
  } catch {
    return "";
  }
}
const Pe = (t) => !t.agent_name && (!t.member_type || t.member_type === "user" || t.member_type === "human");
function Ot(t, e) {
  return !e || !Pe(t) ? !1 : t.user_id && e.id ? t.user_id === e.id : !!e.name && gt(t) === e.name;
}
function In(t, e) {
  const a = ve();
  return a && Ot(t, e) ? a : gt(t);
}
const Dt = /* @__PURE__ */ new Map();
async function kn(t) {
  let e = Dt.get(t);
  return e || (e = await Ee(t), Dt.set(t, e)), e;
}
async function se(t, e) {
  if (!Array.isArray(t.assignees)) return;
  const a = await kn(e);
  if (!a.length) return;
  const s = await Ft(), o = [];
  for (const n of t.assignees) {
    let i = a.find((c) => gt(c) === n);
    if (!i && n === ve() && (i = a.find((c) => Ot(c, s))), !i) {
      const c = a.find((d) => Ot(d, s)) ?? a.filter(Pe).at(0);
      if (c && !a.some((d) => d.agent_name === n)) {
        i = c;
        try {
          localStorage.setItem(ft, n);
        } catch {
        }
      }
    }
    i && !o.includes(i.id) && o.push(i.id);
  }
  return o;
}
const jn = (t, e) => t.length === e.length && [...t].sort().join() === [...e].sort().join();
function $n(t) {
  return t ? Array.isArray(t.assignee_ids) ? t.assignee_ids : (t.assignees ?? []).map((e) => e.id) : [];
}
async function bn(t, e) {
  const a = await An(t);
  if (a) return a;
  const s = await Tn(t);
  if (s) return s;
  const o = [];
  for (const n of e)
    try {
      const i = await S(
        `/plugins/${q}/projects/${t}/tasks/${n}/time-logs`
      );
      o.push(...Array.isArray(i) ? i : i?.logs ?? []);
    } catch (i) {
      if (i instanceof _) throw i;
      return null;
    }
  return o;
}
const ae = (t) => `regexp_replace(regexp_replace(to_char(${t} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US'), '0+$', ''), '\\.$', '') || 'Z'`;
async function An(t) {
  const e = globalThis;
  if (!e.__pacaDb || !e.__pacaPg?.run || e.__pacaPgClosed) return null;
  try {
    return ((await e.__pacaPg.run(
      () => e.__pacaDb.query(
        `SELECT l.id::text AS id, l.task_id::text AS task_id, l.member_id::text AS member_id,
					to_char(l.spent_date, 'YYYY-MM-DD') || 'T00:00:00Z' AS spent_date,
					l.minutes_spent, l.note, ${ae("l.created_at")} AS created_at, ${ae("l.updated_at")} AS updated_at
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
async function Tn(t) {
  const e = [];
  for (let a = 1; a <= 200; a += 1) {
    let s;
    try {
      s = await S(
        `/plugins/${q}/projects/${t}/time-logs?page_size=100&page=${a}`
      );
    } catch (i) {
      if (i instanceof _) throw i;
      return null;
    }
    const o = Array.isArray(s) ? s : s?.logs ?? [];
    e.push(...o);
    const n = Array.isArray(s) ? e.length : s?.total ?? e.length;
    if (o.length === 0 || e.length >= n || Array.isArray(s)) break;
  }
  return e;
}
function G() {
  return typeof crypto < "u" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
async function Nn(t) {
  const e = await wn(), a = [], s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  let c = [], d = !1;
  for (let u = 0; u < e.length; u += 1) {
    const p = e[u].id, f = await Sn(p);
    if (a.push(...f), s.set(p, await Ne(p)), o.set(p, await Te(p)), n.set(p, await mn(p)), c) {
      const k = f.length ? await bn(p, f.map((N) => N.id)) : [];
      k === null ? c = null : f.length && (d = !0, c.push(...k), k.length && i.set(p, await Ee(p)));
    }
    t?.(u + 1, e.length);
  }
  const r = [], l = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), h = (/* @__PURE__ */ new Date()).toISOString();
  for (const u of e) {
    const p = { ...u.settings ?? {} }, f = et({
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: u.created_at
    });
    let k = !1, N = typeof p[E] == "string" ? p[E] : "";
    N || (N = G(), p[E] = N, k = !0);
    const T = typeof p[Y] == "string" ? p[Y] : null;
    let O;
    T === null ? (p[Y] = f, p[K] = u.created_at, O = u.created_at, k = !0) : T !== f ? (p[Y] = f, p[K] = h, O = h, k = !0) : O = typeof p[K] == "string" ? p[K] : u.created_at, k && (await S(`/projects/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: p })
    }), u.settings = p), g.set(u.id, N), l.set(N, u), r.push({
      syncId: N,
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: O
    });
  }
  const I = [], j = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map();
  for (const u of e) {
    const p = u.settings?.[Pt] ?? {};
    for (const f of n.get(u.id) ?? []) {
      const k = typeof p[f.id] == "string" ? p[f.id] : f.id;
      y.set(f.id, k), j.set(k, f), I.push({
        syncId: k,
        projectSyncId: g.get(u.id) ?? "",
        name: f.name,
        goal: f.goal ?? null,
        startDate: f.start_date ?? null,
        endDate: f.end_date ?? null,
        status: f.status || "planned",
        createdAt: f.created_at,
        updatedAt: f.updated_at || f.created_at
      });
    }
  }
  const w = [], m = /* @__PURE__ */ new Map(), $ = await Ft();
  Dt.clear();
  for (const u of a) {
    const p = { ...u.custom_fields ?? {} };
    let f = typeof p[E] == "string" ? p[E] : "";
    if (!f) {
      f = G();
      const x = await S(
        `/projects/${u.project_id}/tasks/${u.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            custom_fields: { ...p, [E]: f }
          })
        }
      );
      x?.updated_at && (u.updated_at = x.updated_at);
    }
    m.set(f, u);
    const k = (s.get(u.project_id) ?? []).find(
      (x) => x.id === u.status_id
    ), N = (u.assignees ?? []).map((x) => In(x, $)).filter(Boolean), T = {
      syncId: f,
      projectSyncId: g.get(u.project_id) ?? "",
      title: u.title,
      description: u.description ?? null,
      importance: u.importance ?? 0,
      tags: u.tags ?? [],
      createdAt: u.created_at,
      updatedAt: u.updated_at ?? u.created_at,
      startDate: u.start_date ?? null,
      dueDate: u.due_date ?? null
    }, O = Me(u.custom_fields);
    O && (T.fields = O);
    const Z = xe(u.custom_fields);
    Z && (T.driveFiles = Z), k && (T.statusName = k.name, T.statusCategory = k.category), u.assignees && (T.assignee = N[0] ?? null, T.assignees = N);
    const it = (o.get(u.project_id) ?? []).find((x) => x.id === u.task_type_id);
    T.typeName = it ? it.name : null, T.storyPoints = typeof u.story_points == "number" ? u.story_points : null, T.sprintSyncId = u.sprint_id ? y.get(u.sprint_id) ?? null : null, w.push(T);
  }
  {
    const u = /* @__PURE__ */ new Map();
    for (const [p, f] of m) u.set(f.id, p);
    a.forEach((p, f) => {
      const k = w[f];
      k.parentSyncId = p.parent_task_id ? u.get(p.parent_task_id) ?? null : null;
    });
  }
  const b = new Map(a.map((u) => [u.id, u])), H = new Map(e.map((u) => [u.id, u])), J = /* @__PURE__ */ new Map();
  let A = null;
  if (c && d) {
    A = [];
    for (const p of c) {
      const f = b.get(p.task_id);
      if (!f) continue;
      const N = H.get(f.project_id)?.settings?.[vt] ?? {}, T = typeof N[p.id] == "string" ? N[p.id] : p.id;
      J.set(T, p);
      const O = Number(p.minutes_spent) || 0, Z = (i.get(f.project_id) ?? []).find(
        (it) => it.id === p.member_id
      );
      A.push({
        syncId: T,
        taskSyncId: String(f.custom_fields?.[E] ?? ""),
        projectSyncId: g.get(f.project_id) ?? "",
        date: String(p.spent_date ?? "").slice(0, 10),
        minutes: O,
        seconds: O * 60,
        note: p.note ?? "",
        ...Z ? { member: gt(Z) } : {},
        createdAt: p.created_at,
        updatedAt: p.updated_at || p.created_at
      });
    }
    const u = /* @__PURE__ */ new Map();
    for (const [p, f] of m) u.set(f.id, p);
    for (const p of A)
      if (!p.taskSyncId) {
        const f = J.get(p.syncId);
        p.taskSyncId = (f && u.get(f.task_id)) ?? "";
      }
  }
  return {
    projects: e,
    tasks: a,
    projectRecords: r,
    taskRecords: w,
    projectBySync: l,
    taskBySync: m,
    statusesByProject: s,
    typesByProject: o,
    sprintRecords: I,
    sprintBySync: j,
    timeLogRecords: A,
    logBySync: J,
    localTimeLogs: c ?? []
  };
}
function En(t, e) {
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
async function vn(t, e, a) {
  const s = {
    title: e.title || "(بدون عنوان)",
    custom_fields: { ...dt(e), [E]: e.syncId }
  };
  try {
    return await S(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        ...s,
        custom_fields: { ...e.fields ?? {}, ...dt(e), [E]: e.syncId },
        description: xt(e) ?? void 0,
        importance: e.importance ?? 0,
        tags: e.tags ?? [],
        ...Lt(e, null, a)
      })
    });
  } catch (o) {
    if (o instanceof _) throw o;
    const n = await S(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify(s)
    }).catch((c) => {
      throw c instanceof _ ? c : new Error(`${C(o)} / ${C(c)}`);
    }), i = [
      { description: xt(e) ?? void 0 },
      { importance: e.importance ?? 0 },
      { tags: e.tags ?? [] },
      ...e.fields ? [{ custom_fields: { ...e.fields, ...dt(e), [E]: e.syncId } }] : [],
      ...Object.entries(Lt(e, null, a)).map(([c, d]) => ({ [c]: d }))
    ];
    for (const c of i)
      try {
        await S(`/projects/${t}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(c)
        });
      } catch (d) {
        if (d instanceof _) throw d;
      }
    return n;
  }
}
async function Pn(t, e) {
  if (!e) return 0;
  const a = new Set(e.projects.map((n) => n.syncId)), s = (n) => (n || "").replace(/\s+/g, " ").trim();
  let o = 0;
  for (const n of e.projects) {
    if (n.deleted || t.projectBySync.has(n.syncId)) continue;
    const i = t.projectRecords.filter(
      (g) => !a.has(g.syncId) && s(g.name) === s(n.name)
    );
    if (i.length !== 1) continue;
    const c = i[0], d = t.projectBySync.get(c.syncId);
    if (!d) continue;
    const r = { ...d.settings ?? {}, [E]: n.syncId };
    await S(`/projects/${d.id}`, { method: "PATCH", body: JSON.stringify({ settings: r }) }), d.settings = r;
    const l = c.syncId;
    t.projectBySync.delete(l), t.projectBySync.set(n.syncId, d), c.syncId = n.syncId;
    for (const g of t.taskRecords) g.projectSyncId === l && (g.projectSyncId = n.syncId);
    for (const g of t.timeLogRecords ?? []) g.projectSyncId === l && (g.projectSyncId = n.syncId);
    o += 1;
  }
  return o;
}
let Ct = null;
function oe(t) {
  Ct = t;
}
function Oe(t, e, a) {
  Ct && (e === 1 || e === a || e % 5 === 0) && Ct(`${t}… (${e} از ${a})`);
}
async function On(t, e, a = /* @__PURE__ */ new Set()) {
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
  for (const r of e.projectRecords)
    o.set(r.syncId, r);
  const n = /* @__PURE__ */ new Map();
  for (const r of e.taskRecords)
    n.set(r.syncId, r);
  const i = /* @__PURE__ */ new Map();
  for (const r of t.projects) {
    const l = e.projectBySync.get(r.syncId);
    if (r.deleted) continue;
    if (!l) {
      let I;
      try {
        I = await S("/projects", {
          method: "POST",
          body: JSON.stringify({
            name: r.name,
            description: r.description ?? "",
            task_id_prefix: Bn(r.name, r.syncId),
            settings: {
              [E]: r.syncId,
              [Y]: et(r),
              [K]: r.updatedAt
            }
          })
        });
      } catch (j) {
        if (j instanceof _) throw j;
        s.failures.push(`پروژهٔ «${r.name}» ساخته نشد: ${C(j)}`);
        continue;
      }
      i.set(r.syncId, I.id), e.projectBySync.has(r.syncId) || e.projectBySync.set(r.syncId, I), s.presentProjects.push(r.syncId), s.createdProjects += 1;
      continue;
    }
    i.set(r.syncId, l.id), s.presentProjects.push(r.syncId);
    const g = o.get(r.syncId);
    if (!g || et(g) === et(r) || Date.parse(r.updatedAt) <= Date.parse(g.updatedAt)) continue;
    const h = { ...l.settings ?? {} };
    h[E] = r.syncId, h[Y] = et(r), h[K] = r.updatedAt;
    try {
      await S(`/projects/${l.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: r.name,
          description: r.description ?? "",
          settings: h
        })
      }), s.updatedProjects += 1;
    } catch (I) {
      if (I instanceof _) throw I;
      s.failures.push(`پروژهٔ «${r.name}» به‌روز نشد: ${C(I)}`);
    }
  }
  const c = [];
  let d = 0;
  for (const r of t.tasks) {
    Oe("در حال اعمال تغییرات کارها", ++d, t.tasks.length);
    const l = e.taskBySync.get(r.syncId);
    if (!l && r.deleted) continue;
    if (!l) {
      const w = i.get(r.projectSyncId);
      if (!w) {
        const m = t.projects.find(($) => $.syncId === r.projectSyncId);
        s.failures.push(
          m ? `کار «${r.title}» منتقل نشد: پروژهٔ «${m.name}» در این دستگاه ساخته نشد` : `کار «${r.title}» منتقل نشد: پروژهٔ آن در فایل همگام‌سازی نیست`
        );
        continue;
      }
      try {
        let m = e.statusesByProject.get(w) ?? [];
        m.length || (m = await Ne(w).catch((b) => {
          if (b instanceof _) throw b;
          return [];
        }), m.length && e.statusesByProject.set(w, m));
        const $ = await vn(w, r, m);
        if ($?.id) {
          const b = await se(r, w).catch(() => {
          });
          b?.length && await S(`/projects/${w}/tasks/${$.id}`, {
            method: "PATCH",
            body: JSON.stringify({ assignee_ids: b })
          }).catch((H) => {
            if (H instanceof _) throw H;
          }), e.taskBySync.set(r.syncId, { ...$, project_id: w }), c.push(r);
        }
        s.createdTasks += 1;
      } catch (m) {
        if (m instanceof _) throw m;
        s.failures.push(`کار «${r.title}» ساخته نشد: ${C(m)}`);
      }
      continue;
    }
    const g = n.get(r.syncId);
    if (!g || Yt(g) === Yt(r) || Date.parse(r.updatedAt) <= Date.parse(g.updatedAt)) continue;
    c.push(r);
    const h = { ...l.custom_fields ?? {} }, I = await se(r, l.project_id).catch((w) => {
      if (w instanceof _) throw w;
    }), j = I && !jn(I, $n(l)) ? { assignee_ids: I } : {}, y = (w) => S(`/projects/${l.project_id}/tasks/${l.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: r.title,
        description: xt(r) ?? void 0,
        importance: r.importance ?? 0,
        tags: r.tags ?? [],
        custom_fields: { ...h, ...w ? r.fields ?? {} : {}, ...dt(r), [E]: r.syncId },
        ...Lt(r, l, e.statusesByProject.get(l.project_id) ?? []),
        ...j
      })
    });
    try {
      try {
        await y(!0);
      } catch (w) {
        if (w instanceof _ || !r.fields) throw w;
        await y(!1);
      }
      s.updatedTasks += 1;
    } catch (w) {
      if (w instanceof _) throw w;
      s.failures.push(`کار «${r.title}» به‌روز نشد: ${C(w)}`);
    }
  }
  if (await Dn(t, e, s), await Cn(c, e, s), e.timeLogRecords && Array.isArray(t.timeLogs))
    try {
      await xn(t, e, a, s);
    } catch (r) {
      if (r instanceof _) throw r;
      s.failures.push(`زمان‌های ثبت‌شده منتقل نشدند: ${C(r)}`);
    }
  return s;
}
async function Dn(t, e, a) {
  if (!Array.isArray(t.sprints)) return;
  const s = new Map(e.sprintRecords.map((n) => [n.syncId, n])), o = (n) => n && !Number.isNaN(Date.parse(n)) ? new Date(n).toISOString() : null;
  for (const n of t.sprints) {
    if (n.deleted) continue;
    const i = e.projectBySync.get(n.projectSyncId);
    if (!i) continue;
    const c = e.sprintBySync.get(n.syncId), d = {
      name: n.name || "اسپرینت",
      goal: n.goal ?? null,
      start_date: o(n.startDate),
      end_date: o(n.endDate)
    };
    try {
      if (!c) {
        let l = null;
        for (const h of [n.status, "planned"])
          try {
            l = await S(`/projects/${i.id}/sprints`, {
              method: "POST",
              body: JSON.stringify({ ...d, status: h })
            });
            break;
          } catch (I) {
            if (I instanceof _ || h === "planned") throw I;
          }
        if (!l?.id) continue;
        e.sprintBySync.set(n.syncId, l);
        const g = { ...i.settings ?? {} };
        g[Pt] = { ...g[Pt] ?? {}, [l.id]: n.syncId }, await S(`/projects/${i.id}`, { method: "PATCH", body: JSON.stringify({ settings: g }) }), i.settings = g, a.sprints += 1;
        continue;
      }
      const r = s.get(n.syncId);
      if (!r || Ht(r) === Ht(n) || Date.parse(n.updatedAt) <= Date.parse(r.updatedAt)) continue;
      try {
        await S(`/projects/${i.id}/sprints/${c.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...d, status: n.status })
        });
      } catch (l) {
        if (l instanceof _ || n.status !== "completed") throw l;
        await S(`/projects/${i.id}/sprints/${c.id}`, { method: "PATCH", body: JSON.stringify(d) }), await S(`/projects/${i.id}/sprints/${c.id}/complete`, { method: "POST", body: "{}" });
      }
      a.sprints += 1;
    } catch (r) {
      if (r instanceof _) throw r;
      a.failures.push(`اسپرینت «${n.name}» منتقل نشد: ${C(r)}`);
    }
  }
}
async function Cn(t, e, a) {
  const s = [...t].sort((o, n) => +(n.typeName === "Epic") - +(o.typeName === "Epic"));
  for (const o of s) {
    if (o.typeName === void 0 && o.parentSyncId === void 0 && o.storyPoints === void 0) continue;
    const n = e.taskBySync.get(o.syncId);
    if (!n) continue;
    const i = {};
    if (o.typeName !== void 0) {
      e.typesByProject.has(n.project_id) || e.typesByProject.set(n.project_id, await Te(n.project_id));
      let c = e.typesByProject.get(n.project_id) ?? [], d = o.typeName ? c.find((l) => l.name === o.typeName) : void 0;
      if (o.typeName && !d)
        try {
          const l = await S(`/projects/${n.project_id}/task-types`, {
            method: "POST",
            body: JSON.stringify({ name: o.typeName })
          });
          l?.id && (d = l, c = [...c, l], e.typesByProject.set(n.project_id, c));
        } catch (l) {
          if (l instanceof _) throw l;
        }
      const r = d ? d.id : null;
      (d || o.typeName === null) && (n.task_type_id ?? null) !== r && (i.task_type_id = r);
    }
    if (o.parentSyncId !== void 0) {
      const c = o.parentSyncId ? e.taskBySync.get(o.parentSyncId) : void 0, d = c && c.project_id === n.project_id ? c.id : null;
      o.parentSyncId && !c || (n.parent_task_id ?? null) !== d && (i.parent_task_id = d);
    }
    if (o.sprintSyncId !== void 0) {
      const c = o.sprintSyncId ? e.sprintBySync.get(o.sprintSyncId) : void 0, d = c && c.project_id === n.project_id ? c.id : null;
      o.sprintSyncId && !d || (n.sprint_id ?? null) !== d && (i.sprint_id = d);
    }
    if (o.storyPoints !== void 0 && (n.story_points ?? null) !== o.storyPoints && (i.story_points = o.storyPoints), !!Object.keys(i).length)
      try {
        const c = await S(`/projects/${n.project_id}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(i)
        });
        e.taskBySync.set(o.syncId, { ...n, ...i, ...c?.id ? c : {}, project_id: n.project_id });
      } catch (c) {
        if (c instanceof _) throw c;
        a.failures.push(`نوع یا والد کار «${o.title}» تنظیم نشد: ${C(c)}`);
      }
  }
}
function Lt(t, e, a) {
  const s = {};
  if (t.statusName !== void 0 || t.statusCategory !== void 0) {
    const o = a.find((n) => n.name === t.statusName) ?? a.find((n) => n.category === t.statusCategory);
    o && o.id !== e?.status_id && (s.status_id = o.id);
  }
  for (const [o, n] of [
    ["startDate", "start_date"],
    ["dueDate", "due_date"]
  ]) {
    const i = t[o];
    i !== void 0 && W(i) !== W(e?.[n] ?? null) && (i === null ? s[n] = null : Number.isNaN(Date.parse(i)) || (s[n] = new Date(i).toISOString()));
  }
  return s;
}
function xt(t) {
  const e = t.description;
  if (Array.isArray(e)) return e;
  const a = typeof e == "string" ? e : t.descriptionMarkdown ?? null;
  return typeof a != "string" ? e ?? null : Ln(a);
}
function Ln(t) {
  const e = { textColor: "default", backgroundColor: "default", textAlignment: "right" }, a = (o) => o.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(
    (n) => n.startsWith("**") && n.endsWith("**") ? { type: "text", text: n.slice(2, -2), styles: { bold: !0 } } : { type: "text", text: n, styles: {} }
  ), s = [];
  for (const o of t.split(/\r?\n/)) {
    const n = o.trimEnd();
    if (!n.trim()) continue;
    const i = n.match(/^(#{1,3})\s+(.*)$/), c = n.match(/^\s*[-*•]\s+(.*)$/), d = n.match(/^\s*[0-9۰-۹]+[.)]\s+(.*)$/);
    i ? s.push({ id: G(), type: "heading", props: { ...e, level: i[1].length }, content: a(i[2]), children: [] }) : c ? s.push({ id: G(), type: "bulletListItem", props: e, content: a(c[1]), children: [] }) : d ? s.push({ id: G(), type: "numberedListItem", props: e, content: a(d[1]), children: [] }) : s.push({ id: G(), type: "paragraph", props: e, content: a(n), children: [] });
  }
  return s;
}
async function xn(t, e, a, s) {
  const o = /* @__PURE__ */ new Map();
  for (const l of e.timeLogRecords ?? []) o.set(l.syncId, l);
  const n = /* @__PURE__ */ new Map(), i = (l) => {
    let g = n.get(l.id);
    return g || (g = { ...l.settings ?? {} }, n.set(l.id, g)), g;
  }, c = async (l, g, h) => {
    const I = e.projects.find((w) => w.id === l);
    if (!I) return;
    const j = i(I), y = { ...j[vt] ?? {} };
    y[g] = h, j[vt] = y, await S(`/projects/${l}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: j })
    }), I.settings = j;
  }, d = /* @__PURE__ */ new Set();
  let r = 0;
  for (const l of t.timeLogs ?? []) {
    if (Oe("در حال اعمال زمان‌های ثبت‌شده", ++r, (t.timeLogs ?? []).length), l.deleted) {
      const m = e.logBySync.get(l.syncId), $ = m && e.tasks.find((b) => b.id === m.task_id);
      if (m && $)
        try {
          await S(
            `/plugins/${q}/projects/${$.project_id}/tasks/${$.id}/time-logs/${m.id}`,
            { method: "DELETE" }
          ), s.updatedTimeLogs += 1;
        } catch (b) {
          if (b instanceof _) throw b;
        }
      continue;
    }
    const g = pe(l), h = String(l.date ?? "").slice(0, 10);
    if (!g || !/^\d{4}-\d{2}-\d{2}$/.test(h)) continue;
    const I = e.logBySync.get(l.syncId);
    if (I) {
      const m = o.get(l.syncId);
      if (!m || Kt(m) === Kt(l) || Date.parse(l.updatedAt) <= Date.parse(m.updatedAt)) continue;
      const $ = e.tasks.find((b) => b.id === I.task_id);
      if (!$) continue;
      try {
        await S(
          `/plugins/${q}/projects/${$.project_id}/tasks/${$.id}/time-logs/${I.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ spent_date: h, minutes_spent: g, note: l.note ?? "" })
          }
        ), s.updatedTimeLogs += 1;
      } catch (b) {
        if (b instanceof _) throw b;
      }
      continue;
    }
    const j = e.taskBySync.get(l.taskSyncId);
    if (!j) continue;
    const y = e.localTimeLogs.find((m) => {
      const $ = (o.get(m.id) ? m.id : "") || "";
      return $ && !a.has($) && !d.has($) && m.task_id === j.id && String(m.spent_date).slice(0, 10) === h && Number(m.minutes_spent) === g && (m.note ?? "") === (l.note ?? "");
    });
    if (y) {
      await c(j.project_id, y.id, l.syncId), d.add(y.id);
      continue;
    }
    let w = null;
    try {
      w = await S(
        `/plugins/${q}/projects/${j.project_id}/tasks/${j.id}/time-logs`,
        {
          method: "POST",
          body: JSON.stringify({ spent_date: h, minutes_spent: g, note: l.note ?? "" })
        }
      );
    } catch (m) {
      if (m instanceof _) throw m;
      continue;
    }
    w?.id && await c(j.project_id, w.id, l.syncId), s.createdTimeLogs += 1;
  }
  d.size && (t.timeLogs = (t.timeLogs ?? []).filter((l) => !d.has(l.syncId)));
}
function Bn(t, e) {
  const a = (t || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), s = (e || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return ((a.length >= 2 ? a.slice(0, 4) : "P") + s.slice(-4)).slice(0, 10) || "PACA";
}
async function Mn(t, e) {
  const a = [];
  for (const s of t.projects) {
    if (!s.deleted) continue;
    const o = e.projectBySync.get(s.syncId);
    if (!o) continue;
    const n = new Set(e.tasks.filter((c) => c.project_id === o.id).map((c) => c.id));
    for (const c of e.localTimeLogs)
      n.has(c.task_id) && await S(
        `/plugins/${q}/projects/${o.id}/tasks/${c.task_id}/time-logs/${c.id}`,
        { method: "DELETE" }
      ).catch((d) => {
        if (d instanceof _) throw d;
      });
    try {
      await S(`/projects/${o.id}`, { method: "DELETE" });
    } catch (c) {
      if (c instanceof _) throw c;
      continue;
    }
    e.projectBySync.delete(s.syncId), e.projects = e.projects.filter((c) => c.id !== o.id);
    const i = /* @__PURE__ */ new Set();
    for (const [c, d] of e.taskBySync)
      d.project_id === o.id && (i.add(d.id), e.taskBySync.delete(c));
    for (const [c, d] of e.logBySync)
      i.has(d.task_id) && e.logBySync.delete(c);
    a.push(s.name);
  }
  return a;
}
function ie(t) {
  if (!t) return "";
  const e = [...t.projects].sort((n, i) => n.syncId.localeCompare(i.syncId)).map((n) => [n.syncId, n.name, n.description, n.updatedAt, !!n.deleted]), a = [...t.tasks].sort((n, i) => n.syncId.localeCompare(i.syncId)).map((n) => [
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
    JSON.stringify(n.driveFiles ? n.driveFiles.map((i) => i.id) : null),
    n.typeName ?? null,
    n.parentSyncId ?? null,
    n.storyPoints ?? null,
    n.sprintSyncId ?? null
  ]), s = [...t.timeLogs ?? []].sort((n, i) => n.syncId.localeCompare(i.syncId)).map((n) => [n.syncId, n.taskSyncId, n.date, n.minutes, n.note, n.updatedAt, !!n.deleted]), o = [...t.sprints ?? []].sort((n, i) => n.syncId.localeCompare(i.syncId)).map((n) => [n.syncId, n.projectSyncId, n.name, n.goal, n.startDate, n.endDate, n.status, n.updatedAt, !!n.deleted]);
  return JSON.stringify([e, a, s, o]);
}
const De = "paca-sync.task-base", re = (t) => t ? String(t).slice(0, 10) : null;
function Bt(t) {
  return Rt(
    JSON.stringify([
      t.projectSyncId,
      t.title,
      JSON.stringify(t.description ?? null),
      t.importance ?? 0,
      JSON.stringify(t.tags ?? []),
      t.statusName ?? null,
      t.assignee ?? null,
      re(t.startDate),
      re(t.dueDate),
      !!t.deleted,
      JSON.stringify(t.fields ?? null),
      JSON.stringify(t.driveFiles ? t.driveFiles.map((e) => e.id) : null),
      t.typeName ?? null,
      t.parentSyncId ?? null,
      t.storyPoints ?? null,
      t.sprintSyncId ?? null
    ])
  );
}
function Jn() {
  try {
    const t = localStorage.getItem(De);
    if (!t) return null;
    const e = JSON.parse(t);
    return e && e.link === mt() && e.tasks && typeof e.tasks == "object" ? e.tasks : null;
  } catch {
    return null;
  }
}
function Rn(t) {
  try {
    const e = {};
    for (const a of t) e[a.syncId] = Bt(a);
    localStorage.setItem(De, JSON.stringify({ link: mt(), tasks: e }));
  } catch {
  }
}
const Fn = "1970-01-01T00:00:00Z";
function Un(t, e, a) {
  if (!e) return 0;
  const s = new Map(e.tasks.map((n) => [n.syncId, n]));
  let o = 0;
  for (const n of t.tasks) {
    const i = s.get(n.syncId);
    if (!i) continue;
    const c = Bt(n);
    if (c === Bt(i)) continue;
    const d = a?.[n.syncId], r = Date.parse(n.createdAt ?? ""), l = Date.parse(n.updatedAt ?? ""), g = Date.parse(i.createdAt ?? ""), h = Number.isFinite(r) && Number.isFinite(l) && Number.isFinite(g) && r - g > 6e4 && l - r < 15 * 6e4;
    (d ? d === c : h) && (n.updatedAt = Fn, o += 1);
  }
  return o;
}
function Hn(t) {
  if (!t || !t.trim()) return null;
  try {
    const e = JSON.parse(t);
    return ue(e) ? e : null;
  } catch {
    return null;
  }
}
const Ce = "paca-sync.known-projects";
function zn() {
  try {
    const t = localStorage.getItem(Ce);
    if (!t) return null;
    const e = JSON.parse(t);
    return Array.isArray(e) ? new Set(e.map(String)) : null;
  } catch {
    return null;
  }
}
function Yn(t) {
  try {
    localStorage.setItem(Ce, JSON.stringify(t));
  } catch {
  }
}
function Kn(t, e, a) {
  const s = (/* @__PURE__ */ new Date()).toISOString(), o = [], n = /* @__PURE__ */ new Set();
  a && ![...a].some((r) => e.has(r)) && (a = null);
  const i = t.projects.map((r) => r.deleted ? (n.add(r.syncId), r) : a && a.has(r.syncId) && !e.has(r.syncId) ? (n.add(r.syncId), o.push(r.name), { ...r, deleted: !0, updatedAt: s }) : r);
  if (!n.size) return { bundle: t, deletedHere: o };
  const c = t.tasks.map(
    (r) => n.has(r.projectSyncId) && !r.deleted ? { ...r, deleted: !0, updatedAt: s } : r
  ), d = t.timeLogs?.map(
    (r) => n.has(r.projectSyncId) && !r.deleted ? { ...r, deleted: !0, updatedAt: s } : r
  );
  return { bundle: { ...t, projects: i, tasks: c, ...d ? { timeLogs: d } : {} }, deletedHere: o };
}
let X = null;
const pt = "paca-sync.quick";
function Gn() {
  try {
    const t = JSON.parse(localStorage.getItem(pt) || "null");
    return t && typeof t.stamp == "string" ? t : null;
  } catch {
    return null;
  }
}
function mt() {
  try {
    return `${Se()}:${JSON.stringify(ot())}`;
  } catch {
    return "";
  }
}
async function qn(t, e) {
  const a = await Ae();
  try {
    a ? localStorage.setItem(pt, JSON.stringify({ stamp: a, file: Rt(t), here: e, link: mt() })) : localStorage.removeItem(pt);
  } catch {
  }
}
function Wn() {
  try {
    localStorage.removeItem(pt);
  } catch {
  }
}
function Qn(t = {}) {
  return X || (X = (async () => {
    const e = () => Date.now();
    try {
      if (!ot())
        return {
          outcome: "NOT_LINKED",
          message: "هنوز به گوگل درایو یا گیت‌هاب وصل نشده.",
          at: e()
        };
      if (!Ie())
        return {
          outcome: "NEEDS_PERMISSION",
          message: "برای همگام‌سازی، دسترسی گوگل را دوباره تأیید کنید.",
          at: e()
        };
      t.onPhase?.("در حال خواندن فایل همگام‌سازی…");
      const a = await ln(), s = Hn(a);
      if (!t.force && s && !Vt()) {
        const f = Gn();
        if (f && f.link === mt() && f.file === Rt(a)) {
          const k = await Ae();
          if (k && k === f.stamp)
            return console.info("[paca-sync] nothing changed; full read skipped"), { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${f.here}`, at: e() };
        }
      }
      Wn();
      const o = await _n(s).catch((f) => (console.warn("[paca-sync] owner sync failed", String(f)), s?.owner));
      t.onPhase?.("در حال خواندن داده‌های پاکا…");
      const n = Date.now(), i = await Nn(
        (f, k) => t.onPhase?.(`در حال خواندن داده‌های پاکا… (${f} از ${k} پروژه)`)
      );
      console.info(`[paca-sync] read Paca in ${Date.now() - n} ms`), await Pn(i, s);
      const c = En(i, s?.sync?.rev ?? 0), d = Un(c, s, Jn());
      d && console.info(`[paca-sync] ${d} unedited local tasks take the file's copy`);
      const r = zn(), { bundle: l, deletedHere: g } = Kn(
        fe(c, s) ?? c,
        new Set(i.projectBySync.keys()),
        r
      ), h = await Mn(l, i), I = new Set((s?.timeLogs ?? []).map((f) => f.syncId));
      oe((f) => t.onPhase?.(f));
      const j = Date.now(), y = await On(l, i, I).finally(() => oe(null));
      console.info(`[paca-sync] applied in ${Date.now() - j} ms`);
      const w = ie(s), m = ie(l), $ = y.createdProjects + y.createdTasks + y.updatedProjects + y.updatedTasks + y.createdTimeLogs + y.updatedTimeLogs + y.sprints + g.length + h.length;
      let b = a;
      const H = (o?.name ?? "") !== (s?.owner?.name ?? "");
      if (w !== m || !s || H || Vt()) {
        t.onPhase?.("در حال نوشتن فایل همگام‌سازی…");
        const f = Math.max(s?.sync?.rev ?? 0, 0) + 1, k = {
          ...l,
          ...o ? { owner: o } : {},
          exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
          sync: {
            rev: f,
            updatedBy: Se() === "github" ? "paca-github" : "paca-web",
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        };
        b = JSON.stringify(k), await un(b);
      }
      Yn(y.presentProjects), Rn(l.tasks);
      const J = l.tasks.filter(
        (f) => !f.deleted && !i.taskBySync.has(f.syncId)
      ), A = (f) => String(f).replace(/\d/g, (k) => "۰۱۲۳۴۵۶۷۸۹"[Number(k)]), u = [];
      y.createdProjects && u.push(`${A(y.createdProjects)} پروژهٔ جدید`), y.createdTasks && u.push(`${A(y.createdTasks)} کار جدید`), y.updatedProjects && u.push(`${A(y.updatedProjects)} پروژهٔ به‌روزشده`), y.updatedTasks && u.push(`${A(y.updatedTasks)} کار به‌روزشده`), y.createdTimeLogs && u.push(`${A(y.createdTimeLogs)} زمان ثبت‌شدهٔ جدید`), y.sprints && u.push(`${A(y.sprints)} اسپرینت جدید یا به‌روزشده`), y.updatedTimeLogs && u.push(`${A(y.updatedTimeLogs)} زمان به‌روزشده`), g.length && u.push(`حذف پروژهٔ ${g.map((f) => `«${f}»`).join("، ")} در فایل ثبت شد`), h.length && u.push(`پروژهٔ ${h.map((f) => `«${f}»`).join("، ")} که جای دیگر حذف شده بود این‌جا هم حذف شد`);
      const p = `در این دستگاه: ${A(i.projects.length + y.createdProjects)} پروژه و ${A(i.taskBySync.size)} کار (کارها در «بک‌لاگ محصول» هر پروژه).`;
      if (!y.failures.length && !J.length && $ === 0 && i.timeLogRecords && await qn(b, p), y.failures.length || J.length) {
        const f = y.failures.slice(0, 3).join("؛ "), k = y.failures.length > 3 ? ` و ${A(y.failures.length - 3)} مورد دیگر` : "";
        return {
          outcome: "PARTIAL",
          message: `همگام‌سازی ناقص ماند: ${A(Math.max(J.length, y.failures.length))} مورد از فایل به پاکا نیامد.` + (f ? ` ${f}${k}.` : "") + (u.length ? ` انجام‌شده: ${u.join("، ")}.` : "") + ` ${p}`,
          at: e(),
          created: y.createdProjects + y.createdTasks + y.createdTimeLogs,
          updated: y.updatedProjects + y.updatedTasks + y.updatedTimeLogs,
          failures: y.failures
        };
      }
      return $ > 0 ? {
        outcome: "MERGED",
        message: `همگام‌سازی انجام شد؛ ${u.join("، ")}. ${p}`,
        at: e(),
        created: y.createdProjects + y.createdTasks + y.createdTimeLogs,
        updated: y.updatedProjects + y.updatedTasks + y.updatedTimeLogs
      } : s ? w !== m ? {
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
const Zn = "/api/v1", Le = "paca-agent-autojoin.done";
async function tt(t, e, a) {
  try {
    const s = await fetch(Zn + e, {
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
function ct(t) {
  if (Array.isArray(t)) return t;
  const e = t;
  return (e?.items ?? e?.projects ?? e?.agents ?? []) || [];
}
function Vn() {
  try {
    return new Set(JSON.parse(localStorage.getItem(Le) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
let kt = !1, ce = null;
async function Ut(t = !1) {
  if (kt) return 0;
  const e = await te();
  if (!t && e && e === ce) return 0;
  try {
    if (localStorage.getItem("paca-agent-autojoin") === "off") return 0;
  } catch {
  }
  kt = !0;
  let a = 0;
  try {
    const s = ct(await tt("GET", "/agents/")).filter((i) => i.id);
    if (!s.length) return 0;
    const o = ct(await tt("GET", "/projects?page_size=100")).filter((i) => i.id), n = Vn();
    for (const i of o) {
      const c = String(i.id), d = s.filter((h) => !n.has(`${c}:${h.id}`));
      if (!d.length) continue;
      const r = ct(await tt("GET", `/projects/${c}/members?page_size=100`)), l = new Set(r.map((h) => String(h.agent_id ?? "")).filter(Boolean)), g = d.filter((h) => !l.has(String(h.id)));
      for (const h of d) l.has(String(h.id)) && n.add(`${c}:${h.id}`);
      if (g.length) {
        const h = ct(await tt("GET", `/projects/${c}/roles`)), I = h.find((j) => String(j.name).toLowerCase() === "editor") ?? h.find((j) => String(j.name).toLowerCase() === "admin") ?? h[0];
        if (!I) continue;
        for (const j of g)
          await tt("POST", `/projects/${c}/members`, {
            agent_id: j.id,
            role_ids: [I.id]
          }) && (a++, n.add(`${c}:${j.id}`));
      }
    }
    try {
      localStorage.setItem(Le, JSON.stringify([...n]));
    } catch {
    }
    ce = await te();
  } finally {
    kt = !1;
  }
  return a;
}
setTimeout(() => void Ut(), 8e3);
setInterval(() => void Ut(), 6e4);
window.addEventListener("paca-sync-merged", () => void Ut(!0));
let de = 0;
async function ht(t = !1) {
  if (!(!ot() || !on() || !Ie()) && !location.pathname.includes("/plugin-pages/com.karnameh.drive-sync") && !(!t && Date.now() - de < 2e4)) {
    de = Date.now();
    try {
      const e = await Qn();
      rn(e), (e.outcome === "MERGED" || e.outcome === "PARTIAL") && (pn(), window.dispatchEvent(new CustomEvent("paca-sync-merged", { detail: e })));
    } catch {
    }
  }
}
setTimeout(() => void ht(!0), 6e3);
setInterval(() => void ht(), 6e4);
document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" && ht();
});
window.addEventListener("online", () => void ht(!0));
