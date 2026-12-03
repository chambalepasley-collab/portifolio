(function(){
var $=function(i){return document.getElementById(i)};
var S={a:[],w:[],b:[],tab:"w"},db=null,local=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function why(e){var m=e&&(e.message||e.details||e.hint);return m?" ("+m+")":""}
function say(t){$("msg").textContent=t}

function shrink(file,max){return new Promise(function(ok){
  if(!file)return ok("");
  var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){
    var k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");
    c.width=im.width*k;c.height=im.height*k;c.getContext("2d").drawImage(im,0,0,c.width,c.height);
    ok(c.toDataURL("image/jpeg",.78))};im.onerror=function(){ok("")};im.src=r.result};
  r.onerror=function(){ok("")};r.readAsDataURL(file)})}

function thumb(src,fallback){var d=el("div","img");if(src){var i=new Image();i.alt="";i.src=src;d.appendChild(i)}else d.textContent=(fallback||"?").charAt(0).toUpperCase();return d}
function aluno(id){return S.a.find(function(x){return x.id===id})}

function render(){
  var q=$("q").value.toLowerCase(),fy=$("fy").value,g=$("g");g.textContent="";
  var yrs={};S.a.forEach(function(a){if(a.ano)yrs[a.ano]=1});
  $("stA").textContent=S.a.length;$("stT").textContent=S.w.length;$("stY").textContent=Object.keys(yrs).length;
  $("gt").textContent={a:"Estudantes",w:"Trabalhos",g:"Trabalhos em grupo"}[S.tab];
  var cur=$("fy").value,o=$("fy");o.length=1;
  Object.keys(yrs).sort().reverse().forEach(function(y){var p=document.createElement("option");p.value=p.textContent=y;o.appendChild(p)});o.value=cur;
  var n=0;
  if(S.tab!=="a"){
    S.w.filter(function(w){var a=aluno(w.autor)||{};return ((w.tipo==="g")===(S.tab==="g"))&&(!fy||String(a.ano)===fy)&&(!q||(w.titulo+" "+(a.nome||"")+" "+w.cat+" "+(w.grupo||"")).toLowerCase().indexOf(q)>-1)})
    .sort(function(a,b){return (b.ts||0)-(a.ts||0)}).forEach(function(w){n++;
      var a=aluno(w.autor)||{nome:"Autor desconhecido"},c=el("div","card");
      c.appendChild(thumb(w.img,w.titulo));var i=el("div","ci");i.appendChild(el("h3","",w.titulo));
      i.appendChild(el("small","",w.tipo==="g"?(w.grupo||"Grupo")+" · "+(w.membros||[]).length+" membros":a.nome+(a.ano?" · "+a.ano:"")));i.appendChild(document.createElement("br"));i.appendChild(el("span","tag",w.cat));
      c.appendChild(i);c.onclick=function(){openW(w)};g.appendChild(c)});
  }else{
    S.a.filter(function(a){return (!fy||String(a.ano)===fy)&&(!q||(a.nome+" "+(a.bio||"")).toLowerCase().indexOf(q)>-1)})
    .sort(function(a,b){return a.nome.localeCompare(b.nome)}).forEach(function(a){n++;
      var c=el("div","card");c.appendChild(thumb(a.foto,a.nome));var i=el("div","ci");i.appendChild(el("h3","",a.nome));
      i.appendChild(el("small","","Turma "+(a.ano||"—")+" · "+S.w.filter(function(w){return w.autor===a.id}).length+" trabalho(s)"));
      c.appendChild(i);c.onclick=function(){openA(a)};g.appendChild(c)});
  }
  if(!n)g.appendChild(el("div","empty",S.tab==="a"?"Ainda não há perfis. Cria o teu!":"Ainda não há trabalhos aqui. Sê o primeiro a adicionar!"));slider();
}

function apagar(c,id){
  if(SBC&&c==="trabalhos"){var w=S.w.find(function(x){return x.id===id});if(w&&w.fid){if(/\/$/.test(w.fid))removerPasta(w);else SBC.storage.from("ficheiros").remove([w.fid])}}
  if(db)return db.collection(c).doc(id).delete();
  var k=c==="alunos"?"a":c==="banners"?"b":"w";S[k]=S[k].filter(function(x){return x.id!==id});render();persist();return Promise.resolve()}
function remover(aviso,fn){
  var r=el("div","rmv"),b=el("button","btn o dng","Remover");r.appendChild(b);
  b.onclick=function(){r.textContent="";r.appendChild(el("p","",aviso));
    var n=el("button","btn o sm","Cancelar"),s=el("button","btn dg2","Sim, remover");
    n.onclick=function(){r.replaceWith(remover(aviso,fn))};
    s.onclick=async function(){s.disabled=true;s.textContent="A remover...";
      try{await fn();$("dV").close();say("")}catch(e){s.disabled=false;s.textContent="Sim, remover";say("Não foi possível remover.")}};
    r.appendChild(n);r.appendChild(s)};
  return r}
