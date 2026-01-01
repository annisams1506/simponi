export function setAuth({ token, user }, remember = false) {
  try {
    if (remember) {
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));
    }
  } catch (e) {
    console.error("Failed to save auth:", e);
  }
}

export function getToken() {
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

export function getUser() {
  try {
    const raw = localStorage.getItem("user") || sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
  } catch (e) {
    console.error("Failed to clear auth:", e);
  }
}

export function isSuperAdmin() {
  try {
    const u = getUser();
    return !!(u && u.role && String(u.role).toLowerCase() === 'superadmin');
  } catch (e) {
    return false;
  }
}
