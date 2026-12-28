import { type Settings, type Project, defaultSetting } from "./model";
import { workspaceToXML } from "../core/blockly/helpers/workspace.helper";
import {
  initializeFirestore,
  getFirestore,
  CACHE_SIZE_UNLIMITED,
  doc,
  getDoc,
  setDoc,
  collection,
  updateDoc,
  addDoc,
  deleteDoc,
  getDocs,
  orderBy,
  query,
  where,
  type Firestore,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  getDownloadURL,
  uploadBytes,
  deleteObject,
} from "firebase/storage";
import { ensureFirebaseApp } from "./init";

let cachedDb: Firestore | null = null;

export interface UserProfile {
  username: string;
  bio: string;
}

export async function fbSaveSettings(uid: string, settings: Settings) {
  const db = firestore();
  const settingDoc = doc(db, "settings", uid);
  await setDoc(settingDoc, { ...settings }, { merge: true });
}

export async function getSettings(uid: string): Promise<Settings> {
  const db = firestore();
  const settingDoc = await getDoc(doc(db, "settings", uid));

  if (settingDoc.exists()) {
    return settingDoc.data() as Settings;
  }

  return defaultSetting;
}

export async function addProject(project: Project) {
  const db = firestore();
  const projectCollection = collection(db, "projects");
  project.created = project.created ? project.created : new Date();
  project.updated = new Date();
  project.canShare = false;
  const projectRef = await addDoc(projectCollection, { ...project });

  await saveFile(projectRef.id, project.userId);
  const projectData = (await getDoc(projectRef)).data() as Project;
  return { projectId: projectRef.id, project: projectData };
}

export async function saveProject(project: Project, projectId: string) {
  const db = firestore();
  const projectRef = doc(db, "projects", projectId);

  project.created = project.created ? project.created : new Date();
  project.updated = new Date();
  await updateDoc(projectRef, { ...project });

  await saveFile(projectId, project.userId);
}

export async function getProject(projectId: string): Promise<Project> {
  const db = firestore();
  const project = (
    await getDoc(doc(db, "projects", projectId))
  ).data() as Project;

  return project;
}

export async function getProjects(uid: string): Promise<[Project, string][]> {
  const db = firestore();

  const docs = await getDocs(
    query(
      collection(db, "projects"),
      where("userId", "==", uid),
      orderBy("created", "desc")
    )
  );

  return docs.docs.map((d) => [d.data(), d.id]) as [Project, string][];
}

async function saveFile(projectId: string, uid: string) {
  const storage = getStorage(ensureFirebaseApp());
  const fileRef = ref(storage, `${uid}/${projectId}.xml`);

  await uploadBytes(
    fileRef,
    new Blob([workspaceToXML()], { type: "application/xml;charset=utf-8" })
  );
}

export async function saveUserProfile(
  username: string,
  bio: string,
  uid: string
) {
  const db = firestore();

  await setDoc(doc(db, "profiles", uid), { username, bio }, { merge: true });
}

export async function getUserProfile(uid: string): Promise<UserProfile> {
  const db = firestore();
  const profileDoc = await getDoc(doc(db, "profiles", uid));

  if (profileDoc.exists()) {
    const data = profileDoc.data() as Partial<UserProfile>;
    return {
      username: data.username ?? "",
      bio: data.bio ?? "",
    };
  }

  return { username: "", bio: "" };
}

export async function getFile(projectId: string, uid: string) {
  const storage = getStorage(ensureFirebaseApp());
  const storageRef = ref(storage, `${uid}/${projectId}.xml`);
  const url = await getDownloadURL(storageRef);

  const response = await fetch(url);

  return await response.text();
}

export async function deleteProject(projectId: string, uid: string) {
  const storage = getStorage(ensureFirebaseApp());
  const storageRef = ref(storage, `${uid}/${projectId}.xml`);
  await deleteObject(storageRef);

  const db = firestore();
  const projectDoc = doc(db, "projects", projectId);
  await deleteDoc(projectDoc);
}

const firestore = (): Firestore => {
  if (cachedDb) {
    return cachedDb;
  }

  const app = ensureFirebaseApp();
  try {
    cachedDb = initializeFirestore(app, {
      cacheSizeBytes: CACHE_SIZE_UNLIMITED,
    });
  } catch {
    cachedDb = getFirestore(app);
  }

  return cachedDb;
};
