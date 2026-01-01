const fetch = require("node-fetch");

const login = async () => {
  const response = await fetch("http://localhost:4000/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "admin123" }),
  });

  if (!response.ok) {
    console.error("Failed to log in:", response.statusText);
    return;
  }

  const data = await response.json();
  console.log("Generated Token:", data.token);
};

login();