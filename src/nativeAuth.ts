import { FirebaseAuthentication } from "@capacitor-firebase/authentication";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { auth } from "./firebase";
import { storeAccessToken } from "./platform/web/drive";

const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";

async function signInNativeWithFallback(withDriveScope: boolean) {
  const scopesOption = withDriveScope ? { scopes: [DRIVE_SCOPE] } : undefined;
  try {
    return await FirebaseAuthentication.signInWithGoogle(scopesOption);
  } catch (error) {
    const message =
      (error as { message?: string })?.message?.toLowerCase() ?? "";
    if (message.includes("cancel") || message.includes("dismiss")) {
      throw error;
    }
    // Fall back to legacy Google Sign-In when Credential Manager is unavailable.
    return FirebaseAuthentication.signInWithGoogle({
      useCredentialManager: false,
      ...scopesOption,
    });
  }
}

export async function signInWithGoogleNative(withDriveScope = false) {
  const result = await signInNativeWithFallback(withDriveScope);
  const idToken = result.credential?.idToken;
  if (!idToken) {
    throw new Error("Native Google sign-in did not return an idToken");
  }
  if (withDriveScope && result.credential?.accessToken) {
    storeAccessToken(result.credential.accessToken);
  }
  const credential = GoogleAuthProvider.credential(idToken);
  return signInWithCredential(auth, credential);
}

export async function loginDriveNative(): Promise<void> {
  await signInWithGoogleNative(true);
}

export async function signOutNative(): Promise<void> {
  await FirebaseAuthentication.signOut();
}