function avatar(a){var d=el("div","av");if(a.foto){var m=new Image();m.alt="";m.src=a.foto;d.appendChild(m)}else d.textContent=(a.nome||"?").charAt(0).toUpperCase();return d}
function ficheiro(w){
  var src=w.fdata?blobUrl(w):(w.fid?furl(w):"");if(!src)return null;
  var e=(String(w.fnome||"").split(".").pop()||"").toLowerCase(),f=el("div","fl"),pv=previa(w,src);
  if(pv){var pw=el("div","pv");pw.appendChild(pv);f.appendChild(pw)}
  var r=el("div","fi");r.appendChild(el("div","ic",e||"file"));
  var m=el("div","fm");m.appendChild(el("b","",w.fnome||"ficheiro"));if(w.fsize)m.appendChild(el("span","",mb(w.fsize)));r.appendChild(m);
  var b=el("div","fb2"),ab;if(/^html?$/.test(e)&&pv){var op=el("a","btn","A carregar...");op.href="#";op.onclick=function(ev){if(op.getAttribute("href")==="#")ev.preventDefault()};
    pv.ready.then(function(u){if(u){op.href=u;op.target="_blank";op.rel="noopener";op.textContent="Abrir"}else op.textContent="Indisponível"});
    var fs=el("button","btn o","Ecrã inteiro");fs.onclick=function(){if(pv.requestFullscreen)pv.requestFullscreen()};b.appendChild(op);b.appendChild(fs);ab=null}
  else{ab=el("a","btn","Abrir");ab.href=src;ab.target="_blank";ab.rel="noopener"}if(ab)b.appendChild(ab);
  if(w.fdata){var d=el("a","btn o","Descarregar");d.href=src;d.download=w.fnome||"trabalho";b.appendChild(d)}
  else if(DL){var bd=el("button","btn o","Descarregar");bd.onclick=function(){baixar(w)};b.appendChild(bd)}
  r.appendChild(b);f.appendChild(r);return f}
function openW(w){var a=aluno(w.autor)||{nome:"Autor desconhecido"},v=$("vb");v.textContent="";
  if(w.img){var i=new Image();i.className="cover";i.alt=w.titulo;i.src=w.img;v.appendChild(i)}
  var b=el("div","vbd"+(w.img?"":" nc")),t=el("div","tags");t.appendChild(el("span","tag",w.cat));if(w.tipo==="g")t.appendChild(el("span","tag","Em grupo"));
  b.appendChild(t);b.appendChild(el("h2","",w.titulo));
  var by=el("div","by");by.appendChild(avatar(a));var bt=el("div");bt.appendChild(el("b","",a.nome));bt.appendChild(el("span","",a.ano?"Turma "+a.ano:"Estudante"));by.appendChild(bt);b.appendChild(by);
  if(w.desc)b.appendChild(el("p","vd",w.desc));
  if(w.tipo==="g"){var s=el("div","sec");s.appendChild(el("small","",w.grupo||"Grupo"));var c=el("div","chips");(w.membros||[]).forEach(function(m){var x=aluno(m);if(x)c.appendChild(el("span","chip",x.nome))});s.appendChild(c);b.appendChild(s)}
  if(isPasta(w))b.appendChild(caixaPasta(w));else{var fl=ficheiro(w);if(fl)b.appendChild(fl)}
  b.appendChild(remover("Remover este trabalho? Não é possível desfazer.",function(){return apagar("trabalhos",w.id)}));
  v.appendChild(b);v.scrollTop=0;$("dV").showModal()}
function openA(a){var v=$("vb");v.textContent="";
  if(a.foto){var i=new Image();i.className="cover";i.alt=a.nome;i.src=a.foto;v.appendChild(i)}
  var b=el("div","vbd"+(a.foto?"":" nc")),t=el("div","tags");t.appendChild(el("span","tag","Turma "+(a.ano||"—")));b.appendChild(t);
  b.appendChild(el("h2","",a.nome));
  if(a.bio)b.appendChild(el("p","vd",a.bio));
  if(a.contacto){var s=el("div","sec");s.appendChild(el("small","","Contacto"));s.appendChild(el("div","",a.contacto));b.appendChild(s)}
  var ws=S.w.filter(function(w){return w.autor===a.id});
  if(ws.length){var s2=el("div","sec");s2.appendChild(el("small","","Trabalhos ("+ws.length+")"));var u=el("ul","lst");
    ws.forEach(function(w){var li=el("li");li.appendChild(el("b","",w.titulo));li.appendChild(el("span","",w.cat));u.appendChild(li)});s2.appendChild(u);b.appendChild(s2)}
  b.appendChild(remover(ws.length?"Remover este perfil e os seus "+ws.length+" trabalho(s)? Não é possível desfazer.":"Remover este perfil? Não é possível desfazer.",
    function(){return Promise.all(ws.map(function(w){return apagar("trabalhos",w.id)})).then(function(){return apagar("alunos",a.id)})}));
  v.appendChild(b);v.scrollTop=0;$("dV").showModal()}

$("dV").addEventListener("click",function(e){if(e.target===this)this.close()});
var AS=null,DL=null;
var TIPOS={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",mp4:"video/mp4",webm:"video/webm",csv:"text/csv",txt:"text/plain",md:"text/markdown",json:"application/json",html:"text/html",htm:"text/html",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation"};
async function subir(file){
  var e=(file.name.split(".").pop()||"").toLowerCase();
  if(!TIPOS[e]){say("Formato não suportado. Usa PDF, Word (DOC/DOCX), PowerPoint (PPT/PPTX), HTML, imagem, MP4, WebM, CSV, TXT, MD ou JSON.");return null}
  if(file.size>52428800){say("O ficheiro tem mais de 50 MB (limite do Supabase gratuito). Para vídeos grandes, usa um link do YouTube/Vimeo na descrição.");return null}
  if(!AS){
    if(db){say("O envio de ficheiros não está ativo nesta página. Publica-a com a capacidade de ficheiros (assets) ativada.");return null}
    return new Promise(function(ok){var r=new FileReader();r.onload=function(){say("");ok({fdata:r.result,fnome:file.name,fsize:file.size})};r.onerror=function(){say("Não foi possível ler o ficheiro.");ok(null)};r.readAsDataURL(file)})}
  say("A enviar ficheiro...");
  try{var r=await AS.upload(file,{type:/^html?$/.test(e)?"text/plain":TIPOS[e]});say("");return {fid:r.id,fnome:file.name,fsize:r.sizeBytes}}
  catch(x){say(x&&x.code==="too_large"?"O ficheiro tem mais de 50 MB.":"Não foi possível enviar o ficheiro."+why(x));return null}}
