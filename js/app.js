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
  if(SBC&&c==="trabalhos"){var w=S.w.find(function(x){return x.id===id});if(w&&w.fid)SBC.storage.from("ficheiros").remove([w.fid])}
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
  var b=el("div","fb2"),ab=el("a","btn","Abrir");ab.href=src;ab.target="_blank";ab.rel="noopener";b.appendChild(ab);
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
  var fl=ficheiro(w);if(fl)b.appendChild(fl);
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
var TIPOS={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",mp4:"video/mp4",webm:"video/webm",csv:"text/csv",txt:"text/plain",md:"text/markdown",json:"application/json"};
async function subir(file){
  var e=(file.name.split(".").pop()||"").toLowerCase();
  if(!TIPOS[e]){say("Formato não suportado. Usa PDF, imagem, MP4, WebM, CSV, TXT, MD ou JSON (converte Word/PowerPoint para PDF).");return null}
  if(file.size>20971520){say("O ficheiro tem mais de 20 MB.");return null}
  if(!AS){
    if(db){say("O envio de ficheiros não está ativo nesta página. Publica-a com a capacidade de ficheiros (assets) ativada.");return null}
    if(file.size>15728640){say("Em modo local o limite é 15 MB.");return null}
    return new Promise(function(ok){var r=new FileReader();r.onload=function(){say("");ok({fdata:r.result,fnome:file.name,fsize:file.size})};r.onerror=function(){say("Não foi possível ler o ficheiro.");ok(null)};r.readAsDataURL(file)})}
  say("A enviar ficheiro...");
  try{var r=await AS.upload(file,{type:TIPOS[e]});say("");return {fid:r.id,fnome:file.name,fsize:r.sizeBytes}}
  catch(x){say(x&&x.code==="too_large"?"O ficheiro tem mais de 20 MB.":"Não foi possível enviar o ficheiro.");return null}}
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
  if(n){n.src=src;n.style.maxWidth="100%";return n}return null}
function mb(n){return n>=1048576?(n/1048576).toFixed(1)+" MB":Math.max(1,Math.round(n/1024))+" KB"}
async function baixar(w){
  try{var r=await fetch(furl(w));if(!r.ok)throw 0;var b=await r.blob();await DL.save({filename:w.fnome||"trabalho",data:b})}
  catch(x){if(!x||x.code!=="declined")say("Não foi possível descarregar. Tenta o botão Abrir ficheiro.")}}
function idb(){return new Promise(function(ok,no){var r=indexedDB.open("webportfolio",1);r.onupgradeneeded=function(){r.result.createObjectStore("kv")};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}})}
function persist(){if(db)return;idb().then(function(d){var t=d.transaction("kv","readwrite");t.objectStore("kv").put({a:S.a,w:S.w,b:S.b},"state");t.onerror=function(){say("Não foi possível guardar neste navegador (sem espaço?).")}}).catch(function(){say("Não foi possível guardar neste navegador.")})}
function restore(){return idb().then(function(d){return new Promise(function(ok){var q=d.transaction("kv").objectStore("kv").get("state");q.onsuccess=function(){var s=q.result;if(s){S.a=s.a||[];S.w=s.w||[];S.b=s.b||[]}ok()};q.onerror=function(){ok()}})}).catch(function(){}).then(function(){render()})}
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
  function paraLinha(col,id,d){var r=Object.assign({},d);delete r.fdata;r.id=id;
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
  AS={upload:async function(file,o){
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
  var f=await shrink($("wf").files[0],800),id=uid(),ex={},fl=$("wfl").files[0];if(fl){ex=await subir(fl);if(!ex)return}
  try{await save("trabalhos",id,{titulo:t,autor:$("wa").value,cat:$("wc").value,tipo:$("wk").value,grupo:$("wg").value.trim(),membros:Array.from($("wm").selectedOptions).map(function(o){return o.value}),desc:$("wd").value.trim(),img:f,fid:ex.fid||"",fdata:ex.fdata||"",fnome:ex.fnome||"",fsize:ex.fsize||0,ts:Date.now()});
    $("dW").close();say("");["wt","wd","wf","wfl","wg"].forEach(function(k){$(k).value=""});$("wk").value="i";$("gx").hidden=true}catch(e){say("Não foi possível guardar o trabalho."+why(e))}};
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
