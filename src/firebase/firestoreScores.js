import {
  Timestamp,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { RANKING_MIN_STAGE } from "../scoreStore.js";
import { getFirestoreDb } from "./client.js";

const PLAYER_KEY = "bomber-rush-player-id";

function rankCompare(a, b) {
  const stageA = a.stage ?? 0;
  const stageB = b.stage ?? 0;
  if (stageB !== stageA) return stageB - stageA;
  const timeA = a.timeMs ?? 0;
  const timeB = b.timeMs ?? 0;
  if (timeA !== timeB) return timeA - timeB;
  return (b.at ?? 0) - (a.at ?? 0);
}

export function getPlayerUuid() {
  let id = localStorage.getItem(PLAYER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(PLAYER_KEY, id);
  }
  return id;
}

export async function fetchLeaderboard(max = 10) {
  const db = getFirestoreDb();
  if (!db) throw new Error("no db");
  const q = query(
    collection(db, "scores"),
    orderBy("stage", "desc"),
    orderBy("timeMs", "asc"),
    limit(80),
  );
  const snap = await getDocs(q);
  const out = [];
  snap.forEach((d) => {
    const data = d.data();
    const stage = data.stage ?? 0;
    if (stage < RANKING_MIN_STAGE) return;
    const ts = data.savedAt;
    const at =
      ts && typeof ts.toMillis === "function" ? ts.toMillis() : Number(ts) || 0;
    out.push({
      name: data.name,
      stage: data.stage,
      timeMs: data.timeMs,
      at,
    });
  });
  out.sort(rankCompare);
  return out.slice(0, Math.max(0, max));
}

export async function savePlayerScore({ name, stage, timeMs }) {
  const db = getFirestoreDb();
  if (!db) throw new Error("no db");
  const uuid = getPlayerUuid();
  const timeMsInt = Math.max(0, Math.floor(Number(timeMs)));
  await setDoc(
    doc(db, "scores", uuid),
    {
      uuid,
      name,
      stage: Math.floor(Number(stage)),
      timeMs: timeMsInt,
      savedAt: Timestamp.now(),
    },
    { merge: true },
  );
}
