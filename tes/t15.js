// Buku proyek
const {siap}=require('./siap.js');(async()=>{const x=await siap(4);global.X=x;const {p,U,S,proyek,m,ok,ep,selesai}=x;
await proyek(null,{setuju:false,karakterOk:false,gambarOk:false});
await p.click('text=Ceritanya oke');await p.waitForFunction(()=>JSON.parse(localStorage['jadiin.projects'])[0].buku?.usul?.length);
await p.waitForSelector('#usul >> text=/4 usulan/');let d=await ep();ok('usulan 4, tokoh asing dibuang',d.buku.usul.length==4&&!JSON.stringify(d.buku).includes('Hantu'));ok('belum masuk buku tanpa persetujuan',!Object.keys(d.buku.ingatan).length&&!d.buku.dunia.length&&!d.buku.catatan.length);
await p.click('#usul >> text=Lihat');await p.waitForSelector('.usulan');await p.screenshot({path:S+'/b1.png',fullPage:true});
await p.click('.usul li:has-text("Dunia") >> text=Terima');d=await ep();ok('terima satu',d.buku.dunia[0].nama=='Perahu merah'&&d.buku.dunia[0].en=='small red wooden boat'&&d.buku.usul.length==3);
await p.click('.usul li:has-text("Catatan") >> text=Buang');d=await ep();ok('buang satu',!d.buku.catatan.length&&d.buku.usul.length==2);
await p.click('text=Terima semua');d=await ep();ok('terima semua',d.buku.ingatan.e1.teks.includes('menyeberangi')&&d.buku.tokoh.oyen.sifat=='penakut tapi nekat'&&!d.buku.usul.length);
await p.fill('#baru-aturan','Jangan ada adegan menakutkan');await p.locator('.butir.baru:has(#baru-aturan) >> text=Tambah').click();d=await ep();ok('aturan ditambah',d.buku.aturan[0].teks=='Jangan ada adegan menakutkan');
await p.fill('#baru-catatan','<img src=x onerror=alert(1)> Ep 3 teman baru');await p.locator('.butir.baru:has(#baru-catatan) >> text=Tambah').click();ok('catatan aman',await p.locator('.buku img[src="x"]').count()==0);
await p.locator('.tokohbuku textarea').first().fill('ceroboh sekali');await p.locator('h1').click();d=await ep();ok('sifat diubah pengguna',d.buku.tokoh.oyen.sifat=='ceroboh sekali');
ok('riwayat terisi',d.buku.riwayat.some(r=>/Naskah/.test(r.teks))&&d.buku.riwayat.some(r=>/Aturan/.test(r.teks)));
await p.screenshot({path:S+'/b2.png',fullPage:true});
// episode 2 membaca buku
await p.goto(U+'#/p/px');await p.waitForSelector('.kebuku');await p.screenshot({path:S+'/b3.png',fullPage:true});
m.calls.length=0;m.cocok=()=>({masalah:[{nomor:2,isi_buku:'takut air',masalah:'Oyen sudah tidak takut air.'},{nomor:99,isi_buku:'',masalah:'x'}]});
await p.click('text=Episode baru');await p.waitForSelector('#untuk',{state:'attached'});await p.fill('#ide','Oyen naik Perahu merah lagi');await p.locator('main button:text-is("Jadiin"),#layar button:text-is("Jadiin"),button.utama:text-is("Jadiin")').first().click();const pi=p.locator('button:text-is("Pilih ini")').first();await pi.waitFor({timeout:4000}).then(()=>pi.click()).catch(()=>{});
await p.waitForSelector('text=Tidak cocok dengan Buku proyek',{timeout:15000});
const tulis=m.calls.filter(c=>/Kamu PENULIS/i.test(c.t)||c.t.includes('"adegan"')&&!c.t.includes('PEMERIKSA BUKU')).map(c=>c.t).join('\n');
ok('Penulis menerima ingatan',tulis.includes('tidak takut air lagi'));ok('Penulis menerima aturan',tulis.includes('Jangan ada adegan menakutkan'));ok('Penulis menerima dunia',tulis.includes('small red wooden boat'));ok('Penulis menerima sifat',tulis.includes('ceroboh sekali'));
ok('masalah adegan tak ada dibuang',(await ep()).episode[1].cerita.buku.length==1);await p.screenshot({path:S+'/b4.png',fullPage:true});
m.cocok=null;const n=m.calls.length;await p.click('text=Minta Penulis perbaiki');await p.waitForFunction(()=>!document.querySelector('.pita-kerja'));await p.waitForTimeout(300);ok('perbaikan membawa masalahnya',m.calls.slice(n).some(c=>c.t.includes('Oyen sudah tidak takut air')));ok('peringatan hilang',await p.locator('text=Tidak cocok dengan Buku proyek').count()==0);
// Produser mencatat
await p.goto(U+'#/tanya');m.prod={jawaban:'Siap, ketuk Simpan ke buku.',tombol:[],catat:[{proyek:'P1',bagian:'tokoh',nama:'Oyen',isi:'takut kucing garong'},{proyek:'P9',bagian:'aturan',nama:'',isi:'zz'}]};
await p.locator('textarea,input[type=text]').first().fill('catat, Oyen takut kucing garong');await p.keyboard.press('Enter');await p.waitForSelector('text=Simpan ke buku >> nth=-1');await p.waitForSelector('button:has-text("Simpan ke buku")');
d=await ep();ok('belum tersimpan sebelum diketuk',!d.buku.catatan.some(c=>/garong/.test(c.teks)));ok('hanya satu usulan',await p.locator('button:has-text("Simpan ke buku")').count()==1);
const pc=m.calls.filter(c=>c.t.includes('Kamu PRODUSER')).pop();ok('Produser membaca buku',pc.t.includes('BUKU PROYEK P1')&&pc.t.includes('tidak takut air lagi'));
await p.click('button:has-text("Simpan ke buku")');d=await ep();ok('tersimpan setelah diketuk',d.buku.catatan.some(c=>/Oyen: takut kucing garong/.test(c.teks)));await p.waitForSelector('text=Tersimpan');await p.screenshot({path:S+'/b5.png'});
// Gagal mencatat
m.catat=null;await p.evaluate(()=>{const l=JSON.parse(localStorage['jadiin.projects']);delete l[0].buku.dicatat.e1;localStorage['jadiin.projects']=JSON.stringify(l)});m.mode='402';await p.goto(U+'#/p/px/buku');await p.reload();await p.click('button:has-text("Catat")');await p.waitForSelector('.usulan .salah');ok('gagal mencatat ada pesan',true);
await selesai()})().catch(async e=>{console.log('ERR',e.message.slice(0,300),e.stack.match(/t1\d.js:\d+/)?.[0],X.m.errs.join('|'),X.p.url());await X.p.screenshot({path:X.S+'/gagal-t15.png'});console.log((await X.p.innerText('body')).slice(0,900));process.exit(1)});
