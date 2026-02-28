export const getFriendlyErrorMessage = (error: any): string => {
  if (!error) return "An unknown error occurred. Please try again.";

  const code = error.code || "";
  const message = error.message || "";

  // Common Auth Errors
  switch (code) {
    case "auth/invalid-email":
      return "The email address is badly formatted.";
    case "auth/user-disabled":
      return "This user account has been disabled.";
    case "auth/user-not-found":
      return "No account found with this email. Please sign up.";
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password. Please try again.";
    case "auth/email-already-in-use":
      return "An account already exists with this email address.";
    case "auth/weak-password":
      return "The password is too weak. Please use at least 6 characters.";
    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Please try again later.";
      
    // Common Firestore Errors
    case "permission-denied":
      return "You don't have permission to perform this action.";
    case "unavailable":
      return "The service is currently unavailable. Please try again later.";
  }

  // Fallback: If it's a raw Firebase message like "Firebase: Error (auth/invalid-email).", try to strip the "Firebase:" prefix
  if (message.includes("Firebase:")) {
    // Basic fallback for unmapped firebase errors that still shouldn't say "Firebase: Error..."
    return "Something went wrong. Please check your details and try again.";
  }

  return message || "An unexpected error occurred.";
};
