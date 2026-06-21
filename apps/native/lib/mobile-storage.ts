import { createMMKV } from "react-native-mmkv";

export const mobileStorage = createMMKV({
  id: "instant_foodiev1.storage",
});

export function getStoredString(key: string) {
  return mobileStorage.getString(key) ?? null;
}

export function setStoredString(key: string, value: string) {
  mobileStorage.set(key, value);
}

export function removeStoredKey(key: string) {
  if (typeof (mobileStorage as any).delete === "function") {
    (mobileStorage as any).delete(key);
  } else if (typeof mobileStorage.remove === "function") {
    mobileStorage.remove(key);
  }
}
