(async () => {
  const base = 'http://localhost:4000';
  try {
    // login as admin
    const loginRes = await fetch(`${base}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'admin123' }) });
    if (!loginRes.ok) return console.error('Login failed', await loginRes.text());
    const loginBody = await loginRes.json();
    const token = loginBody.token;

    // pick magang id (use arg or pick first)
    const magsRes = await fetch(`${base}/api/magang`, { headers: { Authorization: `Bearer ${token}` } });
    if (!magsRes.ok) return console.error('Failed to list magangs', await magsRes.text());
    const mags = await magsRes.json();
    if (!mags.length) return console.log('No magang found to test zip.');
    const mag = mags[0];

    const magId = process.argv[2] || mag.id;
    console.log('Testing ZIP for magang id', magId);

    const res = await fetch(`${base}/api/magangs/${magId}/files/zip`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return console.error('ZIP failed:', res.status, await res.text());

    const arr = await res.arrayBuffer();
    const fs = require('fs');
    const out = `./tmp_magang_${magId}_files.zip`;
    fs.writeFileSync(out, Buffer.from(arr));
    console.log('ZIP downloaded to', out);
  } catch (e) {
    console.error('Error in test_download_zip:', e);
  }
})();