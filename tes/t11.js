const {siap}=require('./siap.js');const {execSync}=require('child_process');const fs=require('fs');(async()=>{const x=await siap(3,{args:[]}),{p,m,ok,U,S,ep,isi,diam,proyek,selesai}=x;p.setDefaultTimeout(9000);
const E=async()=>(await ep()).episode[0];const R=(...n)=>({adegan:n.map(k=>({nomor:k,awal_en:'AWAL'+k,gerak_en:k==2?['Gerak satu.']:['Gerak satu.','Gerak dua.'].slice(0,1)}))});
const FISH={prov:'openrouter',id:'fish-audio/s3-pro:free',nama:'Fish',kat:0,harga:'$0'},FLUX={prov:'openrouter',id:'black-forest-labs/flux-3-image-klein',nama:'FLUX',kat:2,harga:'x',biaya:.009,maks:10,r1k:true};
await proyek(FISH,{gambarOk:false});await p.evaluate(f=>{const t=JSON.parse(localStorage['jadiin.tim']);t.pilih.pelukis=f;localStorage['jadiin.tim']=JSON.stringify(t);const P=JSON.parse(localStorage['jadiin.projects']);const e=P[0].episode[0];e.cerita.karakter.push({nama:'Kura',ciri:'k',ciri_en:'turtle',kunci_en:'k',tinggi:30});e.cerita.karakter[0].tinggi=100;e.cerita.adegan[0].siapa=['Oyen','Kura'];P[0].foto.kura={...P[0].foto.oyen};localStorage['jadiin.projects']=JSON.stringify(P)},FLUX);
await p.goto(U+'#/p/px/e1');await p.reload();await p.waitForSelector('.pilihgerak');
ok('bawaan: gambar bergerak, tanpa tanda',await p.isChecked('input[value=gambar]')&&await p.locator('.capvideo').count()==0);
await p.click('.pilihgerak >> text=Semi video');ok('semi: 2 adegan ditandai',await p.locator('.capvideo').count()==2&&(await ep()).gerak=='semi');
await p.click('.pilihgerak >> text=Full video');ok('full: semua ditandai',await p.locator('.capvideo').count()==3);await p.click('.pilihgerak >> text=Semi video');
// gambar ulang adegan 1 -> Penulis menyusun dulu, gambarnya memakai momen awal + ukuran tokoh
m.rencana=R(1,3);await p.click('.klip button >> nth=0');await p.click('text=/^Gambar ulang/');await p.waitForFunction(()=>JSON.parse(localStorage['jadiin.projects'])[0].episode[0].cerita.adegan[0].awal===true);await diam();let e=await E();
ok('Penulis memilih 1 dan 3',e.cerita.adegan.map(a=>a.vid).join()=='true,false,true'&&e.cerita.adegan[0].rencana.awal=='AWAL1');const js=JSON.stringify(m.lukis.at(-1).js);
ok('perintah gambar = momen sebelum aksi',/right before the action: AWAL1/.test(js)&&/room to move/.test(js));ok('ukuran tokoh ikut',/Kura is much smaller than Oyen.*reaches Oyen's knees/.test(js));
ok('minta tepat 2 adegan',/TEPAT 2 adegan/.test(m.calls.at(-1).t));
// ubah tanda
await p.click('.klip button >> nth=1');await p.click('.tandavideo .saklar');e=await E();ok('tandai adegan 2',e.cerita.adegan.map(a=>a.vid).join()=='true,true,true');ok('peringatan gambar lama',await p.locator('.tandavideo .k1').count()==1);await p.click('.tandavideo .saklar');
await p.screenshot({path:S+'/g1.png',fullPage:true});
// tinggi
await p.click('.tahap >> text=Karakter');await p.waitForSelector('.barisan');await p.locator('.barisan input').nth(1).fill('55');ok('tinggi tersimpan',(await ep()).tinggi.kura==55);await p.waitForTimeout(400);await p.locator('.jajaran').screenshot({path:S+'/g2.png'});
await p.click('.tahap >> text=Gambar');await p.click('text=Setujui gambar');await p.click('text=/^Buat semua suara/');await p.click('text=Setujui suara');await p.waitForSelector('.klipku');
ok('daftar 2 video adegan',await p.locator('.klipku article').count()==2&&/0 dari 2/.test(await p.textContent('.klipku h2')));
await p.locator('.klipku button:text-is("Salin perintah")').first().click();await p.waitForSelector('text=Perintah adegan 1 tersalin');const c=await p.evaluate(()=>navigator.clipboard.readText());ok('perintah video '+c.slice(0,80),/one continuous \d+ second shot, vertical 9:16/.test(c)&&/Gerak satu/.test(c)&&/reaches Oyen's chest/.test(c));
const pilih=async(sel,f)=>{const[fc]=await Promise.all([p.waitForEvent('filechooser'),p.locator(sel).first().click()]);await fc.setFiles(f)};
fs.writeFileSync(S+'/rusak.mp4','bukan video');await pilih('.klipku >> text=Masukkan video',S+'/rusak.mp4');await p.waitForSelector('.galat');ok('file rusak ditolak: '+await p.textContent('.galat'),!(await E()).cerita.adegan[0].video);
const n0=await isi();await pilih('.klipku >> text=Masukkan video',require('./mock.js').D+'/klip.mp4');await p.waitForSelector('text=1 dari 2 video adegan');e=await E();ok('video masuk 4 detik',Math.abs(e.cerita.adegan[0].video.detik-4)<.1&&await isi()==n0+1&&await p.locator('.galat').count()==0);
await p.waitForFunction(()=>document.querySelector('.kendali button')?.disabled===false);await p.click('.tabvideo button:has-text("Teks")');await p.uncheck('.panelvideo .saklar input >> nth=0',{force:true});await p.uncheck('.panelvideo .saklar input >> nth=1',{force:true});await p.click('.tabvideo button:has-text("Adegan")');
const warna=()=>p.evaluate(()=>{const d=document.querySelector('.tonton canvas').getContext('2d').getImageData(270,60,1,1).data;return[...d].slice(0,3).map(v=>v>140?1:0).join('')});
const di=async t=>{await p.locator('.kendali input').fill(String(t));await p.waitForTimeout(350);return warna()};const lama=e.cerita.adegan[0].suara.detik+.75;
const w=[await di(.5),await di(1.5)];ok('pratinjau mengikuti waktu '+w,w.join()=='100,010');
await p.locator('.kendali input').fill('0');await p.click('.kendali >> text=Putar');await p.waitForTimeout(1500);ok('diputar bergerak '+await warna(),await warna()=='010');await p.click('.kendali >> text=Jeda');
await p.screenshot({path:S+'/g3.png',fullPage:true});
await p.click('text=Buat video');await p.waitForSelector('text=Videomu jadi',{timeout:40000});const [d]=await Promise.all([p.waitForEvent('download'),p.click('text=Simpan video')]);await d.saveAs(S+'/t11.mp4');
const px=t=>[...execSync(`ffmpeg -v error -ss ${t} -i ${S}/t11.mp4 -frames:v 1 -vf "crop=20:20:530:100,scale=1:1" -f rawvideo -pix_fmt rgb24 -`)].map(v=>v>140?1:0).join('');
const laju=Math.min(1,4/(lama+.3+.35));const h=[.5,1.5,2.5].map(t=>px(t/laju));ok('file jadi: warna sesuai detiknya '+h+' laju '+laju.toFixed(2),h.join()=='100,010,001');
ok('suara klip tidak ikut (900 Hz)',+execSync(`ffmpeg -i ${S}/t11.mp4 -af "bandpass=f=900:w=40,volumedetect" -f null - 2>&1 | grep mean_volume | grep -o "\\-[0-9.]*"`)<-35);
await p.click('text=Hapus video');await p.click('dialog button:text-is("Hapus")');await p.waitForSelector('text=0 dari 2 video');ok('video terhapus dari penyimpanan',await isi()==n0&&!(await E()).cerita.adegan[0].video);
await p.click('.pilihgerak >> text=Gambar bergerak');ok('kembali ke gambar bergerak',await p.locator('.klipku').count()==0);await p.click('.pilihgerak >> text=Full video');ok('full tanpa rencana -> Susun gerakan',await p.locator('.bilah >> text=Susun gerakan').count()==1);m.rencana=R(2);await p.click('text=Susun gerakan');await p.waitForSelector('.klipku article');ok('hanya adegan 2 yang diminta',/HANYA adegan nomor 2\./.test(m.calls.at(-1).t)&&await p.locator('.klipku article').count()==3);
for(const[w,h]of[[320,700],[390,844],[800,1180],[1000,505],[1440,900]])for(const t of['Karakter','Gambar','Video']){await p.setViewportSize({width:w,height:h});await p.click(`.tahap >> text=${t}`);await p.waitForTimeout(200);const k=await p.evaluate(()=>({g:document.documentElement.scrollWidth<=innerWidth,t:[...document.querySelectorAll('main button,main .segmen span')].filter(b=>b.offsetParent&&b.scrollWidth>b.clientWidth+1&&!b.closest('.adegan')).map(b=>b.textContent)}));ok(`${w} ${t} rapi ${k.t}`,k.g&&!k.t.length);if([320,1440].includes(w))await p.screenshot({path:`${S}/g-${w}-${t}.png`,fullPage:w==320})}
await p.goto(U+'#/');await p.setViewportSize({width:360,height:760});await p.waitForSelector('.atur');ok('pilihan Gerakan di layar depan',await p.locator('.atur select').count()==6);await p.screenshot({path:S+'/g4.png'});
await selesai()})().catch(e=>{console.log('ERR',e.message.slice(0,600));process.exit(1)});
