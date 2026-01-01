const fetch = require('node-fetch');

(async () => {
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzY2NTQyNTAwLCJleHAiOjE3NjY1NDk3MDB9.A0GfKRDRzoBtPQrKgw3Fg6gEL-9ngnG4IrTjstGqDxI';
  try {
    // try 4000 first (this project typically runs on 4000)
    const res = await fetch('http://localhost:4000/api/magang/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Status:', res.status);
    const text = await res.text();
    console.log('Body:', text);
  } catch (e) {
    console.error('Request failed:', e);
  }
})();