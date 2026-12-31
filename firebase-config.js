// 將 Firebase Console「專案設定 → 您的應用程式」中的 Web 設定填在這裡。
// Web apiKey 是用來識別 Firebase 專案的公開設定值；資料存取必須由 Authentication 與 Database Rules 保護。
export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_FIREBASE_APP_ID"
};

export function hasFirebaseConfig(config = firebaseConfig) {
  return Object.values(config).every((value) => typeof value === "string" && value.length > 0 && !value.startsWith("YOUR_"));
}
