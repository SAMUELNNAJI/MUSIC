function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function updatePageSEO({ title, description, image, path = '/', type = 'website', schema = null }) {
  const fullTitle = title ? `${title} | CHOICY MUSIC` : 'CHOICY MUSIC — Nigerian, African & Gospel Music Ecosystem';
  document.title = fullTitle;

  const desc = description || 'Stream and download authorised Nigerian, Afrobeats, Gospel, Worship, and International music, hymns, lyrics, charts, and events on Choicy Music.';
  const img = image || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&q=80';
  const url = `${window.location.origin}${path}`;

  setMeta('name', 'description', desc);
  setMeta('property', 'og:type', type);
  setMeta('property', 'og:title', fullTitle);
  setMeta('property', 'og:description', desc);
  setMeta('property', 'og:image', img);
  setMeta('property', 'og:url', url);
  setMeta('name', 'twitter:title', fullTitle);
  setMeta('name', 'twitter:description', desc);
  setMeta('name', 'twitter:image', img);

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);

  let ld = document.getElementById('choicy-dynamic-ld');
  if (schema) {
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'choicy-dynamic-ld';
      ld.type = 'application/ld+json';
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', ...schema });
  } else if (ld) {
    ld.remove();
  }
}
