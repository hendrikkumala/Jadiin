// Pemeriksa: naskah, gambar, batas perbaikan otomatis, adegan terkunci, model tanpa penglihatan, gagal
const {siap}=require('./siap.js');(async()=>{const x=await siap(4),{p,m,ok,U,S,ep,diam,proyek,selesai}=x;p.setDefaultTimeout(9000);global.M=m;
const FISH={prov:'openrouter',id:'fish-audio/s3-pro:free',nama:'Fish',kat:0,harga:'$0'};
const tim=(f)=>p.evaluate(f=>{const t=JSON.parse(localStorage['jadiin.tim']);Object.assign(t.pilih,f.pilih||{});if('perbaiki'in f)t.perbaiki=f.perbaiki;localStorage['jadiin.tim']=JSON.stringify(t)},f);
const FLUX={prov:'openrouter',id:'black-forest-labs/flux-3-image-klein',nama:'FLUX',kat:2,harga:'x',biaya:.009,maks:10,r1k:true},MATA={prov:'openrouter',id:'x/mata',nama:'Mata',kat:2,harga:'x',lihat:true},BUTA={...MATA,id:'x/buta',nama:'Buta',lihat:false};
const E=async()=>(await ep()).episode[0];const buka=async()=>{await p.goto(U+'#/p/px/e1');await p.reload();await p.waitForSelector('.tahap')};
const kosong=()=>p.evaluate(()=>{const P=JSON.parse(localStorage['jadiin.projects']);P[0].episode[0].cerita.adegan.forEach(a=>{delete a.foto;delete a.lihat});localStorage['jadiin.projects']=JSON.stringify(P)});
// 1. semua nyambung
await proyek(FISH,{gambarOk:false});await tim({pilih:{pelukis:FLUX,pemeriksa:MATA}});await buka();
ok('belum diperiksa',/belum diperiksa/.test(await p.locator('.laporan').innerText()));await p.click('text=Periksa gambar');await diam();await p.waitForSelector('text=Semua gambar nyambung');
ok('4 gambar dilihat satu-satu',m.cek.filter(c=>c.jenis=='PEMERIKSA GAMBAR').length==4&&m.cek.every(c=>c.jenis!='PEMERIKSA GAMBAR'||c.foto==1));ok('catatan dibuat sekali',m.cek.filter(c=>c.jenis=='PENJAGA KESINAMBUNGAN').length==1);
ok('biaya pemeriksa tercatat',(await E()).biaya>0);ok('letak benda tampil',/Perahu merah/i.test(await p.locator('.periksa').innerText()));
// 1b. perabot yang berdiri di lantai tidak dianggap "di atas meja", benda lain tetap ditandai
ok('meja tidak dianggap di atas meja',await p.evaluate(async()=>{const{temuan}=await import('/js/pemeriksa.js'),q=JSON.parse(localStorage['jadiin.projects'])[0],e=q.episode[0],c=e.cerita,hitung=n=>{c.benda[0].nama=n;c.adegan.forEach(a=>{for(const l of[a.catat.saat,a.catat.akhir])l[0].letak='lantai';a.lihat.benda[0].letak='meja'});return c.adegan.flatMap((_,i)=>temuan(q,e,i)).filter(x=>/terlihat di atas meja/.test(x.masalah)).length};return hitung('Meja makan kayu')===0&&hitung('Lampu meja')===4}));
// 2. selalu salah: berhenti di batas 3 gambar dan 2 putaran
m.cek=[];m.lukis=[];m.lihat=()=>({benda:{b1:{letak:'meja',jumlah:1}}});await kosong();await buka();ok('saklar perbaikan + biaya',/paling banyak 3 gambar \(±\$0,027\)/.test(await p.locator('.saklar .ket').innerText().catch(()=>'')));
await p.click('button:has-text("Gambar semua")');await p.waitForSelector('.pita-kerja');await p.waitForSelector('.pita-kerja',{state:'detached',timeout:25000});
const salah=await p.locator('.laporan').innerText();ok('gambar terbanyak 4+3 = '+m.lukis.length,m.lukis.length>4&&m.lukis.length<=7);ok('sisanya ditandai jujur',/tidak nyambung/.test(salah)&&/Perahu merah terlihat di atas meja, padahal/.test(salah));
ok('perbaikan ikut di perintah',/red wooden boat/.test(JSON.stringify(m.lukis.at(-1).js)));await p.screenshot({path:S+'/cek/p1.png',fullPage:true});
// 3. biarkan
await p.click('.laporan >> text=Biarkan saja >> nth=0');ok('biarkan = hilang dari daftar',(await E()).cerita.adegan.filter(a=>a.biar==a.foto).length==1);
// 4. otomatis mati
m.lukis=[];await tim({perbaiki:false});await kosong();await buka();await p.click('button:has-text("Gambar semua")');await p.waitForSelector('.pita-kerja');await diam();ok('otomatis mati: tidak menggambar ulang',m.lukis.length==4);
// 5. salah sekali lalu benar: hanya adegan itu diulang
let n=0;m.lukis=[];m.lihat=()=>n++==1?{benda:{b1:{letak:'meja',jumlah:1}}}:{};await tim({perbaiki:true});await kosong();await buka();await p.click('button:has-text("Gambar semua")');await p.waitForSelector('.pita-kerja');await diam();await p.waitForTimeout(200);
ok('satu salah: satu gambar diulang, satu dilihat lagi',m.lukis.length==5&&n==5);ok('akhirnya nyambung',/Semua gambar nyambung/.test(await p.locator('.laporan').innerText()));
// 6. adegan yang sudah video tidak digambar ulang
m.lihat=()=>({benda:{b1:{letak:'meja',jumlah:1}}});await p.evaluate(()=>{const P=JSON.parse(localStorage['jadiin.projects']);P[0].episode[0].cerita.adegan.forEach((a,i)=>{delete a.lihat;if(i==1)a.video={id:'klip-xxxx1',detik:4,foto:a.foto}});localStorage['jadiin.projects']=JSON.stringify(P)});await buka();const l0=(await E()).cerita.adegan[1].foto;m.lukis=[];
await p.click('text=Periksa gambar');await p.waitForSelector('.pita-kerja');await diam();const b=p.locator('.laporan button',{hasText:/^Perbaiki/});if(await b.count()){await b.click();await p.waitForSelector('.pita-kerja');await diam()}
ok('adegan video tetap',(await E()).cerita.adegan[1].foto==l0);ok('dijelaskan',/Sudah jadi video/.test(await p.locator('.laporan').textContent())||!/Adegan 2\b/.test(await p.locator('.laporan').innerText()));
// 7. model tidak bisa melihat
m.cek=[];m.lihat=null;await tim({pilih:{pemeriksa:BUTA}});await p.evaluate(()=>{const P=JSON.parse(localStorage['jadiin.projects']);P[0].episode[0].cerita.adegan.forEach(a=>{delete a.lihat;delete a.video});localStorage['jadiin.projects']=JSON.stringify(P)});await buka();await p.click('text=Periksa gambar');await p.waitForSelector('.galat');
ok('tanpa penglihatan: pesan jelas: '+(await p.locator('.galat').innerText()).slice(0,140),m.cek.filter(c=>c.foto).length==0);
m.lukis=[];await kosong();await buka();await p.click('button:has-text("Gambar semua")');await p.waitForSelector('.pita-kerja');await diam();ok('menggambar tetap jalan',m.lukis.length==4&&await p.locator('.galat').count()==0);
// 8. naskah: gagal diperiksa, naskah tetap aman, lalu sisa ditandai
await p.evaluate(()=>{const P=JSON.parse(localStorage['jadiin.projects']);const e=P[0].episode[0];e.setuju=e.karakterOk=false;delete e.cerita.benda;delete e.cerita.nyambung;e.cerita.adegan.forEach(a=>delete a.catat);localStorage['jadiin.projects']=JSON.stringify(P)});await tim({pilih:{pemeriksa:MATA}});m.cekSalah=429;await buka();await p.click('text=Periksa naskah');await p.waitForSelector('.galat');ok('gagal: naskah tetap ada',(await E()).cerita.adegan.length==4);
m.cekSalah=0;m.cek=[];let k=0;m.catatan=(t)=>{k++;const L=l=>[{benda:'Perahu merah',letak:l,rinci_en:''}];return{benda:[{nama:'Perahu merah',ciri_en:'red boat',tunggal:true,tampak:[1,2,3,4]}],mula:L('lantai'),adegan:[1,2,3,4].map(i=>({nomor:i,waktu:'siang',saat:L('lantai'),akhir:L('lantai'),masalah:i==3?'Perahu pindah tanpa cerita.':'',aksi_en:i==3?'fixed action '+k:'',gambar:i==3?'dibetulkan':'',narasi:''}))}};
await p.click('text=/Periksa naskah/');await p.waitForSelector('.pita-kerja');await diam();const e8=await E();ok('naskah dicek paling banyak 2 kali',k==2);ok('dibetulkan: '+JSON.stringify(e8.cerita.nyambung),e8.cerita.adegan[2].aksi_en.startsWith('fixed')&&e8.cerita.nyambung.sudah.length==1);ok('panel naskah',/Perahu pindah tanpa cerita/.test(await p.locator('.laporan').innerText()));
await p.screenshot({path:S+'/cek/p2.png',fullPage:true});
await p.fill('#narasi','Oyen melompat jauh sekali ke seberang.');await p.locator('#narasi').blur();await buka();ok('narasi diubah: minta periksa lagi',/berubah sejak diperiksa/.test(await p.locator('.laporan').innerText()));
await selesai()})().catch(e=>{console.log('FAIL',e.message.slice(0,500),global.M?.errs);process.exit(1)});
