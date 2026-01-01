(async () => {
  const base = 'http://localhost:4000';
  try {
    // login as admin
    const loginRes = await fetch(`${base}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', password: 'admin123' }) });
    if (!loginRes.ok) return console.error('Login failed', await loginRes.text());
    const loginBody = await loginRes.json();
    const token = loginBody.token;

    // fetch magangs
    const magRes = await fetch(`${base}/api/magang`, { headers: { Authorization: `Bearer ${token}` } });
    if (!magRes.ok) return console.error('Failed to list magangs', await magRes.text());
    const mags = await magRes.json();
    if (!mags.length) return console.log('No magang found to test. Create one with files first.');

    const mag = mags[0];
    console.log('Using magang id', mag.id, mag.nama);

    const filesRes = await fetch(`${base}/api/magangs/${mag.id}/files`, { headers: { Authorization: `Bearer ${token}` } });
    if (!filesRes.ok) return console.error('Failed to list files for magang', await filesRes.text());
    const files = await filesRes.json();
    if (!files.length) return console.log('No files attached to magang id', mag.id);

    const file = files[0];
    console.log('Attempting to download file', file.id, file.filename || file.name);

    const dlRes = await fetch(`${base}/api/magangs/${mag.id}/files/${file.id}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!dlRes.ok) {
      console.error('Download failed:', dlRes.status, await dlRes.text());
      return;
    }
    const arr = await dlRes.arrayBuffer();
    const fs = require('fs');
    const out = `./tmp_download_${file.id}_${file.filename || file.name}`.replace(/\s+/g,'_');
    fs.writeFileSync(out, Buffer.from(arr));
    console.log('Downloaded to', out);
  } catch (e) {
    console.error('Error in test_download_file:', e);
  }
})();