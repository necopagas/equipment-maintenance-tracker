// Simple seed script for local Next.js server
// Requires the server to be running on http://localhost:3000

async function main() {
  const url = process.env.SEED_URL || 'http://localhost:3000/api/seed';
  try {
    const res = await fetch(url, { headers: { 'accept': 'application/json' } });
    if (!res.ok) {
      console.error('Seed HTTP error:', res.status, res.statusText);
      process.exit(1);
    }
    const json = await res.json();
    console.log('Seed:', JSON.stringify(json, null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err?.message || String(err));
    process.exit(1);
  }
}

main();
