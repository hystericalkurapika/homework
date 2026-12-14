(function(){
'use strict';
var root=document.getElementById('arch');if(!root)return;
var panel=document.getElementById('apanel'),tabs=document.getElementById('arch-tabs');
var cur='trad',timer=null;
var D={
 cpu:{n:'Processor',t:'Pusat pengolahan yang mengeksekusi instruksi. Processor terhubung ke cache lewat bus lokal, sehingga akses yang sering dilakukan tidak perlu keluar ke bus sistem.'},
 cache:{n:'Cache',t:'Memori kecil dan cepat di dekat processor. Pada arsitektur tradisional, cache tersambung ke bus lokal (ke processor) dan juga ke bus sistem (ke memori utama dan antarmuka bus ekspansi).'},
 lio:{n:'Local I/O Controller',t:'Pengendali I/O yang tersambung langsung ke bus lokal. Lewat pengendali ini, perangkat I/O tertentu bisa dilayani tanpa harus melewati bus sistem.'},
 mem:{n:'Main Memory',t:'Memori utama tersambung ke bus sistem. Karena bus sistem dipisah dari bus lokal, lalu lintas antara memori dan perangkat I/O tidak langsung mengganggu hubungan processor dengan cache.'},
 xif:{n:'Expansion Bus Interface',t:'Penghubung antara bus yang lebih cepat dan bus ekspansi. Pada arsitektur tradisional ia menghubungkan bus sistem ke bus ekspansi. Pada arsitektur kinerja tinggi ia menghubungkan bus kecepatan tinggi ke bus ekspansi. Perangkat yang lebih lambat dipisahkan di balik antarmuka ini.'},
 br:{n:'Cache / Bridge',t:'Pada arsitektur kinerja tinggi, cache menyatu dengan jembatan (bridge) yang menghubungkan processor ke bus sistem (menuju memori utama) dan ke bus kecepatan tinggi. Jembatan ini yang membuat bus kecepatan tinggi terintegrasi dengan processor tetapi tetap independen.'},
 net:{n:'Network',t:'Antarmuka jaringan. Pada arsitektur tradisional, ia dipasang di bus ekspansi bersama perangkat lain.',dev:1},
 lan:{n:'LAN',t:'Antarmuka jaringan lokal, misalnya Fast Ethernet. Karena butuh kecepatan tinggi, ia dipasang di bus kecepatan tinggi, bukan di bus ekspansi.',dev:1},
 scsi:{n:'SCSI',t:'Antarmuka untuk perangkat penyimpanan dan perangkat lain. Pada arsitektur tradisional ia ada di bus ekspansi, sedangkan pada arsitektur kinerja tinggi ia dipindah ke bus kecepatan tinggi.',dev:1},
 p1394:{n:'P1394',t:'Standar bus serial berkecepatan tinggi (IEEE 1394, dikenal juga sebagai FireWire), dipakai misalnya untuk kamera video dan penyimpanan. Pada gambar ini ia dipasang di bus kecepatan tinggi.',dev:1},
 vga:{n:'VGA',t:'Pengendali tampilan ke monitor. Karena data grafis besar dan terus mengalir, ia dipasang di bus kecepatan tinggi.',dev:1},
 video:{n:'Video',t:'Perangkat video, misalnya pengendali atau kartu video. Seperti VGA, kebutuhan datanya tinggi sehingga dipasang di bus kecepatan tinggi.',dev:1},
 modem:{n:'Modem',t:'Perangkat komunikasi yang kebutuhan kecepatannya relatif rendah, sehingga cukup dipasang di bus ekspansi.',dev:1},
 fax:{n:'Fax',t:'Perangkat faksimile. Kecepatannya rendah, sehingga dipasang di bus ekspansi.',dev:1},
 printer:{n:'Printer',t:'Perangkat pencetak. Kecepatannya rendah, sehingga dipasang di bus ekspansi.',dev:1},
 serial:{n:'Serial',t:'Port serial. Kecepatannya rendah, sehingga dipasang di bus ekspansi.',dev:1},
 b_loc:{n:'Local Bus',t:'Bus pendek dan cepat yang menghubungkan processor dengan cache.'},
 b_sys:{n:'System Bus',t:'Bus yang menghubungkan memori utama dengan bagian lain. Karena dipisah dari bus lokal, lalu lintas ke memori tidak langsung mengganggu processor.'},
 b_exp:{n:'Expansion Bus',t:'Bus untuk menambah perangkat I/O. Perangkat di sini tidak berebut langsung dengan lalu lintas processor dan memori.'},
 b_fast:{n:'High Speed Bus',t:'Bus khusus perangkat berkebutuhan tinggi. Perubahan arsitektur processor tidak banyak memengaruhi bus ini, karena terhubung lewat jembatan.'}
};
var A={
 trad:{title:'Arsitektur bus jamak tradisional',intro:'Processor dan cache dihubungkan bus lokal, dan Local I/O Controller ikut tersambung ke bus lokal ini. Cache dan Main Memory tersambung ke bus sistem. Dari bus sistem, Expansion Bus Interface menghubungkan ke bus ekspansi tempat Network, SCSI, Modem, dan Serial berada. Kelemahannya, jika selisih kecepatan antarperangkat besar, perangkat cepat ikut tertahan di bus yang sama.',
  tiers:[
   {nodes:[['cpu','Processor','c-cpu'],['cache','Cache','c-cpu'],['lio','Local I/O Controller','c-br']],bar:['b_loc','Local Bus','']},
   {nodes:[['mem','Main Memory','c-mem'],['xif','Expansion Bus Interface','c-br']],bar:['b_sys','System Bus','sys']},
   {nodes:[['net','Network','c-io'],['scsi','SCSI','c-io'],['modem','Modem','c-io'],['serial','Serial','c-io']],bar:['b_exp','Expansion Bus','exp']}
  ],path:['net','b_exp','xif','b_sys','mem']},
 hp:{title:'Arsitektur bus jamak kinerja tinggi',intro:'Processor dihubungkan ke Cache / Bridge lewat bus lokal. Dari jembatan ini ada dua jalur: System Bus ke Main Memory, dan High Speed Bus untuk LAN, SCSI, P1394, VGA, dan Video. Expansion Bus Interface lalu menghubungkan High Speed Bus ke Expansion Bus untuk perangkat lambat: Modem, Fax, Printer, dan Serial.',
  tiers:[
   {nodes:[['cpu','Processor','c-cpu'],['br','Cache / Bridge','c-br']],bar:['b_loc','Local Bus','']},
   {nodes:[['mem','Main Memory','c-mem']],bar:['b_sys','System Bus','sys']},
   {nodes:[['lan','LAN','c-io'],['scsi','SCSI','c-io'],['p1394','P1394','c-io'],['vga','VGA','c-io'],['video','Video','c-io']],bar:['b_fast','High Speed Bus','fast']},
   {nodes:[['xif','Expansion Bus Interface','c-br']],bar:null},
   {nodes:[['modem','Modem','c-io'],['fax','Fax','c-io'],['printer','Printer','c-io'],['serial','Serial','c-io']],bar:['b_exp','Expansion Bus','exp']}
  ],path:['lan','b_fast','br','b_sys','mem']}
};
function draw(){
  var a=A[cur],h='';
  a.tiers.forEach(function(t){
    h+='<div class="tier"><div class="nodes">';
    t.nodes.forEach(function(n){h+='<button type="button" class="nd '+n[2]+'" data-k="'+n[0]+'" data-l="'+n[1]+'" aria-pressed="false">'+n[1]+'</button>'});
    h+='</div>';
    if(t.bar)h+='<button type="button" class="bar '+t.bar[2]+'" data-k="'+t.bar[0]+'" data-l="'+t.bar[1]+'" aria-pressed="false">'+t.bar[1]+'</button>';
    h+='</div>';
  });
  root.innerHTML=h;
  panel.innerHTML='<h3>'+a.title+'</h3><p>'+a.intro+'</p><p class="analogy">Tekan komponen mana pun untuk melihat fungsinya.</p>';
}
function info(k,l){
  var d=D[k];
  panel.innerHTML='<h3>'+(d.dev?l:d.n)+'</h3><p>'+d.t+'</p><p class="analogy">'+A[cur].title+'</p>';
}
root.addEventListener('click',function(e){
  var b=e.target.closest('button[data-k]');if(!b)return;
  [].forEach.call(root.querySelectorAll('[data-k]'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  info(b.dataset.k,b.dataset.l);
});
tabs.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  cur=b.dataset.a;[].forEach.call(tabs.children,function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  clearTimeout(timer);draw();
});
document.getElementById('play').addEventListener('click',function(){
  clearTimeout(timer);
  var keys=A[cur].path,els=keys.map(function(k){return root.querySelector('[data-k="'+k+'"]')});
  var i=0;
  (function step(){
    els.forEach(function(x){x.classList.remove('hot')});
    if(i>=els.length)return;
    els[i].classList.add('hot');
    var d=D[keys[i]];
    panel.innerHTML='<h3>Langkah '+(i+1)+' dari '+els.length+': '+(els[i].dataset.l||d.n)+'</h3><p>'+d.t+'</p>';
    i++;timer=setTimeout(step,1600);
  })();
});
draw();
})();