function blobUrl(w){
  try{var m=/^data:([^;,]*)(;base64)?,(.*)$/s.exec(w.fdata);if(!m)return "";
    var bin=m[2]?atob(m[3]):decodeURIComponent(m[3]),a=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
    var e=(String(w.fnome||"").split(".").pop()||"").toLowerCase();
    return URL.createObjectURL(new Blob([a],{type:TIPOS[e]||m[1]||"application/octet-stream"}))}
  catch(x){return ""}}
function previa(w,src){
  var e=(String(w.fnome||"").split(".").pop()||"").toLowerCase(),n=null;
  if(/^(png|jpg|jpeg|gif|webp)$/.test(e)){n=new Image();n.alt=w.fnome||"";n.className="big"}
  else if(/^(mp4|webm)$/.test(e)){n=document.createElement("video");n.controls=true;n.className="big"}
  else if(e==="pdf"){n=document.createElement("iframe");n.style.cssText="width:100%;height:420px;border:1px solid #ccc;border-radius:8px";n.title=w.fnome||"PDF"}
  else if(/^(docx?|pptx?)$/.test(e)){if(!/^https?:/i.test(src))return null;n=document.createElement("iframe");n.title=w.fnome||"Documento";n.className="docv";n.allowFullscreen=true;n.src="https://view.officeapps.live.com/op/embed.aspx?src="+encodeURIComponent(src);return n}
  else if(/^html?$/.test(e)){n=document.createElement("iframe");n.setAttribute("sandbox","allow-scripts allow-forms allow-popups allow-modals");n.allowFullscreen=true;n.title=w.fnome||"HTML";
    n.style.cssText="width:100%;height:480px;border:1px solid #ccc;border-radius:8px;background:#fff;max-width:100%";
    n.ready=fetch(src).then(function(r){if(!r.ok)throw new Error(r.status);return r.text()}).then(function(t){n.srcdoc=t;return URL.createObjectURL(new Blob([t],{type:"text/html;charset=utf-8"}))}).catch(function(x){n.srcdoc="<p style='font-family:sans-serif'>Não foi possível carregar este ficheiro"+(x&&x.message?" ("+x.message+")":"")+".</p>";return ""});return n}
  if(n){n.src=src;n.style.maxWidth="100%";return n}return null}
function mb(n){return n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"}
async function baixar(w){
  try{var r=await fetch(furl(w));if(!r.ok)throw 0;var b=await r.blob();await DL.save({filename:w.fnome||"trabalho",data:b})}
  catch(x){if(!x||x.code!=="declined")say("Não foi possível descarregar. Tenta o botão Abrir ficheiro.")}}
function idb(){return new Promise(function(ok,no){var r=indexedDB.open("webportfolio",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}})}
function persist(){if(db)return;idb().then(function(d){var t=d.transaction("kv","readwrite");t.objectStore("kv").put({a:S.a,w:S.w,b:S.b},"state");t.onerror=function(){say("Não foi possível guardar neste navegador (sem espaço?).")}}).catch(function(){say("Não foi possível guardar neste navegador.")})}
function restore(){return idb().then(function(d){return new Promise(function(ok){var q=d.transaction("kv").objectStore("kv").get("state");q.onsuccess=function(){var s=q.result;if(s){S.a=s.a||[];S.w=s.w||[];S.b=s.b||[]}ok()};q.onerror=function(){ok()}})}).catch(function(){}).then(function(){render()})}

/* ===== PASTAS DE TRABALHO (HTML, CSS, JS, imagens e outros ficheiros) =====
   Supabase: cada ficheiro vai para "ficheiros/<id>/<n>.<ext>" e um manifest.json guarda os caminhos originais.
   O trabalho fica com fid="<id>/" (a barra no fim indica "pasta") e fnome=página inicial.
   Modo local: os ficheiros ficam no navegador (w.fpasta). */
var MIME2={css:"text/css",js:"text/javascript",mjs:"text/javascript",svg:"image/svg+xml",ico:"image/x-icon",woff:"font/woff",woff2:"font/woff2",ttf:"font/ttf",otf:"font/otf",xml:"application/xml",webmanifest:"application/manifest+json",mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",avif:"image/avif",bmp:"image/bmp",zip:"application/zip",pdf:"application/pdf",mp4:"video/mp4",webm:"video/webm",txt:"text/plain",md:"text/markdown",json:"application/json",csv:"text/csv",html:"text/html",htm:"text/html",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp"};
var BLOQ=/^(exe|msi|bat|cmd|scr|com|dll|apk|app|dmg|sh|ps1|vbs)$/;
function ext(p){var m=/\.([A-Za-z0-9]+)$/.exec(p);return m?m[1].toLowerCase():""}
function mimeDe(p){return MIME2[ext(p)]||"application/octet-stream"}
function isPasta(w){return !!w.fpasta||/\/$/.test(w.fid||"")}
function slug(t){return String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/gi,"-").replace(/^-+|-+$/g,"").toLowerCase()}
function tiraRaiz(a){var r={};a.forEach(function(x){r[x.path.split("/")[0]]=1});
  if(Object.keys(r).length===1&&a.every(function(x){return x.path.indexOf("/")>-1}))a.forEach(function(x){x.path=x.path.slice(x.path.indexOf("/")+1)});return a}
