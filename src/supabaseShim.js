import { supabase } from "./supabase";

export const db = supabase;
export const auth = supabase.auth;

export const doc = (db, collectionName, id) => ({ path: collectionName, id });
export const collection = (db, collectionName) => ({ path: collectionName });

export const getDoc = async (docRef) => {
  const { data, error } = await supabase
    .from(docRef.path)
    .select("*")
    .eq("id", docRef.id)
    .single();
  return {
    exists: () => !!data && !error,
    data: () => data || {},
  };
};

export const setDoc = async (docRef, data) => {
  await supabase.from(docRef.path).upsert({ id: docRef.id, ...data });
};

export const updateDoc = async (docRef, data) => {
  await supabase.from(docRef.path).update(data).eq("id", docRef.id);
};

export const deleteDoc = async (docRef) => {
  await supabase.from(docRef.path).delete().eq("id", docRef.id);
};

export const getDocs = async (collRef) => {
  const { data } = await supabase.from(collRef.path).select("*");
  const docs = (data || []).map((item) => ({
    id: item.id,
    data: () => item,
  }));
  return { empty: docs.length === 0, forEach: (cb) => docs.forEach(cb) };
};

export const getDocFromServer = getDoc;

export const onSnapshot = (ref, onNext, onError) => {
  // Very crude mock for snapshot to just fetch once and avoid offline polling loops
  // In a real app we'd use supabase realtime
  if (ref.id) {
    getDoc(ref).then(onNext).catch(onError);
  } else {
    getDocs(ref).then(onNext).catch(onError);
  }
  return () => {}; // return dummy unsubscribe
};

export const writeBatch = (db) => {
  const operations = [];
  return {
    set: (docRef, data) => operations.push({ type: "set", docRef, data }),
    commit: async () => {
      for (const op of operations) {
        if (op.type === "set") {
          await setDoc(op.docRef, op.data);
        }
      }
    },
  };
};

// Auth
export const onAuthStateChanged = (auth, callback) => {
  supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user;
    if (user) {
      user.uid = user.id;
      user.displayName =
        user.user_metadata?.custom_claims?.displayName ||
        user.email?.split("@")[0];
    }
    callback(user || null);
  });
  return () => {};
};

export const signInWithEmailAndPassword = async (auth, email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  const user = data.user;
  user.uid = user.id;
  return { user };
};

export const createUserWithEmailAndPassword = async (auth, email, password) => {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  const user = data.user;
  user.uid = user.id;
  return { user };
};

export const GoogleAuthProvider = class {};
export const signInWithPopup = async (auth, provider) => {
  // Mock Google sign in
  await supabase.auth.signInWithOAuth({ provider: "google" });
  throw new Error("Redirecting to Google authentication...");
};

export const handleDatabaseError = (err) => {
  console.error(err);
  throw err;
};
export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
};

export const seedDatabaseIfEmpty = async () => {
  console.log("Supabase shim: Seeding database skipped for now.");
};
