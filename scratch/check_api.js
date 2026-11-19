async function main() {
  try {
    const res = await fetch('http://localhost:5000/api/builder/specs');
    const data = await res.json();
    console.log('Categories in /api/builder/specs:');
    for (const [k, v] of Object.entries(data)) {
      console.log(`  ${k}: ${Array.isArray(v) ? v.length : typeof v}`);
    }
  } catch (e) {
    console.error('Error fetching specs:', e.message);
  }
}
main();
