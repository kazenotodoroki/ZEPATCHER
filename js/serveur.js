'use strict';
// Enregistrement partagé quand ZePatch est servi par serveur/serveur.py.
// Sans ce serveur (fichier ouvert directement, GitHub Pages…), tout reste dans le navigateur.
window.zeServeur = async () => {
  if (!location.protocol.startsWith('http')) return null;
  const lire = etag => fetch('api/studio', {cache: 'no-store', headers: etag ? {'If-None-Match': etag} : {}});
  let r;
  try { r = await lire(); } catch { return null; }
  if (!r.ok || !r.headers.get('X-ZePatch')) return null;
  let etag = '';
  const recu = async (r, ok) => {
    etag = r.headers.get('ETag') || '';
    const d = await r.json();
    ok({exists: !!d.json, data: () => d});
  };
  return {doc: () => ({
    onSnapshot(ok) {
      recu(r, ok);
      const tour = async () => {
        try { if (!document.hidden) { const n = await lire(etag); if (n.status === 200) await recu(n, ok); } } catch {}
        setTimeout(tour, 4000);
      };
      setTimeout(tour, 4000);
      document.addEventListener('visibilitychange', async () => {
        if (document.hidden) return;
        try { const n = await lire(etag); if (n.status === 200) await recu(n, ok); } catch {}
      });
    },
    async set(d) {
      const n = await fetch('api/studio', {method: 'PUT', headers: {'Content-Type': 'application/json', 'X-ZePatch': '1'}, body: JSON.stringify(d)});
      if (!n.ok) throw new Error('Enregistrement refusé : ' + n.status);
    },
  })};
};
