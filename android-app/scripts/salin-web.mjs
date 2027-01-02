// Menyalin isi web Jadiin ke www/, supaya aplikasinya tetap bisa dibuka tanpa GitHub.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
const akar = new URL('../../', import.meta.url), www = new URL('../www/', import.meta.url);
rmSync(www, { recursive: true, force: true }); mkdirSync(www);
for (const x of ['index.html', 'css', 'js', 'font', 'pustaka', 'aset/alat', 'aset/film', 'aset/efek', 'aset/stiker', 'aset/tokoh', 'aset/tutorial', 'aset/logo', 'manifest.webmanifest']) cpSync(new URL(x, akar), new URL(x, www), { recursive: true });
