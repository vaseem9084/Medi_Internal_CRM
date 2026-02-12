export async function secureFetch(url, options = {}) {
  const token =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user") || "{}")?.token
      : null;

  const headers = {
    ...(options.headers || {}),
    authorization: token ? `Bearer ${token}` : "",
  };

  const res = await fetch(url, { ...options, headers });

  // 🚨 Token invalid / tampered
  if (res.status === 401 || res.status === 403) {
    console.warn("Session invalid. Logging out...");

    localStorage.removeItem("user");

    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }

    throw new Error("Unauthorized");
  }

  return res;
}


export async function securePost(url, body = {}) {
  const res = await secureFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return res.json();
}
