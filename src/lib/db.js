import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db as firestore } from "@/lib/firebase";

const ENTITIES = [
  "AgentRun",
  "Badge",
  "Bookmark",
  "Capsule",
  "ContactMessage",
  "Conversation",
  "CustomLens",
  "ErrorLog",
  "FocusSession",
  "Folder",
  "Goal",
  "Memory",
  "Message",
  "Project",
  "Prompt",
  "Settings",
  "Task",
  "User",
];

function matchesQuery(record, filterObj) {
  if (!filterObj) return true;
  for (const [key, cond] of Object.entries(filterObj)) {
    const val = record?.[key];
    if (cond && typeof cond === "object" && !Array.isArray(cond)) {
      if ("$gte" in cond && !(val >= cond.$gte)) return false;
      if ("$lte" in cond && !(val <= cond.$lte)) return false;
      if ("$gt" in cond && !(val > cond.$gt)) return false;
      if ("$lt" in cond && !(val < cond.$lt)) return false;
      if ("$ne" in cond && val === cond.$ne) return false;
      if ("$exists" in cond) {
        const exists = val !== undefined && val !== null && val !== "";
        if (cond.$exists ? !exists : exists) return false;
      }
    } else if (cond !== undefined && val !== cond) {
      return false;
    }
  }
  return true;
}

function sortItems(items, sort) {
  if (!sort) return items;
  const desc = sort.startsWith("-");
  const field = desc ? sort.slice(1) : sort;
  return [...items].sort((a, b) => {
    const av = a?.[field] ?? "";
    const bv = b?.[field] ?? "";
    if (av < bv) return desc ? 1 : -1;
    if (av > bv) return desc ? -1 : 1;
    return 0;
  });
}

