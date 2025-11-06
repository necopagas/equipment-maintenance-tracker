// Simple health check script for the local Next.js server
// Requires the server to be running on http://localhost:3000

async function main() {
  const url = process.env.HEALTH_URL || 'http://localhost:3000/api/health';
  try {
    const res = await fetch(url, { headers: { 'accept': 'application/json' } });
    if (!res.ok) {
      console.error('Health check HTTP error:', res.status, res.statusText);
      process.exit(1);
    }
    const json = await res.json();
    const ok = !!json.ok;
    console.log('Health:', JSON.stringify(json, null, 2));
    process.exit(ok ? 0 : 2);
  } catch (err) {
    console.error('Health check failed:', err?.message || String(err));
    process.exit(1);
  }
}

main();
