// Gaya video. Satu proyek = satu gaya, supaya semua episodenya seragam.
// [id, label, perintah gambar]
export const GAYA = [
  ['kartun', 'Kartun cerah', 'flat 2D cartoon illustration, thick clean dark outline, bright colors, simple shading'],
  ['3d', 'Boneka 3D', '3D animated toy character render, smooth soft materials, even lighting'],
  ['clay', 'Tanah liat', 'handmade clay stop-motion figure, visible fingerprints and soft lumps, matte modelling clay, soft studio light'],
  ['anime', 'Anime', 'modern anime illustration, clean line art, cel shading, expressive eyes'],
  ['dongeng', 'Buku dongeng', 'storybook watercolor illustration, clear dark ink outline, soft warm colors'],
  ['komik', 'Komik', 'comic book illustration, bold ink outlines, halftone shading, strong contrast'],
  ['lukis', 'Film lukisan', 'hand-painted 2D animated feature film look, clean expressive line art, painterly shading, visible brush texture, cinematic lighting'],
  ['pixel', 'Pixel', 'detailed 32-bit pixel art sprite, crisp square pixels, limited palette'],
  ['nyata', 'Seperti foto', 'photorealistic photo of a fictional person who does not resemble any real or famous person, natural light, 50mm lens'],
];
export const SENDIRI = 'sendiri';
export function labelGaya(id, teks) { return id === SENDIRI ? teks || 'Gaya sendiri' : (GAYA.find((g) => g[0] === id) || GAYA[0])[1]; }
