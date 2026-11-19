async function main() {
  try {
    const res = await fetch('http://localhost:8080/api/products?limit=100');
    const data = await res.json();
    const items = data.items || data || [];
    console.log('Total items from /api/products:', items.length);
    const cats = new Set();
    const cts = new Set();
    items.forEach(p => {
      if (p.category) cats.add(p.category);
      if (p.componentType) cts.add(p.componentType);
      if (p.component_type) cts.add(p.component_type);
    });
    console.log('Categories:', Array.from(cats));
    console.log('ComponentTypes:', Array.from(cts));
  } catch (e) {
    console.error('Err:', e.message);
  }
}
main();