function filtrar(a){return a.filter(function(x){var p=x.path;return p&&!/(^|\/)(\.git|node_modules|__MACOSX)\//.test(p)&&!/(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/i.test(p)&&!BLOQ.test(ext(p))})}
function lerPasta(files){
  var a=Array.from(files).map(function(f){return{path:(f.webkitRelativePath||f.name).replace(/\\/g,"/").replace(/^\/+/,""),file:f}});
  a=filtrar(tiraRaiz(a));var er=validar(a);if(er){say(er);return null}return a}
async function lerZip(file){
  if(!window.JSZip){say("Não foi possível abrir o zip (a biblioteca não carregou). Tenta enviar a pasta em vez do zip.");return null}
  say("A ler o zip...");
  try{var z=await JSZip.loadAsync(file),a=[],n=Object.keys(z.files).filter(function(k){return !z.files[k].dir});
    for(var i=0;i<n.length;i++){a.push({path:n[i].replace(/\\/g,"/").replace(/^\/+/,""),file:await z.files[n[i]].async("blob")})}
    a=filtrar(tiraRaiz(a));var er=validar(a);say(er);return er?null:a}
  catch(e){say("Não foi possível ler o zip."+why(e));return null}}
function validar(a){
  if(!a.length)return "A pasta está vazia (ou só tinha ficheiros ignorados).";
  if(a.length>1000)return "A pasta tem mais de 1000 ficheiros.";
  var t=0;for(var i=0;i<a.length;i++){if(a[i].file.size>52428800)return "O ficheiro «"+a[i].path+"» tem mais de 50 MB (limite do Supabase gratuito).";t+=a[i].file.size}
  if(t>314572800)return "A pasta tem mais de 300 MB ("+mb(t)+").";return ""}
function achaEntrada(paths){
  var h=paths.filter(function(p){return /\.html?$/i.test(p)});if(!h.length)return "";
  var dp=function(p){return p.split("/").length};
  var ix=h.filter(function(p){return /(^|\/)index\.html?$/i.test(p)}).sort(function(a,b){return dp(a)-dp(b)||(a<b?-1:1)});
  if(ix.length)return ix[0];return h.sort(function(a,b){return dp(a)-dp(b)||(a<b?-1:1)})[0]}
async function enviarPasta(a,id){
  var paths=a.map(function(x){return x.path}),entry=achaEntrada(paths),total=a.reduce(function(t,x){return t+x.file.size},0);
  if(!SBC){
    if(db){say("O envio de pastas precisa do Supabase ligado.");return null}
    var files={};a.forEach(function(x){var t=mimeDe(x.path);files[x.path]={t:t,b:new Blob([x.file],{type:t})}});
    say("");return{fpasta:{entry:entry,files:files,total:total},fnome:entry,fsize:total,fid:""}}
  var m={entry:entry,files:{}},keys=[],i=0,feitos=0,falha=null;
  a.forEach(function(x,n){var e=ext(x.path);m.files[x.path]={k:n+(e&&e.length<=8?"."+e:""),t:mimeDe(x.path),s:x.file.size}});
  async function worker(){while(!falha){var n=i++;if(n>=a.length)return;var x=a[n],f=m.files[x.path];
    try{await AS.putAt(id+"/"+f.k,x.file,/^html?$/.test(ext(x.path))?"text/plain":f.t);keys.push(id+"/"+f.k);feitos++;say("A enviar pasta... "+feitos+"/"+a.length)}catch(e){falha=e}}}
  say("A enviar pasta... 0/"+a.length);
  await Promise.all([worker(),worker(),worker(),worker()]);
  if(!falha){try{await AS.putAt(id+"/manifest.json",new Blob([JSON.stringify(m)],{type:"application/json"}),"application/json");keys.push(id+"/manifest.json")}catch(e){falha=e}}
  if(falha){try{await SBC.storage.from("ficheiros").remove(keys)}catch(x){}say("Não foi possível enviar a pasta."+why(falha));return null}
  say("");return{fid:id+"/",fnome:entry,fsize:total}}
function pub(k){return SBC.storage.from("ficheiros").getPublicUrl(k).data.publicUrl}
var CTX={};
async function ctxDe(w){
  if(CTX[w.id])return CTX[w.id];var c,memo={};
  if(w.fpasta){var fs=w.fpasta.files;c={entry:w.fpasta.entry,paths:Object.keys(fs).sort(),size:w.fpasta.total,get:async function(p){return fs[p]?fs[p].b:null}}}
  else{var base=w.fid,r=await fetch(pub(base+"manifest.json"));if(!r.ok)throw new Error("manifest "+r.status);var m=await r.json(),sz=0,ks=[base+"manifest.json"];
    Object.keys(m.files).forEach(function(p){sz+=m.files[p].s||0;ks.push(base+m.files[p].k)});
    c={entry:m.entry,paths:Object.keys(m.files).sort(),size:sz,keys:ks,get:function(p){var f=m.files[p];if(!f)return Promise.resolve(null);
      if(!memo[p])memo[p]=fetch(pub(base+f.k)).then(function(x){if(!x.ok)throw new Error(x.status);return x.blob()}).then(function(b){return new Blob([b],{type:f.t})});return memo[p]}}}
  CTX[w.id]=c;return c}
async function removerPasta(w){try{var c=await ctxDe(w);if(c.keys)await SBC.storage.from("ficheiros").remove(c.keys)}catch(e){}delete CTX[w.id]}
function resolve(base,rel){
  rel=String(rel||"").trim();if(!rel||/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(rel))return null;
  try{var u=new URL(rel,"http://h/"+base.split("/").map(encodeURIComponent).join("/"));return{p:decodeURIComponent(u.pathname.slice(1)),h:u.hash}}catch(e){return null}}
function achar(c,p){if(c.paths.indexOf(p)>-1)return p;var q=p.replace(/\/$/,"");q=(q?q+"/":"")+"index.html";return c.paths.indexOf(q)>-1?q:null}
var NAVJS='document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a[data-go],a[data-open]");if(!a)return;e.preventDefault();parent.postMessage({wp:1,go:a.getAttribute("data-go"),open:a.getAttribute("data-open")},"*")},true);';
var VIEW={w:null,c:null,hist:[],urls:[]};
async function montar(c,path,sink){
  var blob=await c.get(path);if(!blob)throw new Error("ficheiro não encontrado: "+path);
  var cache={},busy={};
  async function css(t,base){
    var re=/url\(\s*(['"]?)([^'")]+)\1\s*\)|@import\s+(['"])([^'"]+)\3/g,ms=[],m;while((m=re.exec(t)))ms.push(m);
    var rp=await Promise.all(ms.map(async function(m){var r=resolve(base,m[2]||m[4]);if(!r||c.paths.indexOf(r.p)<0||busy[r.p])return null;var u=await bUrl(r.p);return u?u+(r.h||""):null}));
    var out="",pos=0;ms.forEach(function(m,i){out+=t.slice(pos,m.index);var u=rp[i];out+=u?(m[2]?'url("'+u+'")':'@import "'+u+'"'):m[0];pos=m.index+m[0].length});return out+t.slice(pos)}
  async function bUrl(p){
    if(cache[p])return cache[p];var b=await c.get(p);if(!b)return null;
    if(ext(p)==="css"){busy[p]=1;var t=await css(await b.text(),p);busy[p]=0;b=new Blob([t],{type:"text/css"})}
    var u=URL.createObjectURL(b);cache[p]=u;(sink||VIEW.urls).push(u);return u}
  var doc=new DOMParser().parseFromString(await blob.text(),"text/html"),jobs=[];
  async function attr(e,n){var v=e.getAttribute(n);if(!v)return;var r=resolve(path,v);if(!r||c.paths.indexOf(r.p)<0)return;var u=await bUrl(r.p);if(u)e.setAttribute(n,u+(r.h||""))}
  doc.querySelectorAll("base").forEach(function(e){e.remove()});
  doc.querySelectorAll("link[href]").forEach(function(e){jobs.push(attr(e,"href"))});
  doc.querySelectorAll("script[src]").forEach(function(e){jobs.push(attr(e,"src"))});
  doc.querySelectorAll("img[src],source[src],video[src],audio[src],track[src],embed[src],input[src],iframe[src]").forEach(function(e){jobs.push(attr(e,"src"))});
  doc.querySelectorAll("video[poster]").forEach(function(e){jobs.push(attr(e,"poster"))});
  doc.querySelectorAll("object[data]").forEach(function(e){jobs.push(attr(e,"data"))});
  doc.querySelectorAll("[srcset]").forEach(function(e){jobs.push((async function(){
    var o=await Promise.all(e.getAttribute("srcset").split(",").map(async function(x){var q=x.trim().split(/\s+/),r=resolve(path,q[0]);if(r&&c.paths.indexOf(r.p)>-1){var u=await bUrl(r.p);if(u)q[0]=u}return q.join(" ")}));
    e.setAttribute("srcset",o.join(", "))})())});
  doc.querySelectorAll("style").forEach(function(e){jobs.push((async function(){e.textContent=await css(e.textContent,path)})())});
  doc.querySelectorAll("[style]").forEach(function(e){jobs.push((async function(){e.setAttribute("style",await css(e.getAttribute("style"),path))})())});
  await Promise.all(jobs);
  doc.querySelectorAll("a[href]").forEach(function(a){
    var h=a.getAttribute("href"),r=resolve(path,h),q=r&&achar(c,r.p);
    if(q){a.setAttribute(/^html?$/.test(ext(q))?"data-go":"data-open",q);a.setAttribute("href","#")}
    else if(/^https?:/i.test(h))a.setAttribute("target","_blank")});
  var sc=doc.createElement("script");sc.textContent=NAVJS;doc.head.insertBefore(sc,doc.head.firstChild);
  return "<!doctype html>\n"+doc.documentElement.outerHTML}
function limpaView(){VIEW.urls.forEach(function(u){URL.revokeObjectURL(u)});VIEW.urls=[]}
function erroFrame(t){return "<p style='font-family:sans-serif;padding:24px;color:#444'>"+t+"</p>"}
async function irPara(path,empurra){
  $("sTt").textContent="A carregar...";limpaView();
  try{var h=await montar(VIEW.c,path);if(empurra)VIEW.hist.push(path);$("sFr").srcdoc=h;$("sTt").textContent=VIEW.w.titulo+" · "+path;$("sBk").disabled=VIEW.hist.length<2}
  catch(e){$("sFr").srcdoc=erroFrame("Não foi possível abrir esta página."+why(e));$("sTt").textContent=VIEW.w.titulo}}
async function abrirSite(w,path){
  VIEW.w=w;VIEW.hist=[];$("sBk").disabled=true;$("sFr").srcdoc="";$("sTt").textContent="A carregar...";if(!$("dS").open)$("dS").showModal();
  try{VIEW.c=await ctxDe(w)}catch(e){$("sFr").srcdoc=erroFrame("Não foi possível ler a pasta."+why(e));return}
  await irPara(path||VIEW.c.entry,true)}
async function abrirNaAba(c,p){
  var w2=window.open("","_blank");
  try{var b=await c.get(p),u=URL.createObjectURL(new Blob([b],{type:mimeDe(p)}));if(w2)w2.location.href=u;else say("O navegador bloqueou o novo separador. Permite pop-ups para este site.")}
  catch(e){if(w2)w2.close();say("Não foi possível abrir o ficheiro."+why(e))}}
function guardaBlob(b,nome){var u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=nome;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}
async function zipDe(w,btn){
  if(!window.JSZip){say("Não foi possível criar o zip (a biblioteca não carregou).");return}
  var t=btn.textContent;btn.disabled=true;btn.textContent="A preparar...";
  try{var c=await ctxDe(w),z=new JSZip();for(var i=0;i<c.paths.length;i++)z.file(c.paths[i],await c.get(c.paths[i]));
    guardaBlob(await z.generateAsync({type:"blob"}),(slug(w.titulo)||"trabalho")+".zip")}
  catch(e){say("Não foi possível criar o zip."+why(e))}
  btn.disabled=false;btn.textContent=t}
var INL=[];
function limpaInl(){INL.forEach(function(x){x.urls.forEach(function(u){URL.revokeObjectURL(u)})});INL=[]}
function caixaPasta(w){
  limpaInl();
  var f=el("div","fl"),pw=el("div","pv"),r=el("div","fi");f.appendChild(pw);r.appendChild(el("div","ic","pasta"));
  var m=el("div","fm"),sub=el("span","","A carregar...");m.appendChild(el("b","","Pasta do trabalho"));m.appendChild(sub);r.appendChild(m);
  var bt=el("div","fb2");r.appendChild(bt);f.appendChild(r);
  ctxDe(w).then(function(c){
    sub.textContent=c.paths.length+" ficheiro"+(c.paths.length===1?"":"s")+" · "+mb(c.size||w.fsize||0)+(c.entry?" · página inicial: "+c.entry:" · sem ficheiro HTML");
    if(c.entry){var o=el("button","btn","Abrir site");o.onclick=function(){abrirSite(w,c.entry)};bt.appendChild(o);
      var fr=document.createElement("iframe"),urls=[];fr.title=w.titulo;fr.setAttribute("sandbox","allow-scripts allow-same-origin allow-forms allow-popups allow-modals");fr.allowFullscreen=true;
      fr.style.cssText="display:block;width:100%;height:480px;border:1px solid var(--bd);border-radius:12px;background:#fff";pw.appendChild(fr);
      INL.push({fr:fr,w:w,c:c,urls:urls});
      montar(c,c.entry,urls).then(function(h){fr.srcdoc=h}).catch(function(e){fr.srcdoc=erroFrame("Não foi possível mostrar a página."+why(e))});
      var fb=el("button","btn o","Ecrã inteiro");fb.onclick=function(){if(fr.requestFullscreen)fr.requestFullscreen()};bt.appendChild(fb)}
    if(window.JSZip){var z=el("button","btn o","Descarregar .zip");z.onclick=function(){zipDe(w,z)};bt.appendChild(z)}
    var ls=el("div","fls");
    c.paths.slice(0,300).forEach(function(p){var row=el("div");row.appendChild(el("span","",p));var o2=el("button","btn o sm","Abrir");
      o2.onclick=function(){if(/^html?$/.test(ext(p)))abrirSite(w,p);else abrirNaAba(c,p)};row.appendChild(o2);ls.appendChild(row)});
    var d=el("details","fdet");d.open=c.paths.length<=12;d.appendChild(el("summary","","Ficheiros da pasta ("+c.paths.length+")"));d.appendChild(ls);f.appendChild(d)
  }).catch(function(e){sub.textContent="Não foi possível ler a pasta."+why(e)});
  return f}
window.addEventListener("message",function(e){var d=e.data;if(!d||!d.wp)return;
  if(e.source===$("sFr").contentWindow){if(d.go)irPara(d.go,true);else if(d.open)abrirNaAba(VIEW.c,d.open);return}
  for(var i=0;i<INL.length;i++)if(INL[i].fr.contentWindow===e.source){if(d.go)abrirSite(INL[i].w,d.go);else if(d.open)abrirNaAba(INL[i].c,d.open);return}});
$("dV").addEventListener("close",limpaInl);
$("sBk").onclick=function(){if(VIEW.hist.length>1){VIEW.hist.pop();irPara(VIEW.hist[VIEW.hist.length-1],false)}};
$("sFs").onclick=function(){var f=$("sFr");if(f.requestFullscreen)f.requestFullscreen()};
$("sX").onclick=function(){$("dS").close()};
$("dS").addEventListener("close",function(){$("sFr").srcdoc="";limpaView()});
function infoPasta(){var f=$("wd2").files;if(f&&f.length){$("wfl").value="";var t=0;Array.from(f).forEach(function(x){t+=x.size});$("wdi").textContent="Pasta escolhida: "+f.length+" ficheiros ("+mb(t)+")"}else $("wdi").textContent=""}
$("wd2").onchange=infoPasta;
$("wfl").addEventListener("change",function(){if($("wfl").files.length){$("wd2").value="";$("wdi").textContent=/\.zip$/i.test($("wfl").files[0].name)?"Zip escolhido: o conteúdo vai ser aberto como pasta.":""}});

var SBC=null,LOADERS=[];
function furl(w){return SBC?SBC.storage.from("ficheiros").getPublicUrl(w.fid).data.publicUrl:"/_blob/"+w.fid}
function chk(r){if(r&&r.error)throw r.error;return r}
function recarregar(){LOADERS.forEach(function(f){f()})}
function sbStart(){
  var c=window.PORTFOLIO_CONFIG;
  if(!c||!c.supabaseUrl||!c.supabaseKey||/COLA/i.test(c.supabaseUrl+c.supabaseKey))return false;
  if(!window.supabase){say("Não foi possível carregar o Supabase (verifica a ligação à internet). A mostrar só os dados deste navegador.");return false}
  var url=String(c.supabaseUrl).trim();try{url=new URL(url).origin}catch(e){}
  var cl=window.supabase.createClient(url,String(c.supabaseKey).trim());SBC=cl;
  function paraLinha(col,id,d){var r=Object.assign({},d);delete r.fdata;delete r.fpasta;r.id=id;
    if(col==="trabalhos"){r.descricao=r.desc||"";delete r.desc}return r}
  function dePLinha(col,row){var x=Object.assign({},row);
    if(col==="trabalhos"){x.desc=x.descricao||"";delete x.descricao}return x}
  db={collection:function(col){return{
    doc:function(id){return{
      set:function(d){return cl.from(col).upsert(paraLinha(col,id,d)).then(chk).then(recarregar)},
      "delete":function(){return cl.from(col).delete().eq("id",id).then(chk).then(recarregar)}}},
    onSnapshot:function(ok,err){
      function load(){cl.from(col).select("*").then(function(r){
        if(r.error){if(err)err(r.error);return}
        ok({docs:r.data.map(function(row){var x=dePLinha(col,row);return{id:row.id,data:function(){return x}}})})})}
      LOADERS.push(load);load();
      cl.channel("rt-"+col).on("postgres_changes",{event:"*",schema:"public",table:col},load).subscribe()}}}};
  AS={putAt:async function(key,blob,type){var r=await cl.storage.from("ficheiros").upload(key,blob,{contentType:type,upsert:true});if(r.error)throw r.error;return r.data},
    upload:async function(file,o){
    var e=(file.name.split(".").pop()||"bin").toLowerCase(),path=uid()+"."+e;
    var r=await cl.storage.from("ficheiros").upload(path,file,{contentType:o.type,upsert:false});
    if(r.error){if(/size|large|exceed/i.test(r.error.message||"")){var x=new Error("too_large");x.code="too_large";throw x}throw r.error}
    return{id:path,sizeBytes:file.size}}};
  DL={save:function(o){var u=URL.createObjectURL(o.data),a=document.createElement("a");a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);return Promise.resolve()}};
  done=true;clearTimeout(t);say("");snap("alunos","a");snap("trabalhos","w");snap("banners","b");return true}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function save(c,id,d){
  if(db){return db.collection(c).doc(id).set(d)}
  d.id=id;(c==="alunos"?S.a:c==="banners"?S.b:S.w).push(d);render();persist();return Promise.resolve()}
function delB(id){
  if(db){db.collection("banners").doc(id).delete().catch(function(){say("Não foi possível remover o banner.")})}
  else{S.b=S.b.filter(function(x){return x.id!==id});render();persist()}}

$("sP").onclick=async function(){
  var n=$("pn").value.trim();if(!n){$("pn").focus();return}
  var f=await shrink($("pf").files[0],360),id=uid();
  try{await save("alunos",id,{nome:n,ano:Number($("py").value)||0,bio:$("pb").value.trim(),contacto:$("pc").value.trim(),foto:f,ts:Date.now()});
    $("dP").close();["pn","py","pb","pc","pf"].forEach(function(k){$(k).value=""})}catch(e){say("Não foi possível guardar o perfil."+why(e))}};
$("sW").onclick=async function(){
  var t=$("wt").value.trim();if(!t||!$("wa").value){say("Indica o título e o autor (cria primeiro o teu perfil).");return}
  var f=await shrink($("wf").files[0],800),id=uid(),ex={},fl=$("wfl").files[0],pf=$("wd2").files;
  if(pf&&pf.length){var ar=await lerPasta(pf);if(!ar)return;ex=await enviarPasta(ar,id);if(!ex)return}
  else if(fl&&/\.zip$/i.test(fl.name)){var az=await lerZip(fl);if(!az)return;ex=await enviarPasta(az,id);if(!ex)return}
  else if(fl){ex=await subir(fl);if(!ex)return}
  try{await save("trabalhos",id,{titulo:t,autor:$("wa").value,cat:$("wc").value,tipo:$("wk").value,grupo:$("wg").value.trim(),membros:Array.from($("wm").selectedOptions).map(function(o){return o.value}),desc:$("wd").value.trim(),img:f,fid:ex.fid||"",fdata:ex.fdata||"",fpasta:ex.fpasta||null,fnome:ex.fnome||"",fsize:ex.fsize||0,ts:Date.now()});
    $("dW").close();say("");["wt","wd","wf","wfl","wd2","wg"].forEach(function(k){$(k).value=""});$("wdi").textContent="";$("wk").value="i";$("gx").hidden=true}catch(e){say("Não foi possível guardar o trabalho."+why(e))}};
$("sB").onclick=async function(){
  if(!$("bf").files[0]){say("Escolhe uma foto para o banner.");return}
  var f=await shrink($("bf").files[0],1400),id=uid();
  if(!f){say("Não foi possível ler a imagem.");return}
  try{await save("banners",id,{img:f,titulo:$("bt").value.trim(),sub:$("bs").value.trim(),ts:Date.now()});
    $("dB").close();say("");["bf","bt","bs"].forEach(function(k){$(k).value=""})}catch(e){say("Não foi possível guardar o banner."+why(e))}};

$("bB").onclick=function(){$("dB").showModal()};
$("bP").onclick=function(){$("dP").showModal()};
$("bW").onclick=function(){var s=$("wa");s.textContent="";
  S.a.slice().sort(function(a,b){return a.nome.localeCompare(b.nome)}).forEach(function(a){var o=document.createElement("option");o.value=a.id;o.textContent=a.nome+(a.ano?" ("+a.ano+")":"");s.appendChild(o)});
  var m=$("wm");m.textContent="";Array.from(s.options).forEach(function(x){var p=document.createElement("option");p.value=x.value;p.textContent=x.textContent;m.appendChild(p)});
  if(!S.a.length)say("Cria primeiro um perfil de estudante.");$("dW").showModal()};
$("wk").onchange=function(){$("gx").hidden=this.value!=="g"};
document.querySelectorAll("[data-x]").forEach(function(b){b.onclick=function(){b.closest("dialog").close()}});
[["tA","a"],["tW","w"],["tG","g"]].forEach(function(p){$(p[0]).onclick=function(){S.tab=p[1];["tA","tW","tG"].forEach(function(k){$(k).className=k===p[0]?"on":""});render()}});
var si=0,sig=null,tm;
function go(n){var k=$("sli").children.length;if(!k)return;si=(n+k)%k;$("sli").style.transform="translateX(-"+si*100+"%)";Array.from($("dots").children).forEach(function(p,i){p.className=i===si?"on":""});clearInterval(tm);if(k>1)tm=setInterval(function(){go(si+1)},5000)}
function slider(){
  var bs=S.b.filter(function(b){return b.img}).sort(function(a,b){return (b.ts||0)-(a.ts||0)}).map(function(b){return {id:"b"+b.id,bid:b.id,img:b.img,tag:"",title:b.titulo||"",sub:b.sub||""}});
  var ws=S.w.filter(function(w){return w.img}).sort(function(a,b){return (b.ts||0)-(a.ts||0)}).slice(0,8).map(function(w){var a=aluno(w.autor)||{nome:""};return {id:"w"+w.id,w:w,img:w.img,tag:w.tipo==="g"?"Em grupo · "+w.cat:w.cat,title:w.titulo,sub:w.tipo==="g"?(w.grupo||"Grupo"):a.nome}});
  var items=bs.concat(ws);
  var s=items.map(function(x){return x.id}).join(",");if(s===sig)return;sig=s;
  var t=$("sli"),d=$("dots");t.textContent="";d.textContent="";
  if(!items.length){var f=el("div","sd fb"),c=el("div","sc");c.appendChild(el("span","tag","Web Portfólio"));c.appendChild(el("h2","","As ideias da nossa turma, num só lugar."));c.appendChild(el("small","","Usa o botão + Banner para adicionar uma foto de destaque aqui."));f.appendChild(c);t.appendChild(f);go(0);return}
  items.forEach(function(it,i){var x=el("div","sd"),im=new Image();im.alt=it.title;im.src=it.img;x.appendChild(im);
    var c=el("div","sc");if(it.tag)c.appendChild(el("span","tag",it.tag));if(it.title)c.appendChild(el("h2","",it.title));if(it.sub)c.appendChild(el("small","",it.sub));
    x.appendChild(c);
    if(it.bid){var r=el("button","rm","Remover banner");r.onclick=function(e){e.stopPropagation();delB(it.bid)};x.appendChild(r)}
    else x.onclick=function(){openW(it.w)};
    t.appendChild(x);
    var p=document.createElement("i");p.onclick=function(){go(i)};d.appendChild(p)});
  go(0)}
$("sPv").onclick=function(){go(si-1)};$("sNx").onclick=function(){go(si+1)};
$("q").oninput=render;$("fy").onchange=render;

function snap(c,k){return db.collection(c).onSnapshot(function(s){S[k]=s.docs.map(function(d){var x=d.data();x.id=d.id;return x});render()},function(){say("Erro ao carregar dados.")})}
render();
var done=false,t=setTimeout(function(){if(!done){local=true;say("Modo local: os dados ficam só neste navegador e NÃO são partilhados. Preenche o config.js com as chaves do Supabase.");restore()}},10000);
if(sbStart()){}else if(window.claude&&claude.use){claude.use("assets").then(function(a){AS=a}).catch(function(){});claude.use("downloads").then(function(d){DL=d}).catch(function(){});claude.use("db").then(function(d){done=true;clearTimeout(t);
  if(!d){say("Modo local: os dados ficam só neste navegador e NÃO são partilhados. Preenche o config.js com as chaves do Supabase.");restore();return}
  db=d;say("");snap("alunos","a");snap("trabalhos","w");snap("banners","b")}).catch(function(){done=true;clearTimeout(t);say("Modo local: os dados ficam só neste navegador e NÃO são partilhados. Preenche o config.js com as chaves do Supabase.");restore()})}else{done=true;clearTimeout(t);say("Modo local: os dados ficam só neste navegador e NÃO são partilhados. Preenche o config.js com as chaves do Supabase.");restore()}
})();
