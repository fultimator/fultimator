import { Button } from "@mui/material";
import { auth, googleAuthProvider, signInWithPopup } from "@platform/db";
import { IS_CAPACITOR } from "../platform";

export function SignIn() {
  const signInWithGoogle = async () => {
    if (IS_CAPACITOR) {
      // Web OAuth popup/redirect does not work in the Capacitor WebView; use the
      // native Google sign-in plugin instead.
      try {
        const { signInWithGoogleNative } = await import("../nativeAuth");
        await signInWithGoogleNative();
      } catch (error) {
        console.error(error);
        alert(`Sign-in failed: ${error?.message ?? error}`);
      }
      return;
    }
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error) {
      if (error?.code === "auth/popup-closed-by-user") return;
      console.error(error);
      alert(`Sign-in failed: ${error?.message ?? error}`);
    }
  };

  return (
    <Button variant="contained" onClick={signInWithGoogle}>
      Sign in with Google
    </Button>
  );
}
