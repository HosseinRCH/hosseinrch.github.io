const ee = "pacaDriveFiles";
function ve(t) {
  const e = t?.[ee];
  if (Array.isArray(e))
    return e.filter(
      (a) => !!a && typeof a == "object" && typeof a.id == "string"
    );
}
function dt(t) {
  return Array.isArray(t.driveFiles) ? { [ee]: t.driveFiles } : {};
}
const Ee = ["word_count", "price_per_word", "amount"];
function Pe(t) {
  const e = {};
  for (const a of Ee) {
    const s = t?.[a], i = typeof s == "number" ? s : typeof s == "string" && s.trim() !== "" ? Number(s) : NaN;
    Number.isFinite(i) && (e[a] = i);
  }
  return Object.keys(e).length ? e : void 0;
}
function Ct(t) {
  return JSON.stringify([t.name ?? "", t.goal ?? null, q(t.startDate), q(t.endDate), t.status ?? "planned"]);
}
function ne(t) {
  if (!t || typeof t != "object") return !1;
  const e = t;
  return e.format === "paca-sync" && Array.isArray(e.projects) && Array.isArray(e.tasks);
}
const Bt = (t) => {
  const e = Date.parse(t ?? "");
  return Number.isNaN(e) ? 0 : e;
}, _t = (t, e) => Bt(t.updatedAt) >= Bt(e.updatedAt) ? { ...e, ...t } : { ...t, ...e };
function se(t, e) {
  if (!t) return e;
  if (!e) return t;
  const a = /* @__PURE__ */ new Map();
  for (const i of e.projects) a.set(i.syncId, i);
  for (const i of t.projects) {
    const n = a.get(i.syncId);
    a.set(i.syncId, n ? _t(i, n) : i);
  }
  const s = /* @__PURE__ */ new Map();
  for (const i of e.tasks) s.set(i.syncId, i);
  for (const i of t.tasks) {
    const n = s.get(i.syncId);
    s.set(i.syncId, n ? _t(i, n) : i);
  }
  return {
    // Keep top-level keys Paca does not use (e.g. timeEntries from the offline apps).
    ...e,
    ...t,
    ...Oe(t, e),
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
function Oe(t, e) {
  const a = {}, s = [
    ["timeEntries", "id"],
    ["timeLogs", "syncId"],
    ["sprints", "syncId"]
  ];
  for (const [i, n] of s) {
    const r = t[i], c = e[i];
    if (!Array.isArray(r) && !Array.isArray(c)) continue;
    const o = /* @__PURE__ */ new Map();
    for (const d of c ?? []) o.set(String(d[n]), d);
    for (const d of r ?? []) {
      const f = o.get(String(d[n]));
      o.set(String(d[n]), f ? _t(d, f) : d);
    }
    a[i] = Array.from(o.values());
  }
  return a;
}
function et(t) {
  return JSON.stringify([t.name ?? "", t.description ?? ""]);
}
function Mt(t) {
  return JSON.stringify([
    t.title ?? "",
    t.description ?? null,
    t.importance ?? 0,
    t.tags ?? [],
    t.statusName ?? null,
    q(t.startDate),
    q(t.dueDate),
    t.fields ?? null,
    t.driveFiles ? t.driveFiles.map((e) => e.id) : null,
    ...t.typeName !== void 0 ? [t.typeName] : [],
    ...Array.isArray(t.assignees) ? ["a:" + [...t.assignees].sort().join("|")] : [],
    ...t.parentSyncId !== void 0 ? [t.parentSyncId] : [],
    ...t.storyPoints !== void 0 ? [t.storyPoints] : [],
    ...t.sprintSyncId !== void 0 ? ["s:" + (t.sprintSyncId ?? "")] : []
  ]);
}
function q(t) {
  if (!t) return null;
  const e = Date.parse(t);
  return Number.isNaN(e) ? null : new Date(e).toISOString().slice(0, 10);
}
function Rt(t) {
  return JSON.stringify([
    t.taskSyncId ?? "",
    (t.date ?? "").slice(0, 10),
    ae(t),
    t.note ?? ""
  ]);
}
function ae(t) {
  const e = Number(t.minutes);
  if (Number.isFinite(e) && e > 0) return Math.round(e);
  const a = Number(t.seconds);
  return Number.isFinite(a) && a > 0 ? Math.max(1, Math.round(a / 60)) : 0;
}
const De = "https://api.github.com", Le = "paca.sync.github";
function C() {
  try {
    const t = localStorage.getItem(Le), e = t ? JSON.parse(t) : null;
    return e && e.repo && e.token ? e : null;
  } catch {
    return null;
  }
}
async function It(t, e, a = {}) {
  return await fetch(`${De}${e}`, {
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
function jt(t, e) {
  throw t.status === 401 ? new Error("توکن گیت‌هاب نامعتبر یا منقضی است") : t.status === 403 ? new Error("توکن اجازهٔ دسترسی ندارد (Contents: Read and write لازم است)") : t.status === 404 ? new Error("مخزن پیدا نشد یا توکن به آن دسترسی ندارد") : new Error(`${e}: GitHub ${t.status}`);
}
const ie = (t) => t.split("/").map(encodeURIComponent).join("/");
function xe(t) {
  const e = new TextEncoder().encode(t);
  let a = "";
  for (let s = 0; s < e.length; s += 32768)
    a += String.fromCharCode(...e.subarray(s, s + 32768));
  return btoa(a);
}
const kt = "paca-sync.json.gz", Dt = () => typeof CompressionStream < "u" && typeof DecompressionStream < "u", oe = "paca.sync.github.legacy-etag";
async function Ce(t) {
  const e = new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(e).arrayBuffer());
}
async function Be(t) {
  const e = new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(e).text();
}
function Me(t) {
  let e = "";
  for (let a = 0; a < t.length; a += 32768) e += String.fromCharCode(...t.subarray(a, a + 32768));
  return btoa(e);
}
function Re(t) {
  const e = atob(t.replace(/\s/g, "")), a = new Uint8Array(e.length);
  for (let s = 0; s < e.length; s++) a[s] = e.charCodeAt(s);
  return a;
}
async function nt(t, e, a) {
  const s = await It(
    t.token,
    `/repos/${t.repo}/contents/${ie(e)}?ref=${encodeURIComponent(t.branch || "main")}`,
    a ? { headers: { "If-None-Match": a } } : {}
  );
  if (s.status === 304) return { state: "same" };
  if (s.status === 404) return { state: "missing" };
  s.ok || jt(s, "read");
  const i = s.headers.get("ETag") ?? "", n = await s.json();
  if (n.content && n.encoding === "base64") return { state: "new", bytes: Re(n.content), sha: n.sha, etag: i };
  const r = await It(t.token, `/repos/${t.repo}/git/blobs/${n.sha}`, {
    headers: { Accept: "application/vnd.github.raw+json" }
  });
  return r.ok || jt(r, "read"), { state: "new", bytes: new Uint8Array(await r.arrayBuffer()), sha: n.sha, etag: i };
}
let R = null, H = null, O = null, st = !1, L = null;
const at = (t, e) => `${t.repo}@${t.branch}:${e}`;
function Je() {
  return !!C() && Dt() && st;
}
function Fe(t) {
  try {
    const e = JSON.parse(localStorage.getItem(oe) || "null");
    return e && e.key === at(t, t.path) ? String(e.etag) : null;
  } catch {
    return null;
  }
}
function re(t, e) {
  try {
    localStorage.setItem(oe, JSON.stringify({ key: at(t, t.path), etag: e }));
  } catch {
  }
}
const $t = (t) => new TextDecoder().decode(t);
async function ce(t) {
  const e = at(t, t.path), a = H && H.key === e ? H : null, s = await nt(t, t.path, a?.etag);
  if (s.state === "same" && a)
    return O = a.sha, a.text;
  if (s.state === "missing")
    return O = null, H = null, "";
  if (s.state !== "new") return ce({ ...t });
  const i = $t(s.bytes);
  return H = { key: e, etag: s.etag, sha: s.sha, text: i }, O = s.sha, i;
}
function Jt(t) {
  try {
    const e = JSON.parse(t);
    return ne(e) ? e : null;
  } catch {
    return null;
  }
}
async function de() {
  const t = C();
  if (!t) throw new Error("unlinked");
  if (!Dt()) return ce(t);
  const e = at(t, kt), a = R && R.key === e ? R : null, s = Fe(t), [i, n] = await Promise.all([nt(t, kt, a?.etag), nt(t, t.path, s)]);
  let r = null;
  if (i.state === "same" && a)
    r = a.text, O = a.sha;
  else if (i.state === "new")
    r = a && a.sha === i.sha ? a.text : await Be(i.bytes), R = { key: e, etag: i.etag, sha: i.sha, text: r }, O = i.sha;
  else {
    if (i.state === "same")
      return R = null, de();
    O = null, R = null;
  }
  st = !1, L = null;
  let c = null;
  if (n.state === "new")
    c = $t(n.bytes), L = n.etag;
  else if (n.state === "same" && r === null) {
    const o = await nt(t, t.path);
    o.state === "new" && (c = $t(o.bytes), L = o.etag);
  }
  if (r === null)
    return (c !== null || n.state !== "missing") && (st = !0), c ?? "";
  if (c !== null) {
    const o = Jt(r), d = Jt(c);
    if (o && d) {
      const f = se(o, d), g = JSON.stringify(f);
      if (g !== r)
        return st = !0, console.info("[paca-sync] merged the old paca-sync.json written by an older build"), g;
    }
    L && re(t, L), L = null;
  }
  return r;
}
async function Ft(t, e, a, s) {
  return It(t.token, `/repos/${t.repo}/contents/${ie(e)}`, {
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
async function Ue(t) {
  const e = C();
  if (!e) throw new Error("unlinked");
  const a = Dt(), s = a ? kt : e.path, i = a ? Me(await Ce(t)) : xe(t);
  let n = await Ft(e, s, i, O);
  if (n.status === 409 || n.status === 422) {
    const d = await nt(e, s);
    O = d.state === "new" ? d.sha : null, n = await Ft(e, s, i, O);
  }
  n.ok || jt(n, "write"), O = (await n.json()).content?.sha ?? null;
  const c = at(e, s), o = O ? { key: c, etag: "", sha: O, text: t } : null;
  a ? (R = o, st = !1, L && re(e, L), L = null) : H = o;
}
function le() {
  return C() ? "github" : me() ? "drive" : null;
}
const F = "https://www.googleapis.com/drive/v3", He = "https://www.googleapis.com/upload/drive/v3", Ut = "Paca", mt = "paca-sync.json", Ht = "application/vnd.google-apps.folder", W = "paca.sync.token", ue = "paca.sync.link", ze = "paca.sync.auto", Ye = "paca.sync.status";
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
let P = lt(sessionStorage, W) ?? lt(localStorage, W);
function bt() {
  return P && P.value && P.exp - 6e4 > Date.now() ? P.value : null;
}
function fe() {
  return C() ? !0 : !!(P && P.value && P.exp - 6e4 > Date.now()) || pt();
}
const Ke = "paca.google.desktop", At = "paca.google.refresh", Ge = "https://oauth2.googleapis.com/token";
function pe() {
  return window.pacaNative;
}
function ye() {
  const t = lt(localStorage, Ke);
  return t && t.id && t.secret ? t : null;
}
function qe() {
  return !!(localStorage.getItem(At) && ye());
}
let ge = localStorage.getItem("paca.google.nativeSilent") === "1";
function pt() {
  return qe() || !!pe() && ge;
}
function zt(t, e) {
  P = { value: t, exp: Date.now() + Math.max(60, Number(e) || 3600) * 1e3 }, ut(sessionStorage, W, P), ut(localStorage, W, P);
}
let Z = null;
function Lt() {
  return Z || (Z = (async () => {
    try {
      const t = localStorage.getItem(At), e = ye();
      if (t && e) {
        const i = await (await fetch(Ge, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ client_id: e.id, client_secret: e.secret, refresh_token: t, grant_type: "refresh_token" })
        })).json().catch(() => ({}));
        return i.access_token ? (zt(i.access_token, i.expires_in || 3600), !0) : ((i.error === "invalid_grant" || i.error === "invalid_client" || i.error === "unauthorized_client") && localStorage.removeItem(At), !1);
      }
      const a = pe();
      if (a) {
        const s = await a("googleToken", "0").catch(() => "");
        if (s)
          return zt(s, 3300), !0;
        ge = !1, localStorage.removeItem("paca.google.nativeSilent");
      }
      return !1;
    } catch {
      return !1;
    } finally {
      window.setTimeout(() => Z = null, 0);
    }
  })(), Z);
}
async function We() {
  const t = bt();
  return t || (pt() && await Lt() ? bt() : null);
}
window.setInterval(() => {
  pt() && (!P || P.exp - 5 * 6e4 < Date.now()) && Lt();
}, 6e4);
pt() && !bt() && Lt();
async function Qe() {
  const t = await We();
  if (t) return t;
  throw new Error("auth");
}
function it() {
  return C() ? { folderId: "", fileId: "github" } : me();
}
function me() {
  const t = lt(localStorage, ue);
  return t && t.fileId ? t : null;
}
function Ze(t) {
  ut(localStorage, ue, t);
}
function Ve() {
  try {
    return localStorage.getItem(ze) !== "false";
  } catch {
    return !0;
  }
}
function Xe(t) {
  ut(localStorage, Ye, t);
}
async function M(t, e = {}) {
  const a = await Qe(), s = await fetch(t, {
    ...e,
    cache: "no-store",
    headers: { ...e.headers ?? {}, Authorization: `Bearer ${a}` }
  });
  if (s.status === 401) {
    P = null;
    try {
      sessionStorage.removeItem(W), localStorage.removeItem(W);
    } catch {
    }
    throw new Error("auth");
  }
  if (!s.ok) throw new Error(`drive ${s.status}`);
  return s;
}
const tn = (t, e) => `${F}/files?${new URLSearchParams({
  q: t,
  fields: e,
  spaces: "drive",
  pageSize: "10"
}).toString()}`;
async function ht(t, e) {
  return (await (await M(tn(t, e))).json()).files ?? [];
}
async function en() {
  const e = (await (await M(`${F}/about?fields=user(emailAddress)`)).json()).user?.emailAddress;
  let s = (await ht(
    `name = '${Ut}' and mimeType = '${Ht}' and 'root' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  s || (s = (await (await M(`${F}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: Ut, mimeType: Ht })
  })).json()).id);
  let n = (await ht(
    `name = '${mt}' and '${s}' in parents and trashed = false`,
    "files(id)"
  ))[0]?.id;
  if (!n) {
    const c = await ht(
      `name = '${mt}' and 'root' in parents and trashed = false`,
      "files(id)"
    );
    c[0] && (await M(
      `${F}/files/${c[0].id}?addParents=${s}&removeParents=root&fields=id`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{}"
      }
    ), n = c[0].id);
  }
  n || (n = (await (await M(`${F}/files?fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: mt,
      parents: [s],
      mimeType: "application/json"
    })
  })).json()).id);
  const r = { folderId: s, fileId: n, email: e };
  return Ze(r), r;
}
function Yt() {
  return C() ? Je() : !1;
}
let J = null;
async function Kt(t) {
  const e = await (await M(`${F}/files/${t}?fields=md5Checksum,size`)).json();
  if (e.md5Checksum && J && J.fileId === t && J.md5 === e.md5Checksum)
    return J.text;
  const s = await (await M(`${F}/files/${t}?alt=media`)).text();
  return J = e.md5Checksum ? { fileId: t, md5: e.md5Checksum, text: s } : null, s;
}
async function nn() {
  if (C()) return de();
  const t = it();
  if (!t) throw new Error("unlinked");
  try {
    return await Kt(t.fileId);
  } catch (e) {
    if (String(e?.message).includes("404")) {
      const a = await en();
      return await Kt(a.fileId);
    }
    throw e;
  }
}
async function sn(t) {
  if (C()) return Ue(t);
  const e = it();
  if (!e) throw new Error("unlinked");
  const a = await M(
    `${He}/files/${e.fileId}?uploadType=media&fields=id,md5Checksum`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: t
    }
  );
  try {
    const s = await a.json();
    J = s.md5Checksum ? { fileId: e.fileId, md5: s.md5Checksum, text: t } : null;
  } catch {
    J = null;
  }
}
let rt = null;
function an() {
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
function on() {
  try {
    const t = an();
    t && t.invalidateQueries();
  } catch {
  }
  try {
    document.dispatchEvent(new Event("visibilitychange")), window.dispatchEvent(new Event("focus"));
  } catch {
  }
}
async function Gt() {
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
function he(t) {
  let e = 2166136261, a = 0;
  for (let s = 0; s < t.length; s += 1) {
    const i = t.charCodeAt(s);
    e = Math.imul(e ^ i, 16777619), a = Math.imul(a, 31) + i | 0;
  }
  return `${t.length}:${(e >>> 0).toString(36)}:${(a >>> 0).toString(36)}`;
}
const rn = [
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
async function we() {
  const t = globalThis;
  if (!t.__pacaDb || !t.__pacaPg?.run || t.__pacaPgClosed) return null;
  try {
    return await t.__pacaPg.run(async () => {
      const e = [];
      for (const a of rn) {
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
const cn = "/api/v1", E = "pacaSyncId", z = "pacaSyncSeen", Y = "pacaSyncUpdatedAt", Tt = "pacaSyncTimeLogs", Nt = "pacaSyncSprints", G = "com.paca.time-logging";
class S extends Error {
}
async function Se(t) {
  try {
    const e = await w(`/projects/${t}/task-types`);
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof S) throw e;
    return [];
  }
}
async function dn(t) {
  const e = [];
  let a = null;
  try {
    for (let s = 0; s < 20; s += 1) {
      const i = new URLSearchParams({ page_size: "100" });
      a && i.set("cursor", a);
      const n = await w(`/projects/${t}/sprints?${i.toString()}`);
      if (Array.isArray(n)) return n;
      if (e.push(...n.items ?? []), a = n.next_cursor ?? null, !a) break;
    }
  } catch (s) {
    if (s instanceof S) throw s;
  }
  return e;
}
const qt = 45e3;
async function w(t, e) {
  const a = performance.now();
  try {
    return await ln(t, e);
  } finally {
    const s = performance.now() - a;
    s > 300 && console.info(`[paca-sync] slow ${e?.method ?? "GET"} ${t.split("?")[0]} ${Math.round(s)} ms`);
  }
}
async function ln(t, e) {
  const a = fetch(`${cn}${t}`, {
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
        () => r(new Error(`پاکا به درخواست ${t.split("?")[0]} پس از ${qt / 1e3} ثانیه جواب نداد`)),
        qt
      )
    )
  ]);
  if (s.status === 401) throw new S("unauthorized");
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
async function un() {
  const t = [];
  let e = 1;
  for (; ; ) {
    const a = await w(
      `/projects?page=${e}&page_size=100`
    ), s = a.items ?? [];
    t.push(...s);
    const i = typeof a.total == "number" ? a.total : t.length;
    if (s.length === 0 || t.length >= i || e > 50) break;
    e += 1;
  }
  return t;
}
let wt = !0;
async function fn(t) {
  try {
    return await Wt(t, wt);
  } catch (e) {
    if (!wt || e instanceof S) throw e;
    return wt = !1, Wt(t, !1);
  }
}
async function Wt(t, e) {
  const a = [];
  let s = null;
  for (; ; ) {
    const i = new URLSearchParams({ page_size: "200" });
    e && i.set("include", "assignees"), s && i.set("cursor", s);
    const n = await w(
      `/projects/${t}/tasks?${i.toString()}`
    );
    if (a.push(...n.items ?? []), s = n.next_cursor ?? null, !s) break;
  }
  return a;
}
async function _e(t) {
  try {
    const e = await w(
      `/projects/${t}/task-statuses`
    );
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof S) throw e;
    return [];
  }
}
async function Ie(t) {
  try {
    const e = await w(
      `/projects/${t}/members?page_size=100`
    );
    return Array.isArray(e) ? e : e.items ?? [];
  } catch (e) {
    if (e instanceof S) throw e;
    return [];
  }
}
const yt = (t) => t && (t.full_name || t.agent_name || t.username) || "", je = "paca.sync.ownerAlias";
let V;
async function ke() {
  if (V !== void 0) return V;
  try {
    const t = await w("/users/me");
    V = { id: t?.id, name: t?.full_name || t?.username || "" };
  } catch (t) {
    if (t instanceof S) throw t;
    V = null;
  }
  return V;
}
function $e() {
  try {
    return localStorage.getItem(je) ?? "";
  } catch {
    return "";
  }
}
const be = (t) => !t.agent_name && (!t.member_type || t.member_type === "user" || t.member_type === "human");
function vt(t, e) {
  return !e || !be(t) ? !1 : t.user_id && e.id ? t.user_id === e.id : !!e.name && yt(t) === e.name;
}
function pn(t, e) {
  const a = $e();
  return a && vt(t, e) ? a : yt(t);
}
const Et = /* @__PURE__ */ new Map();
async function yn(t) {
  let e = Et.get(t);
  return e || (e = await Ie(t), Et.set(t, e)), e;
}
async function Qt(t, e) {
  if (!Array.isArray(t.assignees)) return;
  const a = await yn(e);
  if (!a.length) return;
  const s = await ke(), i = [];
  for (const n of t.assignees) {
    let r = a.find((c) => yt(c) === n);
    if (!r && n === $e() && (r = a.find((c) => vt(c, s))), !r) {
      const c = a.find((o) => vt(o, s)) ?? a.filter(be).at(0);
      if (c && !a.some((o) => o.agent_name === n)) {
        r = c;
        try {
          localStorage.setItem(je, n);
        } catch {
        }
      }
    }
    r && !i.includes(r.id) && i.push(r.id);
  }
  return i;
}
const gn = (t, e) => t.length === e.length && [...t].sort().join() === [...e].sort().join();
function mn(t) {
  return t ? Array.isArray(t.assignee_ids) ? t.assignee_ids : (t.assignees ?? []).map((e) => e.id) : [];
}
async function hn(t, e) {
  const a = await wn(t);
  if (a) return a;
  const s = await Sn(t);
  if (s) return s;
  const i = [];
  for (const n of e)
    try {
      const r = await w(
        `/plugins/${G}/projects/${t}/tasks/${n}/time-logs`
      );
      i.push(...Array.isArray(r) ? r : r?.logs ?? []);
    } catch (r) {
      if (r instanceof S) throw r;
      return null;
    }
  return i;
}
const Zt = (t) => `regexp_replace(regexp_replace(to_char(${t} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US'), '0+$', ''), '\\.$', '') || 'Z'`;
async function wn(t) {
  const e = globalThis;
  if (!e.__pacaDb || !e.__pacaPg?.run || e.__pacaPgClosed) return null;
  try {
    return ((await e.__pacaPg.run(
      () => e.__pacaDb.query(
        `SELECT l.id::text AS id, l.task_id::text AS task_id, l.member_id::text AS member_id,
					to_char(l.spent_date, 'YYYY-MM-DD') || 'T00:00:00Z' AS spent_date,
					l.minutes_spent, l.note, ${Zt("l.created_at")} AS created_at, ${Zt("l.updated_at")} AS updated_at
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
async function Sn(t) {
  const e = [];
  for (let a = 1; a <= 200; a += 1) {
    let s;
    try {
      s = await w(
        `/plugins/${G}/projects/${t}/time-logs?page_size=100&page=${a}`
      );
    } catch (r) {
      if (r instanceof S) throw r;
      return null;
    }
    const i = Array.isArray(s) ? s : s?.logs ?? [];
    e.push(...i);
    const n = Array.isArray(s) ? e.length : s?.total ?? e.length;
    if (i.length === 0 || e.length >= n || Array.isArray(s)) break;
  }
  return e;
}
function K() {
  return typeof crypto < "u" && "randomUUID" in crypto ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const e = Math.random() * 16 | 0;
    return (t === "x" ? e : e & 3 | 8).toString(16);
  });
}
async function _n(t) {
  const e = await un(), a = [], s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
  let c = [], o = !1;
  for (let u = 0; u < e.length; u += 1) {
    const p = e[u].id, y = await fn(p);
    if (a.push(...y), s.set(p, await _e(p)), i.set(p, await Se(p)), n.set(p, await dn(p)), c) {
      const b = y.length ? await hn(p, y.map((v) => v.id)) : [];
      b === null ? c = null : y.length && (o = !0, c.push(...b), b.length && r.set(p, await Ie(p)));
    }
    t?.(u + 1, e.length);
  }
  const d = [], f = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), l = (/* @__PURE__ */ new Date()).toISOString();
  for (const u of e) {
    const p = { ...u.settings ?? {} }, y = et({
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: u.created_at
    });
    let b = !1, v = typeof p[E] == "string" ? p[E] : "";
    v || (v = K(), p[E] = v, b = !0);
    const T = typeof p[z] == "string" ? p[z] : null;
    let D;
    T === null ? (p[z] = y, p[Y] = u.created_at, D = u.created_at, b = !0) : T !== y ? (p[z] = y, p[Y] = l, D = l, b = !0) : D = typeof p[Y] == "string" ? p[Y] : u.created_at, b && (await w(`/projects/${u.id}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: p })
    }), u.settings = p), g.set(u.id, v), f.set(v, u), d.push({
      syncId: v,
      name: u.name,
      description: u.description ?? "",
      createdAt: u.created_at,
      updatedAt: D
    });
  }
  const _ = [], $ = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
  for (const u of e) {
    const p = u.settings?.[Nt] ?? {};
    for (const y of n.get(u.id) ?? []) {
      const b = typeof p[y.id] == "string" ? p[y.id] : y.id;
      h.set(y.id, b), $.set(b, y), _.push({
        syncId: b,
        projectSyncId: g.get(u.id) ?? "",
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
  const m = [], k = /* @__PURE__ */ new Map(), I = await ke();
  Et.clear();
  for (const u of a) {
    const p = { ...u.custom_fields ?? {} };
    let y = typeof p[E] == "string" ? p[E] : "";
    if (!y) {
      y = K();
      const B = await w(
        `/projects/${u.project_id}/tasks/${u.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            custom_fields: { ...p, [E]: y }
          })
        }
      );
      B?.updated_at && (u.updated_at = B.updated_at);
    }
    k.set(y, u);
    const b = (s.get(u.project_id) ?? []).find(
      (B) => B.id === u.status_id
    ), v = (u.assignees ?? []).map((B) => pn(B, I)).filter(Boolean), T = {
      syncId: y,
      projectSyncId: g.get(u.project_id) ?? "",
      title: u.title,
      description: u.description ?? null,
      importance: u.importance ?? 0,
      tags: u.tags ?? [],
      createdAt: u.created_at,
      updatedAt: u.updated_at ?? u.created_at,
      startDate: u.start_date ?? null,
      dueDate: u.due_date ?? null
    }, D = Pe(u.custom_fields);
    D && (T.fields = D);
    const Q = ve(u.custom_fields);
    Q && (T.driveFiles = Q), b && (T.statusName = b.name, T.statusCategory = b.category), u.assignees && (T.assignee = v[0] ?? null, T.assignees = v);
    const ot = (i.get(u.project_id) ?? []).find((B) => B.id === u.task_type_id);
    T.typeName = ot ? ot.name : null, T.storyPoints = typeof u.story_points == "number" ? u.story_points : null, T.sprintSyncId = u.sprint_id ? h.get(u.sprint_id) ?? null : null, m.push(T);
  }
  {
    const u = /* @__PURE__ */ new Map();
    for (const [p, y] of k) u.set(y.id, p);
    a.forEach((p, y) => {
      const b = m[y];
      b.parentSyncId = p.parent_task_id ? u.get(p.parent_task_id) ?? null : null;
    });
  }
  const A = new Map(a.map((u) => [u.id, u])), U = new Map(e.map((u) => [u.id, u])), j = /* @__PURE__ */ new Map();
  let N = null;
  if (c && o) {
    N = [];
    for (const p of c) {
      const y = A.get(p.task_id);
      if (!y) continue;
      const v = U.get(y.project_id)?.settings?.[Tt] ?? {}, T = typeof v[p.id] == "string" ? v[p.id] : p.id;
      j.set(T, p);
      const D = Number(p.minutes_spent) || 0, Q = (r.get(y.project_id) ?? []).find(
        (ot) => ot.id === p.member_id
      );
      N.push({
        syncId: T,
        taskSyncId: String(y.custom_fields?.[E] ?? ""),
        projectSyncId: g.get(y.project_id) ?? "",
        date: String(p.spent_date ?? "").slice(0, 10),
        minutes: D,
        seconds: D * 60,
        note: p.note ?? "",
        ...Q ? { member: yt(Q) } : {},
        createdAt: p.created_at,
        updatedAt: p.updated_at || p.created_at
      });
    }
    const u = /* @__PURE__ */ new Map();
    for (const [p, y] of k) u.set(y.id, p);
    for (const p of N)
      if (!p.taskSyncId) {
        const y = j.get(p.syncId);
        p.taskSyncId = (y && u.get(y.task_id)) ?? "";
      }
  }
  return {
    projects: e,
    tasks: a,
    projectRecords: d,
    taskRecords: m,
    projectBySync: f,
    taskBySync: k,
    statusesByProject: s,
    typesByProject: i,
    sprintRecords: _,
    sprintBySync: $,
    timeLogRecords: N,
    logBySync: j,
    localTimeLogs: c ?? []
  };
}
function In(t, e) {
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
async function jn(t, e, a) {
  const s = {
    title: e.title || "(بدون عنوان)",
    custom_fields: { ...dt(e), [E]: e.syncId }
  };
  try {
    return await w(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        ...s,
        custom_fields: { ...e.fields ?? {}, ...dt(e), [E]: e.syncId },
        description: Ot(e) ?? void 0,
        importance: e.importance ?? 0,
        tags: e.tags ?? [],
        ...Pt(e, null, a)
      })
    });
  } catch (i) {
    if (i instanceof S) throw i;
    const n = await w(`/projects/${t}/tasks`, {
      method: "POST",
      body: JSON.stringify(s)
    }).catch((c) => {
      throw c instanceof S ? c : new Error(`${x(i)} / ${x(c)}`);
    }), r = [
      { description: Ot(e) ?? void 0 },
      { importance: e.importance ?? 0 },
      { tags: e.tags ?? [] },
      ...e.fields ? [{ custom_fields: { ...e.fields, ...dt(e), [E]: e.syncId } }] : [],
      ...Object.entries(Pt(e, null, a)).map(([c, o]) => ({ [c]: o }))
    ];
    for (const c of r)
      try {
        await w(`/projects/${t}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(c)
        });
      } catch (o) {
        if (o instanceof S) throw o;
      }
    return n;
  }
}
async function kn(t, e) {
  if (!e) return 0;
  const a = new Set(e.projects.map((n) => n.syncId)), s = (n) => (n || "").replace(/\s+/g, " ").trim();
  let i = 0;
  for (const n of e.projects) {
    if (n.deleted || t.projectBySync.has(n.syncId)) continue;
    const r = t.projectRecords.filter(
      (g) => !a.has(g.syncId) && s(g.name) === s(n.name)
    );
    if (r.length !== 1) continue;
    const c = r[0], o = t.projectBySync.get(c.syncId);
    if (!o) continue;
    const d = { ...o.settings ?? {}, [E]: n.syncId };
    await w(`/projects/${o.id}`, { method: "PATCH", body: JSON.stringify({ settings: d }) }), o.settings = d;
    const f = c.syncId;
    t.projectBySync.delete(f), t.projectBySync.set(n.syncId, o), c.syncId = n.syncId;
    for (const g of t.taskRecords) g.projectSyncId === f && (g.projectSyncId = n.syncId);
    for (const g of t.timeLogRecords ?? []) g.projectSyncId === f && (g.projectSyncId = n.syncId);
    i += 1;
  }
  return i;
}
async function $n(t, e, a = /* @__PURE__ */ new Set()) {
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
    const d = e.projectBySync.get(o.syncId);
    if (o.deleted) continue;
    if (!d) {
      let l;
      try {
        l = await w("/projects", {
          method: "POST",
          body: JSON.stringify({
            name: o.name,
            description: o.description ?? "",
            task_id_prefix: vn(o.name, o.syncId),
            settings: {
              [E]: o.syncId,
              [z]: et(o),
              [Y]: o.updatedAt
            }
          })
        });
      } catch (_) {
        if (_ instanceof S) throw _;
        s.failures.push(`پروژهٔ «${o.name}» ساخته نشد: ${x(_)}`);
        continue;
      }
      r.set(o.syncId, l.id), e.projectBySync.has(o.syncId) || e.projectBySync.set(o.syncId, l), s.presentProjects.push(o.syncId), s.createdProjects += 1;
      continue;
    }
    r.set(o.syncId, d.id), s.presentProjects.push(o.syncId);
    const f = i.get(o.syncId);
    if (!f || et(f) === et(o) || Date.parse(o.updatedAt) <= Date.parse(f.updatedAt)) continue;
    const g = { ...d.settings ?? {} };
    g[E] = o.syncId, g[z] = et(o), g[Y] = o.updatedAt;
    try {
      await w(`/projects/${d.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: o.name,
          description: o.description ?? "",
          settings: g
        })
      }), s.updatedProjects += 1;
    } catch (l) {
      if (l instanceof S) throw l;
      s.failures.push(`پروژهٔ «${o.name}» به‌روز نشد: ${x(l)}`);
    }
  }
  const c = [];
  for (const o of t.tasks) {
    const d = e.taskBySync.get(o.syncId);
    if (!d && o.deleted) continue;
    if (!d) {
      const h = r.get(o.projectSyncId);
      if (!h) {
        const m = t.projects.find((k) => k.syncId === o.projectSyncId);
        s.failures.push(
          m ? `کار «${o.title}» منتقل نشد: پروژهٔ «${m.name}» در این دستگاه ساخته نشد` : `کار «${o.title}» منتقل نشد: پروژهٔ آن در فایل همگام‌سازی نیست`
        );
        continue;
      }
      try {
        let m = e.statusesByProject.get(h) ?? [];
        m.length || (m = await _e(h).catch((I) => {
          if (I instanceof S) throw I;
          return [];
        }), m.length && e.statusesByProject.set(h, m));
        const k = await jn(h, o, m);
        if (k?.id) {
          const I = await Qt(o, h).catch(() => {
          });
          I?.length && await w(`/projects/${h}/tasks/${k.id}`, {
            method: "PATCH",
            body: JSON.stringify({ assignee_ids: I })
          }).catch((A) => {
            if (A instanceof S) throw A;
          }), e.taskBySync.set(o.syncId, { ...k, project_id: h }), c.push(o);
        }
        s.createdTasks += 1;
      } catch (m) {
        if (m instanceof S) throw m;
        s.failures.push(`کار «${o.title}» ساخته نشد: ${x(m)}`);
      }
      continue;
    }
    const f = n.get(o.syncId);
    if (!f || Mt(f) === Mt(o) || Date.parse(o.updatedAt) <= Date.parse(f.updatedAt)) continue;
    c.push(o);
    const g = { ...d.custom_fields ?? {} }, l = await Qt(o, d.project_id).catch((h) => {
      if (h instanceof S) throw h;
    }), _ = l && !gn(l, mn(d)) ? { assignee_ids: l } : {}, $ = (h) => w(`/projects/${d.project_id}/tasks/${d.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        title: o.title,
        description: Ot(o) ?? void 0,
        importance: o.importance ?? 0,
        tags: o.tags ?? [],
        custom_fields: { ...g, ...h ? o.fields ?? {} : {}, ...dt(o), [E]: o.syncId },
        ...Pt(o, d, e.statusesByProject.get(d.project_id) ?? []),
        ..._
      })
    });
    try {
      try {
        await $(!0);
      } catch (h) {
        if (h instanceof S || !o.fields) throw h;
        await $(!1);
      }
      s.updatedTasks += 1;
    } catch (h) {
      if (h instanceof S) throw h;
      s.failures.push(`کار «${o.title}» به‌روز نشد: ${x(h)}`);
    }
  }
  if (await bn(t, e, s), await An(c, e, s), e.timeLogRecords && Array.isArray(t.timeLogs))
    try {
      await Nn(t, e, a, s);
    } catch (o) {
      if (o instanceof S) throw o;
      s.failures.push(`زمان‌های ثبت‌شده منتقل نشدند: ${x(o)}`);
    }
  return s;
}
async function bn(t, e, a) {
  if (!Array.isArray(t.sprints)) return;
  const s = new Map(e.sprintRecords.map((n) => [n.syncId, n])), i = (n) => n && !Number.isNaN(Date.parse(n)) ? new Date(n).toISOString() : null;
  for (const n of t.sprints) {
    if (n.deleted) continue;
    const r = e.projectBySync.get(n.projectSyncId);
    if (!r) continue;
    const c = e.sprintBySync.get(n.syncId), o = {
      name: n.name || "اسپرینت",
      goal: n.goal ?? null,
      start_date: i(n.startDate),
      end_date: i(n.endDate)
    };
    try {
      if (!c) {
        let f = null;
        for (const l of [n.status, "planned"])
          try {
            f = await w(`/projects/${r.id}/sprints`, {
              method: "POST",
              body: JSON.stringify({ ...o, status: l })
            });
            break;
          } catch (_) {
            if (_ instanceof S || l === "planned") throw _;
          }
        if (!f?.id) continue;
        e.sprintBySync.set(n.syncId, f);
        const g = { ...r.settings ?? {} };
        g[Nt] = { ...g[Nt] ?? {}, [f.id]: n.syncId }, await w(`/projects/${r.id}`, { method: "PATCH", body: JSON.stringify({ settings: g }) }), r.settings = g, a.sprints += 1;
        continue;
      }
      const d = s.get(n.syncId);
      if (!d || Ct(d) === Ct(n) || Date.parse(n.updatedAt) <= Date.parse(d.updatedAt)) continue;
      try {
        await w(`/projects/${r.id}/sprints/${c.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...o, status: n.status })
        });
      } catch (f) {
        if (f instanceof S || n.status !== "completed") throw f;
        await w(`/projects/${r.id}/sprints/${c.id}`, { method: "PATCH", body: JSON.stringify(o) }), await w(`/projects/${r.id}/sprints/${c.id}/complete`, { method: "POST", body: "{}" });
      }
      a.sprints += 1;
    } catch (d) {
      if (d instanceof S) throw d;
      a.failures.push(`اسپرینت «${n.name}» منتقل نشد: ${x(d)}`);
    }
  }
}
async function An(t, e, a) {
  const s = [...t].sort((i, n) => +(n.typeName === "Epic") - +(i.typeName === "Epic"));
  for (const i of s) {
    if (i.typeName === void 0 && i.parentSyncId === void 0 && i.storyPoints === void 0) continue;
    const n = e.taskBySync.get(i.syncId);
    if (!n) continue;
    const r = {};
    if (i.typeName !== void 0) {
      e.typesByProject.has(n.project_id) || e.typesByProject.set(n.project_id, await Se(n.project_id));
      let c = e.typesByProject.get(n.project_id) ?? [], o = i.typeName ? c.find((f) => f.name === i.typeName) : void 0;
      if (i.typeName && !o)
        try {
          const f = await w(`/projects/${n.project_id}/task-types`, {
            method: "POST",
            body: JSON.stringify({ name: i.typeName })
          });
          f?.id && (o = f, c = [...c, f], e.typesByProject.set(n.project_id, c));
        } catch (f) {
          if (f instanceof S) throw f;
        }
      const d = o ? o.id : null;
      (o || i.typeName === null) && (n.task_type_id ?? null) !== d && (r.task_type_id = d);
    }
    if (i.parentSyncId !== void 0) {
      const c = i.parentSyncId ? e.taskBySync.get(i.parentSyncId) : void 0, o = c && c.project_id === n.project_id ? c.id : null;
      i.parentSyncId && !c || (n.parent_task_id ?? null) !== o && (r.parent_task_id = o);
    }
    if (i.sprintSyncId !== void 0) {
      const c = i.sprintSyncId ? e.sprintBySync.get(i.sprintSyncId) : void 0, o = c && c.project_id === n.project_id ? c.id : null;
      i.sprintSyncId && !o || (n.sprint_id ?? null) !== o && (r.sprint_id = o);
    }
    if (i.storyPoints !== void 0 && (n.story_points ?? null) !== i.storyPoints && (r.story_points = i.storyPoints), !!Object.keys(r).length)
      try {
        const c = await w(`/projects/${n.project_id}/tasks/${n.id}`, {
          method: "PATCH",
          body: JSON.stringify(r)
        });
        e.taskBySync.set(i.syncId, { ...n, ...r, ...c?.id ? c : {}, project_id: n.project_id });
      } catch (c) {
        if (c instanceof S) throw c;
        a.failures.push(`نوع یا والد کار «${i.title}» تنظیم نشد: ${x(c)}`);
      }
  }
}
function Pt(t, e, a) {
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
    r !== void 0 && q(r) !== q(e?.[n] ?? null) && (r === null ? s[n] = null : Number.isNaN(Date.parse(r)) || (s[n] = new Date(r).toISOString()));
  }
  return s;
}
function Ot(t) {
  const e = t.description;
  if (Array.isArray(e)) return e;
  const a = typeof e == "string" ? e : t.descriptionMarkdown ?? null;
  return typeof a != "string" ? e ?? null : Tn(a);
}
function Tn(t) {
  const e = { textColor: "default", backgroundColor: "default", textAlignment: "right" }, a = (i) => i.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(
    (n) => n.startsWith("**") && n.endsWith("**") ? { type: "text", text: n.slice(2, -2), styles: { bold: !0 } } : { type: "text", text: n, styles: {} }
  ), s = [];
  for (const i of t.split(/\r?\n/)) {
    const n = i.trimEnd();
    if (!n.trim()) continue;
    const r = n.match(/^(#{1,3})\s+(.*)$/), c = n.match(/^\s*[-*•]\s+(.*)$/), o = n.match(/^\s*[0-9۰-۹]+[.)]\s+(.*)$/);
    r ? s.push({ id: K(), type: "heading", props: { ...e, level: r[1].length }, content: a(r[2]), children: [] }) : c ? s.push({ id: K(), type: "bulletListItem", props: e, content: a(c[1]), children: [] }) : o ? s.push({ id: K(), type: "numberedListItem", props: e, content: a(o[1]), children: [] }) : s.push({ id: K(), type: "paragraph", props: e, content: a(n), children: [] });
  }
  return s;
}
async function Nn(t, e, a, s) {
  const i = /* @__PURE__ */ new Map();
  for (const d of e.timeLogRecords ?? []) i.set(d.syncId, d);
  const n = /* @__PURE__ */ new Map(), r = (d) => {
    let f = n.get(d.id);
    return f || (f = { ...d.settings ?? {} }, n.set(d.id, f)), f;
  }, c = async (d, f, g) => {
    const l = e.projects.find((h) => h.id === d);
    if (!l) return;
    const _ = r(l), $ = { ..._[Tt] ?? {} };
    $[f] = g, _[Tt] = $, await w(`/projects/${d}`, {
      method: "PATCH",
      body: JSON.stringify({ settings: _ })
    }), l.settings = _;
  }, o = /* @__PURE__ */ new Set();
  for (const d of t.timeLogs ?? []) {
    if (d.deleted) {
      const m = e.logBySync.get(d.syncId), k = m && e.tasks.find((I) => I.id === m.task_id);
      if (m && k)
        try {
          await w(
            `/plugins/${G}/projects/${k.project_id}/tasks/${k.id}/time-logs/${m.id}`,
            { method: "DELETE" }
          ), s.updatedTimeLogs += 1;
        } catch (I) {
          if (I instanceof S) throw I;
        }
      continue;
    }
    const f = ae(d), g = String(d.date ?? "").slice(0, 10);
    if (!f || !/^\d{4}-\d{2}-\d{2}$/.test(g)) continue;
    const l = e.logBySync.get(d.syncId);
    if (l) {
      const m = i.get(d.syncId);
      if (!m || Rt(m) === Rt(d) || Date.parse(d.updatedAt) <= Date.parse(m.updatedAt)) continue;
      const k = e.tasks.find((I) => I.id === l.task_id);
      if (!k) continue;
      try {
        await w(
          `/plugins/${G}/projects/${k.project_id}/tasks/${k.id}/time-logs/${l.id}`,
          {
            method: "PATCH",
            body: JSON.stringify({ spent_date: g, minutes_spent: f, note: d.note ?? "" })
          }
        ), s.updatedTimeLogs += 1;
      } catch (I) {
        if (I instanceof S) throw I;
      }
      continue;
    }
    const _ = e.taskBySync.get(d.taskSyncId);
    if (!_) continue;
    const $ = e.localTimeLogs.find((m) => {
      const k = (i.get(m.id) ? m.id : "") || "";
      return k && !a.has(k) && !o.has(k) && m.task_id === _.id && String(m.spent_date).slice(0, 10) === g && Number(m.minutes_spent) === f && (m.note ?? "") === (d.note ?? "");
    });
    if ($) {
      await c(_.project_id, $.id, d.syncId), o.add($.id);
      continue;
    }
    let h = null;
    try {
      h = await w(
        `/plugins/${G}/projects/${_.project_id}/tasks/${_.id}/time-logs`,
        {
          method: "POST",
          body: JSON.stringify({ spent_date: g, minutes_spent: f, note: d.note ?? "" })
        }
      );
    } catch (m) {
      if (m instanceof S) throw m;
      continue;
    }
    h?.id && await c(_.project_id, h.id, d.syncId), s.createdTimeLogs += 1;
  }
  o.size && (t.timeLogs = (t.timeLogs ?? []).filter((d) => !o.has(d.syncId)));
}
function vn(t, e) {
  const a = (t || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), s = (e || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return ((a.length >= 2 ? a.slice(0, 4) : "P") + s.slice(-4)).slice(0, 10) || "PACA";
}
async function En(t, e) {
  const a = [];
  for (const s of t.projects) {
    if (!s.deleted) continue;
    const i = e.projectBySync.get(s.syncId);
    if (!i) continue;
    const n = new Set(e.tasks.filter((c) => c.project_id === i.id).map((c) => c.id));
    for (const c of e.localTimeLogs)
      n.has(c.task_id) && await w(
        `/plugins/${G}/projects/${i.id}/tasks/${c.task_id}/time-logs/${c.id}`,
        { method: "DELETE" }
      ).catch((o) => {
        if (o instanceof S) throw o;
      });
    try {
      await w(`/projects/${i.id}`, { method: "DELETE" });
    } catch (c) {
      if (c instanceof S) throw c;
      continue;
    }
    e.projectBySync.delete(s.syncId), e.projects = e.projects.filter((c) => c.id !== i.id);
    const r = /* @__PURE__ */ new Set();
    for (const [c, o] of e.taskBySync)
      o.project_id === i.id && (r.add(o.id), e.taskBySync.delete(c));
    for (const [c, o] of e.logBySync)
      r.has(o.task_id) && e.logBySync.delete(c);
    a.push(s.name);
  }
  return a;
}
function Vt(t) {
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
function Pn(t) {
  if (!t || !t.trim()) return null;
  try {
    const e = JSON.parse(t);
    return ne(e) ? e : null;
  } catch {
    return null;
  }
}
const Ae = "paca-sync.known-projects";
function On() {
  try {
    const t = localStorage.getItem(Ae);
    if (!t) return null;
    const e = JSON.parse(t);
    return Array.isArray(e) ? new Set(e.map(String)) : null;
  } catch {
    return null;
  }
}
function Dn(t) {
  try {
    localStorage.setItem(Ae, JSON.stringify(t));
  } catch {
  }
}
function Ln(t, e, a) {
  const s = (/* @__PURE__ */ new Date()).toISOString(), i = [], n = /* @__PURE__ */ new Set();
  a && ![...a].some((d) => e.has(d)) && (a = null);
  const r = t.projects.map((d) => d.deleted ? (n.add(d.syncId), d) : a && a.has(d.syncId) && !e.has(d.syncId) ? (n.add(d.syncId), i.push(d.name), { ...d, deleted: !0, updatedAt: s }) : d);
  if (!n.size) return { bundle: t, deletedHere: i };
  const c = t.tasks.map(
    (d) => n.has(d.projectSyncId) && !d.deleted ? { ...d, deleted: !0, updatedAt: s } : d
  ), o = t.timeLogs?.map(
    (d) => n.has(d.projectSyncId) && !d.deleted ? { ...d, deleted: !0, updatedAt: s } : d
  );
  return { bundle: { ...t, projects: r, tasks: c, ...o ? { timeLogs: o } : {} }, deletedHere: i };
}
let X = null;
const ft = "paca-sync.quick";
function xn() {
  try {
    const t = JSON.parse(localStorage.getItem(ft) || "null");
    return t && typeof t.stamp == "string" ? t : null;
  } catch {
    return null;
  }
}
function Te() {
  try {
    return `${le()}:${JSON.stringify(it())}`;
  } catch {
    return "";
  }
}
async function Cn(t, e) {
  const a = await we();
  try {
    a ? localStorage.setItem(ft, JSON.stringify({ stamp: a, file: he(t), here: e, link: Te() })) : localStorage.removeItem(ft);
  } catch {
  }
}
function Bn() {
  try {
    localStorage.removeItem(ft);
  } catch {
  }
}
function Mn(t = {}) {
  return X || (X = (async () => {
    const e = () => Date.now();
    try {
      if (!it())
        return {
          outcome: "NOT_LINKED",
          message: "هنوز به گوگل درایو یا گیت‌هاب وصل نشده.",
          at: e()
        };
      if (!fe())
        return {
          outcome: "NEEDS_PERMISSION",
          message: "برای همگام‌سازی، دسترسی گوگل را دوباره تأیید کنید.",
          at: e()
        };
      t.onPhase?.("در حال خواندن فایل همگام‌سازی…");
      const a = await nn(), s = Pn(a);
      if (!t.force && s && !Yt()) {
        const j = xn();
        if (j && j.link === Te() && j.file === he(a)) {
          const N = await we();
          if (N && N === j.stamp)
            return console.info("[paca-sync] nothing changed; full read skipped"), { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${j.here}`, at: e() };
        }
      }
      Bn(), t.onPhase?.("در حال خواندن داده‌های پاکا…");
      const i = Date.now(), n = await _n(
        (j, N) => t.onPhase?.(`در حال خواندن داده‌های پاکا… (${j} از ${N} پروژه)`)
      );
      console.info(`[paca-sync] read Paca in ${Date.now() - i} ms`), await kn(n, s);
      const r = In(n, s?.sync?.rev ?? 0), c = On(), { bundle: o, deletedHere: d } = Ln(
        se(r, s) ?? r,
        new Set(n.projectBySync.keys()),
        c
      ), f = await En(o, n), g = new Set((s?.timeLogs ?? []).map((j) => j.syncId)), l = await $n(o, n, g), _ = Vt(s), $ = Vt(o), h = l.createdProjects + l.createdTasks + l.updatedProjects + l.updatedTasks + l.createdTimeLogs + l.updatedTimeLogs + l.sprints + d.length + f.length;
      let m = a;
      if (_ !== $ || !s || Yt()) {
        t.onPhase?.("در حال نوشتن فایل همگام‌سازی…");
        const j = Math.max(s?.sync?.rev ?? 0, 0) + 1, N = {
          ...o,
          exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
          sync: {
            rev: j,
            updatedBy: le() === "github" ? "paca-github" : "paca-web",
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        };
        m = JSON.stringify(N), await sn(m);
      }
      Dn(l.presentProjects);
      const k = o.tasks.filter(
        (j) => !j.deleted && !n.taskBySync.has(j.syncId)
      ), I = (j) => String(j).replace(/\d/g, (N) => "۰۱۲۳۴۵۶۷۸۹"[Number(N)]), A = [];
      l.createdProjects && A.push(`${I(l.createdProjects)} پروژهٔ جدید`), l.createdTasks && A.push(`${I(l.createdTasks)} کار جدید`), l.updatedProjects && A.push(`${I(l.updatedProjects)} پروژهٔ به‌روزشده`), l.updatedTasks && A.push(`${I(l.updatedTasks)} کار به‌روزشده`), l.createdTimeLogs && A.push(`${I(l.createdTimeLogs)} زمان ثبت‌شدهٔ جدید`), l.sprints && A.push(`${I(l.sprints)} اسپرینت جدید یا به‌روزشده`), l.updatedTimeLogs && A.push(`${I(l.updatedTimeLogs)} زمان به‌روزشده`), d.length && A.push(`حذف پروژهٔ ${d.map((j) => `«${j}»`).join("، ")} در فایل ثبت شد`), f.length && A.push(`پروژهٔ ${f.map((j) => `«${j}»`).join("، ")} که جای دیگر حذف شده بود این‌جا هم حذف شد`);
      const U = `در این دستگاه: ${I(n.projects.length + l.createdProjects)} پروژه و ${I(n.taskBySync.size)} کار (کارها در «بک‌لاگ محصول» هر پروژه).`;
      if (!l.failures.length && !k.length && h === 0 && n.timeLogRecords && await Cn(m, U), l.failures.length || k.length) {
        const j = l.failures.slice(0, 3).join("؛ "), N = l.failures.length > 3 ? ` و ${I(l.failures.length - 3)} مورد دیگر` : "";
        return {
          outcome: "PARTIAL",
          message: `همگام‌سازی ناقص ماند: ${I(Math.max(k.length, l.failures.length))} مورد از فایل به پاکا نیامد.` + (j ? ` ${j}${N}.` : "") + (A.length ? ` انجام‌شده: ${A.join("، ")}.` : "") + ` ${U}`,
          at: e(),
          created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
          updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs,
          failures: l.failures
        };
      }
      return h > 0 ? {
        outcome: "MERGED",
        message: `همگام‌سازی انجام شد؛ ${A.join("، ")}. ${U}`,
        at: e(),
        created: l.createdProjects + l.createdTasks + l.createdTimeLogs,
        updated: l.updatedProjects + l.updatedTasks + l.updatedTimeLogs
      } : s ? _ !== $ ? {
        outcome: "PUSHED",
        message: "تغییرات پاکا ذخیره شد.",
        at: e()
      } : { outcome: "UP_TO_DATE", message: `همه‌چیز به‌روز است. ${U}`, at: e() } : {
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
const Rn = "/api/v1", Ne = "paca-agent-autojoin.done";
async function tt(t, e, a) {
  try {
    const s = await fetch(Rn + e, {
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
function Jn() {
  try {
    return new Set(JSON.parse(localStorage.getItem(Ne) || "[]"));
  } catch {
    return /* @__PURE__ */ new Set();
  }
}
let St = !1, Xt = null;
async function xt(t = !1) {
  if (St) return 0;
  const e = await Gt();
  if (!t && e && e === Xt) return 0;
  try {
    if (localStorage.getItem("paca-agent-autojoin") === "off") return 0;
  } catch {
  }
  St = !0;
  let a = 0;
  try {
    const s = ct(await tt("GET", "/agents/")).filter((r) => r.id);
    if (!s.length) return 0;
    const i = ct(await tt("GET", "/projects?page_size=100")).filter((r) => r.id), n = Jn();
    for (const r of i) {
      const c = String(r.id), o = s.filter((l) => !n.has(`${c}:${l.id}`));
      if (!o.length) continue;
      const d = ct(await tt("GET", `/projects/${c}/members?page_size=100`)), f = new Set(d.map((l) => String(l.agent_id ?? "")).filter(Boolean)), g = o.filter((l) => !f.has(String(l.id)));
      for (const l of o) f.has(String(l.id)) && n.add(`${c}:${l.id}`);
      if (g.length) {
        const l = ct(await tt("GET", `/projects/${c}/roles`)), _ = l.find(($) => String($.name).toLowerCase() === "editor") ?? l.find(($) => String($.name).toLowerCase() === "admin") ?? l[0];
        if (!_) continue;
        for (const $ of g)
          await tt("POST", `/projects/${c}/members`, {
            agent_id: $.id,
            role_ids: [_.id]
          }) && (a++, n.add(`${c}:${$.id}`));
      }
    }
    try {
      localStorage.setItem(Ne, JSON.stringify([...n]));
    } catch {
    }
    Xt = await Gt();
  } finally {
    St = !1;
  }
  return a;
}
setTimeout(() => void xt(), 8e3);
setInterval(() => void xt(), 6e4);
window.addEventListener("paca-sync-merged", () => void xt(!0));
let te = 0;
async function gt(t = !1) {
  if (!(!it() || !Ve() || !fe()) && !location.pathname.includes("/plugin-pages/com.karnameh.drive-sync") && !(!t && Date.now() - te < 2e4)) {
    te = Date.now();
    try {
      const e = await Mn();
      Xe(e), (e.outcome === "MERGED" || e.outcome === "PARTIAL") && (on(), window.dispatchEvent(new CustomEvent("paca-sync-merged", { detail: e })));
    } catch {
    }
  }
}
setTimeout(() => void gt(!0), 6e3);
setInterval(() => void gt(), 6e4);
document.addEventListener("visibilitychange", () => {
  document.visibilityState === "visible" && gt();
});
window.addEventListener("online", () => void gt(!0));