function computeAggregate(records, { dateBucket, groupBy } = {}) {
  if (dateBucket?.field) {
    const counts = new Map();
    for (const r of records) {
      const val = String(r?.[dateBucket.field] ?? "").slice(0, 10);
      if (!val) continue;
      counts.set(val, (counts.get(val) ?? 0) + 1);
    }
    return { rows: Array.from(counts.entries()).map(([date, count]) => ({ date, count })) };
  }
  if (groupBy) {
    const counts = new Map();
    for (const r of records) {
      const key = r?.[groupBy] ?? "general";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return { rows: Array.from(counts.entries()).map(([val, count]) => ({ [groupBy]: val, count })) };
  }
  return { rows: [] };
}

function makeClientEntity(name) {
  const col = () => collection(firestore, name);
  const currentUid = () => auth.currentUser?.uid || null;

  async function fetchOwned(all = false) {
    const uid = currentUid();
    if (name === "Prompt" || all) {
      const snap = await getDocs(col());
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
    if (!uid) return [];
    const q = query(col(), where("uid", "==", uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  return {
    async list({ sort, limit = 100, all = false } = {}) {
      const items = sortItems(await fetchOwned(all), sort).slice(0, limit);
      return { items, total: items.length };
    },
    async upsert(id, data = {}) {
      const uid = currentUid() || id || "anon";
      const now = new Date().toISOString();
      const ref = doc(firestore, name, id);
      const existing = await getDoc(ref).catch(() => null);
      const created_date = existing?.exists?.() ? existing.data()?.created_date || now : data.created_date || now;
      const payload = { ...data, uid, created_date, updated_date: now };
      await setDoc(ref, payload, { merge: true });
      return { id, ...payload };
    },
    async filter(filterObj = {}, { sort, limit = 100 } = {}) {
      const all = await fetchOwned();
      const items = sortItems(all.filter((r) => matchesQuery(r, filterObj)), sort).slice(0, limit);
      return { items, total: items.length };
    },
    async get(id) {
      const snap = await getDoc(doc(firestore, name, id));
      if (!snap.exists()) {
        const err = new Error(`${name} not found`);
        err.status = 404;
        throw err;
      }
      return { id: snap.id, ...snap.data() };
    },
    async create(data = {}) {
      const uid = currentUid() || "anon";
      const now = new Date().toISOString();
      const payload = { ...data, uid, created_date: data.created_date || now, updated_date: now };
      const ref = await addDoc(col(), payload);
      return { id: ref.id, ...payload };
    },
    async bulkCreate(items = []) {
      const uid = currentUid() || "anon";
      const now = new Date().toISOString();
      const batch = writeBatch(firestore);
      const created = [];
      for (const data of items) {
        const ref = doc(col());
        const payload = { ...data, uid, created_date: data.created_date || now, updated_date: now };
        batch.set(ref, payload);
        created.push({ id: ref.id, ...payload });
      }
      await batch.commit();
      return created;
    },
    async update(id, patch = {}) {
      const ref = doc(firestore, name, id);
      const nextPatch = { ...patch, updated_date: new Date().toISOString() };
      await updateDoc(ref, nextPatch);
      return { id, ...nextPatch };
    },
    async delete(id) {
      await deleteDoc(doc(firestore, name, id));
      return { deleted: true, id };
    },
    async deleteMany(filterObj = {}) {
      const all = await fetchOwned();
      const targets = all.filter((r) => matchesQuery(r, filterObj));
      const batch = writeBatch(firestore);
      for (const r of targets) batch.delete(doc(firestore, name, r.id));
      await batch.commit();
      return { deleted: targets.length };
    },
    async count(filterObj = {}) {
      const all = await fetchOwned();
      return all.filter((r) => matchesQuery(r, filterObj)).length;
    },
    async aggregate(opts = {}) {
      const all = await fetchOwned();
      return computeAggregate(all, opts);
    },
  };
}

function toFsValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) return { arrayValue: { values: val.map(toFsValue) } };
  if (typeof val === "object") {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFsValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFsValue(v) {
  if (!v || typeof v !== "object") return null;
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("stringValue" in v) return v.stringValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFsValue);
  if ("mapValue" in v) {
    const obj = {};
    for (const [k, val] of Object.entries(v.mapValue.fields || {})) obj[k] = fromFsValue(val);
    return obj;
  }
  return null;
}

function docFromFs(fsDoc) {
  const id = fsDoc.name.split("/").pop();
  const data = {};
  for (const [k, v] of Object.entries(fsDoc.fields || {})) data[k] = fromFsValue(v);
  return { id, ...data };
}

export function createServerDb(idToken, uid) {
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
  const headers = (extra = {}) => ({
    "Content-Type": "application/json",
    ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    ...extra,
  });

  async function fsFetch(path, init = {}) {
    const res = await fetch(`${baseUrl}${path}`, { ...init, headers: headers(init.headers) });
    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      const err = new Error(`Firestore error (${res.status}): ${errText}`);
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  function makeServerEntity(name) {
    async function fetchOwned(extraWhere) {
      const structuredQuery = { from: [{ collectionId: name }] };
      const filters = [];
      if (uid && name !== "Prompt") {
        filters.push({
          fieldFilter: { field: { fieldPath: "uid" }, op: "EQUAL", value: { stringValue: uid } },
        });
      }
      if (extraWhere) filters.push(extraWhere);
      if (filters.length === 1) structuredQuery.where = filters[0];
      else if (filters.length > 1) structuredQuery.where = { compositeFilter: { op: "AND", filters } };

      const rows = await fsFetch(":runQuery", {
        method: "POST",
        body: JSON.stringify({ structuredQuery }),
      });
      return rows.filter((r) => r.document).map((r) => docFromFs(r.document));
    }

    return {
      async list({ sort, limit = 100 } = {}) {
        const items = sortItems(await fetchOwned(), sort).slice(0, limit);
        return { items, total: items.length };
      },
      async filter(filterObj = {}, { sort, limit = 100 } = {}) {
        const all = await fetchOwned();
        const items = sortItems(all.filter((r) => matchesQuery(r, filterObj)), sort).slice(0, limit);
        return { items, total: items.length };
      },
      async get(id) {
        const fsDoc = await fsFetch(`/${name}/${encodeURIComponent(id)}`);
        return docFromFs(fsDoc);
      },
      async create(data = {}) {
        const now = new Date().toISOString();
        const payload = { ...data, uid: uid || "anon", created_date: data.created_date || now, updated_date: now };
        const fields = {};
        for (const [k, v] of Object.entries(payload)) {
          if (v !== undefined) fields[k] = toFsValue(v);
        }
        const fsDoc = await fsFetch(`/${name}`, {
          method: "POST",
          body: JSON.stringify({ fields }),
        });
        return docFromFs(fsDoc);
      },
      async bulkCreate(items = []) {
        const out = [];
        for (const item of items) out.push(await this.create(item));
        return out;
      },
      async update(id, patch = {}) {
        const nextPatch = { ...patch, updated_date: new Date().toISOString() };
        const fields = {};
        const mask = [];
        for (const [k, v] of Object.entries(nextPatch)) {
          if (v !== undefined) {
            fields[k] = toFsValue(v);
            mask.push(`updateMask.fieldPaths=${encodeURIComponent(k)}`);
          }
        }
        const fsDoc = await fsFetch(`/${name}/${encodeURIComponent(id)}?${mask.join("&")}`, {
          method: "PATCH",
          body: JSON.stringify({ fields }),
        });
        return docFromFs(fsDoc);
      },
      async delete(id) {
        await fsFetch(`/${name}/${encodeURIComponent(id)}`, { method: "DELETE" });
        return { deleted: true, id };
      },
      async deleteMany(filterObj = {}) {
        const all = await fetchOwned();
        const targets = all.filter((r) => matchesQuery(r, filterObj));
        for (const r of targets) await this.delete(r.id);
        return { deleted: targets.length };
      },
      async count(filterObj = {}) {
        const all = await fetchOwned();
        return all.filter((r) => matchesQuery(r, filterObj)).length;
      },
      async aggregate(opts = {}) {
        const all = await fetchOwned();
        return computeAggregate(all, opts);
      },
    };
  }

  const out = {};
  for (const name of ENTITIES) out[name] = makeServerEntity(name);
  return out;
}

export const db = {
  forServer: (context) => createServerDb(context?.idToken ?? null, context?.user?.uid ?? null),
};
for (const name of ENTITIES) {
  db[name] = makeClientEntity(name);
}
