(async () => {
  const bases = ['http://localhost:3000', 'http://localhost:4000'];
  for (const base of bases) {
    try {
      console.log('\nTrying base:', base);
      const loginRes = await fetch(`${base}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'admin123' })
      });

      console.log('Login status:', loginRes.status);
      const loginBody = await loginRes.json().catch(() => null);
      console.log('Login body:', loginBody);
      const token = loginBody?.token;
      if (!token) {
        console.log('No token, trying next base');
        continue;
      }

      const createRes = await fetch(`${base}/api/magang`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nama: 'Tes Magang',
          nim: '99999',
          universitas: 'U Test',
          jurusan: 'Teknik',
          tanggal_terima: new Date().toISOString(),
          start_date: new Date().toISOString(),
          end_date: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
          status: 'accepted',
          catatan: 'test entry'
        })
      });

      console.log('Create status:', createRes.status);
      const createBody = await createRes.text();
      console.log('Create body:', createBody);
      break; // done
    } catch (e) {
      console.log('Request to', base, 'failed:', e.message);
    }
  }
})();