{
const $ = s => document.querySelector(s), vista = $('#vista');
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const por = Object.fromEntries(PERFUMES.map(p=>[p.id,p]));
const EST = {P:'Primavera',V:'Verano',O:'Otoño',I:'Invierno'}, MOM = {D:'Día',N:'Noche'};
const enClaude = !!window.claude;
const hoyISO = (d=new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const estacionDe = (d=new Date()) => { const x=(d.getMonth()+1)*100+d.getDate(); return x>=1221||x<320?'I':x<621?'P':x<922?'V':'O' };
const ls = { get(k,v){try{return JSON.parse(localStorage.getItem('perf-'+k))??v}catch{return v}}, set(k,v){try{localStorage.setItem('perf-'+k,JSON.stringify(v))}catch{}} };
let avisoT; const aviso = t => { const a=$('#aviso'); a.textContent=t; a.classList.add('ver'); clearTimeout(avisoT); avisoT=setTimeout(()=>a.classList.remove('ver'),3500) };

/* ---------- Guardado: base de datos en Claude, memoria del teléfono en la app instalada ---------- */
let items = {}, listo = !enClaude, db = null, assets = null, urls = {};
const item = id => items[id] || {};
const idb = () => new Promise((ok,no)=>{ const r=indexedDB.open('perfumes',1); r.onupgradeneeded=()=>r.result.createObjectStore('fotos'); r.onsuccess=()=>ok(r.result); r.onerror=()=>no(r.error) });
const idbOp = async (modo,f) => { const d=await idb(); return new Promise((ok,no)=>{ const t=d.transaction('fotos',modo), r=f(t.objectStore('fotos')); t.oncomplete=()=>ok(r.result); t.onerror=()=>no(t.error) }) };
const cola = {};
async function guardar(id, cambio) {
  if (!listo) { aviso('Tus datos aún se están cargando. Prueba en unos segundos.'); return false }
  const antes = items[id], nuevo = {...antes, ...cambio}; items = {...items,[id]:nuevo};
  if (!enClaude) { ls.set('items',items); return true }
  const tarea = (cola[id]||Promise.resolve()).then(()=>db.doc('items/'+id).set(nuevo));
  cola[id] = tarea.catch(()=>{});
  try { await tarea; return true } catch { if(antes) items[id]=antes; else delete items[id]; aviso('No se ha podido guardar. Inténtalo de nuevo.'); pinta(); return false }
}
async function iniciarDatos() {
  if (!enClaude) {
    items = ls.get('items',{});
    try { const ks=await idbOp('readonly',s=>s.getAllKeys()); for(const k of ks){ const b=await idbOp('readonly',s=>s.get(k)); urls[k]=URL.createObjectURL(b) } if(ks.length) pinta() } catch {}
    return;
  }
  [db,assets] = await Promise.all([claude.use('db'),claude.use('assets')]);
  if (!db) { aviso('Aquí puedes mirar, pero no se guardan los cambios.'); return }
  db.collection('items').onSnapshot(s=>{
    if (s.metadata?.fromCache && !s.docs.length) return;
    const n={}; s.docs.forEach(d=>n[d.id]=d.data()); const cambia=JSON.stringify(n)!==JSON.stringify(items);
    items=n; listo = listo || !s.metadata?.fromCache;
    if (cambia && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) pinta();
  }, ()=>aviso('No se han podido cargar tus datos guardados.'));
}
const oficiales = window.FOTOS || {};
const foto = (id,k) => enClaude ? (item(id)['f'+k] ? '/_blob/'+encodeURIComponent(item(id)['f'+k]) : oficiales[id]?.[k]) : (urls[id+'-'+k] || oficiales[id]?.[k]);

/* ---------- Mejora de la foto: niveles, color y nitidez ---------- */
async function mejorar(file) {
  const im = await createImageBitmap(file,{imageOrientation:'from-image'}), e=Math.min(1,1400/Math.max(im.width,im.height));
  const w=Math.round(im.width*e), h=Math.round(im.height*e), c=document.createElement('canvas'); c.width=w; c.height=h;
  const x=c.getContext('2d'); x.drawImage(im,0,0,w,h); const D=x.getImageData(0,0,w,h), a=D.data, H=new Uint32Array(256), n=w*h;
  const lum=i=>.299*a[i]+.587*a[i+1]+.114*a[i+2];
  for(let i=0;i<a.length;i+=4) H[lum(i)|0]++;
  let lo=0,hi=255,s=0; while(lo<60&&(s+=H[lo])<n*.006)lo++; s=0; while(hi>190&&(s+=H[hi])<n*.006)hi--;
  const k=255/(hi-lo);
  for(let i=0;i<a.length;i+=4){ const l=(lum(i)-lo)*k; for(let j=0;j<3;j++){ const v=(a[i+j]-lo)*k; a[i+j]=l+(v-l)*1.1 } }
  const o=new Uint8ClampedArray(a), f=.45, r=w*4;
  for(let y=1;y<h-1;y++)for(let q=1;q<w-1;q++){ const i=(y*w+q)*4; for(let j=0;j<3;j++){ const m=i+j; a[m]=o[m]*(1+4*f)-f*(o[m-4]+o[m+4]+o[m-r]+o[m+r]) } }
  x.putImageData(D,0,0); return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/jpeg',.9));
}
let destino=null;
$('#foto').addEventListener('change', async e=>{
  const f=e.target.files[0]; e.target.value=''; if(!f||!destino) return; const {id,k}=destino;
  aviso('Mejorando contraste y nitidez…');
  try {
    const b=await mejorar(f);
    if(enClaude){ if(!assets) throw 0; const r=await assets.upload(b); if(!await guardar(id,{['f'+k]:r.id})) return }
    else { await idbOp('readwrite',s=>s.put(b,id+'-'+k)); urls[id+'-'+k]=URL.createObjectURL(b) }
    modoVista=k; pinta(); aviso('Foto guardada');
  } catch { aviso('No se ha podido guardar esa foto. Prueba con otra en JPG o PNG.') }
});

/* ---------- Ilustraciones ---------- */
let nsvg=0;
const mezclaHex=(h,t,q)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-q)+t*q).toString(16).padStart(2,'0')).join('');
const FORMA={
 cuad:['M-62 0q-8 0-8-8V-138q0-10 10-10H60q10 0 10 10V-8q0 8-8 8z',148,52,42,70], alto:['M-46 0q-8 0-8-8V-178q0-8 8-8H46q8 0 8 8V-8q0 8-8 8z',186,46,46,54],
 redondo:['M-40 0Q-82-24-82-76T0-158 82-76 40 0z',156,40,40,82], hombro:['M-52 0q-12 0-12-14V-104q0-34 34-44H30q34 10 34 44V-14q0 14-12 14z',148,44,50,64],
 facet:['M-48 0L-72-26V-116L-40-150H40L72-116V-26L48 0z',150,56,38,72], lingote:['M-78 0q-6 0-6-6V-112q0-8 8-8H76q8 0 8 8V-6q0 6-6 6z',120,60,34,84]};
function renglones(t,max){ const o=[]; for(const w of t.replace(/[()]/g,'').split(' ')){ if(o.length&&(o.at(-1)+' '+w).length<=max) o[o.length-1]+=' '+w; else o.push(w) } return o.slice(0,3) }
function rotulo(p,x,y,max,ancho,col){ const r=renglones(p.n,max), L=Math.max(...r.map(s=>s.length)), fs=Math.min(17,ancho/(L*.56));
  return `<g fill="${col}" text-anchor="middle" font-family="Georgia,Didot,serif"><g font-size="${fs.toFixed(1)}" font-weight="600">${r.map((s,i)=>`<text x="${x}" y="${(y+(i-(r.length-1)/2)*fs*1.1).toFixed(1)}">${esc(s)}</text>`).join('')}</g><text x="${x}" y="${y+fs*r.length*.6+13}" font-size="${Math.min(9,ancho/(p.m.length*.55)).toFixed(1)}" font-family="Figtree,sans-serif">${esc(p.m)}</text></g>` }
function dibujo(p,modo='f',fondo=true){
  const u='g'+(++nsvg), [d,al,cw,ch,mw]=FORMA[p.forma], c=p.color, cl=mezclaHex(c,255,.42), os=mezclaHex(c,0,.42), claro=mezclaHex(c,255,.72);
  const ambos=modo==='a', caja=modo!=='f', fr=modo!=='c', bx=ambos?112:150, by=ambos?292:308, bw=ambos?62:74, bh=ambos?204:228, fx=ambos?198:150, fy=316, es=ambos?.92:1.12;
  const oscCaja=parseInt(c.slice(1,3),16)+parseInt(c.slice(3,5),16)+parseInt(c.slice(5,7),16)<430;
  return `<svg viewBox="${!fondo&&modo==='f'?'50 36 200 300':'0 0 300 360'}" role="img" aria-label="Ilustración de ${esc(p.n)}${caja?fr?' con su caja':', caja':''}"><defs>
<linearGradient id="${u}b" x1="0" x2="1" y2="1"><stop stop-color="${claro}"/><stop offset="1" stop-color="${cl}"/></linearGradient>
<linearGradient id="${u}j" x2="1" y2="1"><stop stop-color="${cl}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${os}"/></linearGradient>
<linearGradient id="${u}t"><stop stop-color="${mezclaHex(p.tapon,0,.3)}"/><stop offset=".28" stop-color="${mezclaHex(p.tapon,255,.55)}"/><stop offset=".5" stop-color="${p.tapon}"/><stop offset="1" stop-color="${mezclaHex(p.tapon,0,.45)}"/></linearGradient>
<clipPath id="${u}c"><path d="${d}"/></clipPath></defs>
${fondo?`<rect width="300" height="360" fill="url(#${u}b)"/><path d="M0 288H300V360H0z" fill="${mezclaHex(c,255,.32)}"/>`:''}
${caja?`<path d="M${bx-bw} ${by}h${bw*2+20}l70 16H${bx-bw+30}z" fill="${os}" opacity=".4"/><path d="M${bx+bw} ${by}v-${bh}l24-12V${by-14}z" fill="${mezclaHex(c,0,.55)}"/><path d="M${bx-bw} ${by-bh}l24-12h${bw*2}l-24 12z" fill="${cl}"/><rect x="${bx-bw}" y="${by-bh}" width="${bw*2}" height="${bh}" fill="${c}"/><rect x="${bx-bw+7}" y="${by-bh+7}" width="${bw*2-14}" height="${bh-14}" fill="none" stroke="${oscCaja?claro:os}" opacity=".6"/>${rotulo(p,ambos?bx-14:bx,by-bh*(ambos?.74:.52),11,ambos?84:bw*2-30,oscCaja?'#fff':'#1d0a10')}`:''}
${fr?`<ellipse cx="${fx+26}" cy="${fy+2}" rx="${mw*es+16}" ry="9" fill="${mezclaHex(c,0,.6)}" opacity=".38"/><g transform="translate(${fx} ${fy}) scale(${es})">
<rect x="${-cw/2}" y="${-al-ch-8}" width="${cw}" height="${ch}" rx="4" fill="url(#${u}t)"/><rect x="-13" y="${-al-10}" width="26" height="14" fill="${mezclaHex(p.tapon,0,.25)}"/>
<path d="${d}" fill="${mezclaHex(c,255,.62)}"/><g clip-path="url(#${u}c)"><path d="M-90 ${-al*.86}Q0 ${-al*.83} 90 ${-al*.86}V-9H-90z" fill="url(#${u}j)"/><path d="M${mw*.52}-200h60V0h-60z" fill="#000" opacity=".16"/><path d="M${-mw+7}-200h11V0h-11z" fill="#fff" opacity=".5"/><path d="M${-mw+23}-200h4V0h-4z" fill="#fff" opacity=".28"/><path d="M-90-9H90V0H-90z" fill="#fff" opacity=".45"/></g><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/>
<rect x="${-mw*.7}" y="${-al*.62}" width="${mw*1.4}" height="66" rx="2" fill="#fffaf7"/>${rotulo(p,0,-al*.62+27,11,mw*1.3,'#260a12')}</g>`:''}</svg>`;
}
const VN={f:'Frasco',c:'Caja',a:'Abrir caja'};
const oficial=(id,k)=>!!oficiales[id]?.[k]&&foto(id,k)===oficiales[id][k];
const imagen=(p,k='f')=>{ const u=foto(p.id,k); return u?`<img${oficial(p.id,k)?'':' class="propia"'} src="${esc(u)}" alt="${VN[k]} de ${esc(p.n)}" loading="lazy" draggable="false">`:dibujo(p,k,false) };

/* ---------- 3D, color y movimiento ---------- */
const quieto=matchMedia('(prefers-reduced-motion:reduce)');
function vivo(hex,L){ let [r,g,b]=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255), M=Math.max(r,g,b), m=Math.min(r,g,b), d=M-m, l=(M+m)/2, s=d?d/(1-Math.abs(2*l-1)):0, h=!d?220:M===r?60*(((g-b)/d+6)%6):M===g?60*((b-r)/d+2):60*((r-g)/d+4);
  return `hsl(${h.toFixed(0)} ${(s<.09?9:Math.max(30,Math.min(56,s*68))).toFixed(0)}% ${L}%)` }
const tinte=(a,b=a)=>{ document.body.style.setProperty('--ac',vivo(a.color,63)); document.body.style.setProperty('--t1',vivo(a.color,40)); document.body.style.setProperty('--t2',vivo(b.color,24)) };
const capas=p=>{ const u=foto(p.id,'f'), of=oficial(p.id,'f'); if(u&&!of) return `<span class="capa">${imagen(p)}</span>`;
  const z=[-12,-8,-4,0,4]; return z.map((x,i)=>`<span class="capa${i<4?' det':''}" style="transform:translateZ(${x}px)"${i<4?' aria-hidden="true"':''}>${imagen(p)}</span>`).join('') };
const cara=(p,cl)=>`<div class="car ${cl}">${cl==='fr'&&foto(p.id,'c')?imagen(p,'c'):''}<b>${esc(p.n)}</b><small>${esc(p.m)}</small></div>`;
const escena=(p,k='f')=>`<div class="esc" data-id="${p.id}" data-libre="${k==='f'?'':1}"><span class="halo"></span><span class="suelo"></span><div class="vaiven"><div class="giro">${k==='f'?capas(p)+(foto(p.id,'f')&&!oficial(p.id,'f')?'':`<span class="espejo" aria-hidden="true">${imagen(p)}</span>`):`<div class="caja" style="--c:${p.color}${oficiales[p.id]?.r&&oficial(p.id,'c')?`;--w:calc(var(--h)*${(.55*Math.max(.62,oficiales[p.id].r)).toFixed(3)})`:''}">${cara(p,'at')}<div class="lad i"></div><div class="lad d"></div><div class="base"></div><div class="dentro">${imagen(p)}</div>${cara(p,'fr')}<div class="tapa"></div></div>`}</div></div></div>`;
// Girar con el dedo
let arr=null;
document.addEventListener('pointerdown',e=>{ const s=e.target.closest('.esc'); if(s){ arr={s,x:e.clientX,y:e.clientY,ry:parseFloat(s.style.getPropertyValue('--ry'))||0}; s.classList.add('mano'); if(s.classList.contains('gl')) F3D.coge() } const t=e.target.closest('.tilt'); if(t) inclina(t,e) });
document.addEventListener('pointermove',e=>{
  if(arr&&arr.s.classList.contains('gl')){ F3D.gira(e.clientX-(arr.px??arr.x),e.clientY-(arr.py??arr.y)); arr.px=e.clientX; arr.py=e.clientY; arr.m=Math.abs(e.clientX-arr.x)>7||arr.m; return }
  if(arr){ const libre=arr.s.dataset.libre, d=arr.ry+(e.clientX-arr.x)*.55; arr.s.style.setProperty('--ry',(libre?d:Math.max(-46,Math.min(46,d)))+'deg'); arr.s.style.setProperty('--rx',Math.max(-20,Math.min(20,(arr.y-e.clientY)*.2))+'deg'); arr.m=Math.abs(e.clientX-arr.x)>7||arr.m; return }
  if(e.pointerType==='mouse'){ const t=e.target.closest?.('.tilt'); if(tv&&tv!==t) suelta(); if(t) inclina(t,e) } });
let tv=null; const suelta=()=>{ if(tv){ tv.classList.remove('toca'); tv.style.setProperty('--tx','0deg'); tv.style.setProperty('--ty','0deg'); tv=null } };
function inclina(t,e){ if(quieto.matches) return; if(tv!==t){suelta();tv=t} const b=t.getBoundingClientRect(), x=(e.clientX-b.left)/b.width, y=(e.clientY-b.top)/b.height; t.classList.add('toca'); t.style.setProperty('--tx',(x-.5)*24+'deg'); t.style.setProperty('--ty',(.5-y)*20+'deg'); t.style.setProperty('--mx',x*100+'%'); t.style.setProperty('--my',y*100+'%') }
let arrastrado=false;
for(const ev of ['pointerup','pointercancel']) document.addEventListener(ev,()=>{ if(arr){ const s=arr.s; if(s.classList.contains('gl')) F3D.suelta(); arrastrado=!!arr.m; setTimeout(()=>arrastrado=false,60); s.classList.remove('mano'); s.style.setProperty('--rx','0deg'); if(!s.dataset.libre) s.style.setProperty('--ry','0deg'); arr=null } suelta() });
document.addEventListener('click',e=>{ if(arrastrado){e.preventDefault();e.stopPropagation()} },true);
// Latido
function late(n,fuerte){ if(!n||quieto.matches) return; n.querySelector('svg')?.animate([{transform:'scale(1)'},{transform:'scale(.6)'},{transform:'scale(1.6) rotate(-10deg)'},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});  }
/* ---------- Entradas de cine ---------- */

let enCurso=[]; const anim=(n,k,o)=>{ if(!n) return; const x=n.animate(k,{fill:'backwards',...o}); enCurso.push(x); return x };
const acaba=()=>{ enCurso.forEach(x=>{try{x.finish()}catch{}}); enCurso=[];   };
function letras(h,espera){ if(!h) return; const txt=h.textContent; h.setAttribute('aria-label',txt); let i=0; h.innerHTML=txt.split(' ').map(w=>`<span class="pal" aria-hidden="true">${[...w].map(c=>`<span>${esc(c)}</span>`).join('')}</span>`).join(' ');
  const L=[...h.querySelectorAll('.pal>span')]; let u; for(const n of L) u=anim(n,[{transform:'translateY(115%) rotate(9deg)'},{transform:'none'}],{duration:720,delay:espera+i++*Math.min(34,420/L.length),easing:'cubic-bezier(.16,1,.3,1)'});
  u?.finished.then(()=>{ if(h.isConnected){ h.textContent=txt; h.removeAttribute('aria-label') } }).catch(()=>{}) }

// Frasco en 3D: imagen de la foto recortada o de la ilustración
const url3d=p=>{ const u=foto(p.id,'f'); if(u) return oficial(p.id,'f')?new URL(u,document.baseURI).href:null; return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(dibujo(p,'f',false).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" ').replace(/<ellipse[^>]*\/>/,'')) };
// los dos colores que mandan en el frasco de verdad
const tintas=p=>window.TINTAS?.[p.id]||[vivo(p.color,50),vivo(p.tapon,52)];
const url3=new Map(), url3de=p=>{ const u=foto(p.id,'f')||'svg', k=p.id+u; if(!url3.has(k)) url3.set(k,url3d(p)); return url3.get(k) };
function pon3d(plano,fin){ if(quieto.matches||document.querySelector('#cine')) return false; const s=vista.querySelector('.esc:not([data-libre="1"])'), p=s&&por[s.dataset.id], u=p&&url3de(p); return !!u&&F3D.pon(s,p.id,u,vivo(p.color,56),plano,{fin,tintas:tintas(p)}) }
// Secuencia a pantalla completa que termina con el frasco en su hueco de la página
const vistos=new Set();
function cine(p,plano,ti){ const s=vista.querySelector('.esc:not([data-libre="1"])'), u=url3de(p); if(!u||!F3D.puede()) return null; const h=parseFloat(getComputedStyle(document.documentElement).fontSize)&&s?.offsetHeight||360, b=s?.getBoundingClientRect(), her=s?.closest('.heroe'), g=b?{x:b.left-(b.left>0?Math.min(b.left,parseFloat(getComputedStyle(s.parentElement).paddingLeft)||16):16)}:null;
  const m=document.createElement('canvas'); let hueco; if(s){ m.className='f3d'; s.prepend(m); const r=m.getBoundingClientRect(); hueco={x:r.left,y:r.top,w:r.width,h:r.height}; m.remove(); s.classList.add('gl') } else hueco={x:0,y:innerHeight*.1,w:innerWidth,h:innerHeight*.6};
  const d=document.createElement('div'); d.id='cine'; if(ti) d.innerHTML=`<div class="ti">${ti}</div>`; document.body.append(d);
  let ya=false; const cierra=()=>{ if(ya) return; ya=true; d.remove(); if(s?.isConnected) pon3d() };
  if(!F3D.pon(d,p.id,u,vivo(p.color,56),plano,{fin:cierra,hueco,tintas:tintas(p)})){ d.remove(); return null } setTimeout(()=>{ if(d.isConnected){ F3D.salta(); setTimeout(cierra,300) } },9500);
  return d }
function cineFicha(p){ if(quieto.matches) return; acaba(); const corta=vistos.has(p.id), hay=cine(p,corta?'corta':'ficha'); vistos.add(p.id); const D=!hay?150:corta?1900:3850;
  letras($('.fic h1'),D);
  [$('.vistas'),...($('.fic h1')?.parentElement.children||[])].filter(n=>n&&n.tagName!=='H1').forEach((n,i)=>anim(n,[{opacity:0,transform:'translateY(38px)'},{opacity:1,transform:'none'}],{duration:700,delay:D+150+i*80,easing:'cubic-bezier(.16,1,.3,1)'}));
  asoma() }
// El frasco gira, la cámara se le echa encima y se apaga la luz
function saleFrasco(){ if(quieto.matches||!vista.querySelector('.esc.gl')||!F3D.sale()) return null; const f=vista.querySelector('.fic')||vista.querySelector('.reco'); const n=[...f.querySelectorAll('.vistas,.cuerpo>div:last-child,.reco>div:last-child')]; if(f.matches('.fic')) n.push(...vista.querySelectorAll('.sec')); else n.push(f.lastElementChild);
  n.forEach(x=>x.animate([{opacity:1},{opacity:0,transform:'translateY(26px)'}],{duration:360,fill:'forwards',easing:'ease-in'})); return new Promise(r=>setTimeout(r,450)) }
// Título de neón: llega enorme, parpadea y se enciende en su sitio
function neon(h){ if(!h||quieto.matches) return; h.animate([{transform:'scale(2.6) translateY(30px)',opacity:0,easing:'cubic-bezier(.16,1,.3,1)'},{transform:'scale(1)',opacity:1,offset:.5},{opacity:.15,offset:.56},{opacity:1,offset:.62},{opacity:.3,offset:.7},{opacity:1,offset:.75},{transform:'none',opacity:1}],{duration:1050,delay:120,fill:'backwards'}) }
// Paneles que entran girando al llegar a ellos
function asoma(){ if(quieto.matches) return; const io=new IntersectionObserver(es=>{ let i=0; for(const e of es) if(e.isIntersecting){ io.unobserve(e.target); e.target.style.opacity=''; neon(e.target.querySelector('h2,h3')); e.target.animate([{opacity:0,transform:'perspective(900px) translateY(70px) rotateX(-22deg) scale(.94)'},{opacity:1,transform:'none'}],{duration:760,delay:i++*70,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'}) } },{rootMargin:'0px 0px -6% 0px'});
  vista.querySelectorAll('.sec .vidrio,.sec .lin').forEach(n=>{ if(n.getBoundingClientRect().top>innerHeight*.94){ n.style.opacity=0; io.observe(n) } }) }
function cineLayering(){ const D=[...vista.querySelectorAll('.duo .tilt')], a=por[mz.a], b=por[mz.b]; if(quieto.matches||D.length<2||a===b) return; const r=D[0].getBoundingClientRect(), y=r.top+r.height*.5, cx=(r.right+D[1].getBoundingClientRect().left)/2; if(r.bottom<60||y>innerHeight) return;
  D.forEach((n,i)=>anim(n.parentElement,[{translate:(i?1:-1)*innerWidth*.8+'px 0',rotate:(i?1:-1)*14+'deg',easing:'cubic-bezier(.5,0,.9,.6)'},{translate:(i?-1:1)*7+'px 0',rotate:'0deg',offset:.36,easing:'ease-out'},{translate:(i?1:-1)*16+'px 0',offset:.6},{translate:'0 0'}],{duration:1050}));
   let c=$('#tintas'); if(!c){ c=document.createElement('div'); c.id='tintas'; document.body.append(c) } F3D.dosTintas(c,tintas(a)[0],tintas(b)[0],cx/innerWidth*2-1,1-y/innerHeight*2,r.width*1.1/innerHeight*2,r.height/innerHeight) }
function cineRejilla(){ if(quieto.matches) return; [...vista.querySelectorAll('.pf')].slice(0,14).forEach((n,i)=>{ if(n.getBoundingClientRect().top<innerHeight) anim(n,[{opacity:0,transform:`perspective(800px) translateY(130px) rotateX(-42deg) rotateY(${i%2?-24:24}deg) scale(.8)`},{opacity:1,transform:'none'}],{duration:820,delay:90+i*70,easing:'cubic-bezier(.16,1.1,.3,1)'}) }) }
function intro(p){ if(quieto.matches||document.hidden) return pon3d(); const d=cine(p,'intro','Mi colección'); if(!d) return pon3d(); vistos.add(p.id); const t=d.querySelector('.ti'); letras(t,1950); anim(t,[{opacity:0},{opacity:0,offset:.54},{opacity:1,offset:.541},{opacity:1,offset:.93},{opacity:0}],{duration:3500,fill:'both'}) }
document.addEventListener('pointerdown',e=>{ if($('#cine')){ e.preventDefault(); F3D.salta(); acaba() } },true);
document.addEventListener('click',e=>{ if($('#cine')){ e.preventDefault(); e.stopPropagation() } },true);
function cuenta2(n){ if(!n||quieto.matches) return; const f=+n.dataset.n, t0=performance.now(); const paso=t=>{ const k=Math.min(1,(t-t0)/800); n.textContent=Math.round(f*(1-(1-k)**3)); if(k<1) requestAnimationFrame(paso) }; requestAnimationFrame(paso) }

/* ---------- Pulverizaciones, zonas y afinidad ---------- */
const PLANES={diario:'Diario',oficina:'Trabajo',cita:'Cita',fiesta:'Fiesta',deporte:'Deporte',casa:'En casa'};
function sprays(p,est,plan){ let n={1:7,2:6,3:5,4:4,5:3}[p.int]; n+=({V:-1,I:1}[est]||0)+({oficina:-1,casa:-2,deporte:-2,fiesta:1}[plan]||0); return Math.max(1,Math.min(8,n)) }
function zonas(est,plan,n){
  const z = plan==='deporte'?['Pecho, bajo la camiseta','Nuca']: est==='V'?['Nuca','Pecho','Antebrazos','Camiseta, a 20 cm']: est==='I'?['Pecho, bajo la ropa','Lados del cuello','Nuca','Bufanda o forro del abrigo']:['Lados del cuello','Pecho','Nuca','Muñecas, sin frotar'];
  if(plan==='cita') z.splice(1,0,'Detrás de las orejas');
  const o=z.slice(0,Math.max(1,Math.min(n,z.length))).map(t=>[t,1]); for(let i=0,s=n-o.length;s>0;s--,i++) o[i%o.length][1]++; return o;
}
const zonasTxt=z=>z.map(([t,n])=>`${t.toLowerCase()}${n>1?' ×'+n:''}`).join(' · ');
const BUENAS=`Avainillado-Frutal Avainillado-Cítrico Avainillado-Especiado Avainillado-Amaderado Avainillado-Oud Avainillado-Cuero y tabaco Avainillado-Floral Cítrico-Amaderado Cítrico-Ambarado Cítrico-Acuático Cítrico-Aromático Oud-Floral Oud-Ambarado Oud-Frutal Gourmand-Frutal Gourmand-Especiado Gourmand-Cuero y tabaco Gourmand-Cítrico Frutal-Ambarado Frutal-Amaderado Aromático-Amaderado Aromático-Avainillado Floral-Amaderado Especiado-Amaderado Acuático-Amaderado`.replace('Cuero y tabaco','Cuero y tabaco');
const buenas=new Set(BUENAS.replace(/Cuero y tabaco/g,'Cuero_y_tabaco').split(' ').map(s=>s.replace(/_/g,' ').split('-').sort().join('-')));
const malas=new Set(['Acuático-Gourmand','Acuático-Oud','Acuático-Cuero y tabaco','Acuático-Avainillado'].map(s=>s.split('-').sort().join('-')));
const notas=p=>[...new Set([...p.sal,...p.cor,...p.fon])];
const comunes=(a,b)=>notas(a).filter(x=>notas(b).includes(x));
const curada=(a,b)=>MEZCLAS.find(m=>m.a===a&&m.b===b||m.a===b&&m.b===a);
function afinidad(a,b){
  let s=44; s+=Math.min(3,comunes(a,b).length)*7;
  a.fam.forEach((f,i)=>b.fam.forEach((g,j)=>{const k=[f,g].sort().join('-'),w=(3-i)*(3-j)/9; s+=f===g?7*w:buenas.has(k)?13*w:malas.has(k)?-24*w:0}));
  const e=[...a.est].filter(x=>b.est.includes(x)).length; s+=e?8:-9; if(a.int+b.int>=10)s-=9; if(Math.abs(a.int-b.int)===1)s+=4; if(curada(a.id,b.id))s=Math.max(s+12,84);
  return Math.max(12,Math.min(97,Math.round(s)));
}
const orden=(a,b)=>{const c=curada(a.id,b.id); return c?[por[c.a],por[c.b]]:a.int>=b.int?[a,b]:[b,a]};
function porQue(a,b){ const c=curada(a.id,b.id); if(c) return c.t; const k=comunes(a,b);
  if(k.length) return `Comparten ${k.slice(0,3).join(', ')}, así que la mezcla queda unida.`;
  const f=a.fam.find(x=>b.fam.includes(x)); if(f) return `Los dos son de la familia ${f.toLowerCase()}: se refuerzan.`;
  return afinidad(a,b)>=55?`${a.n} pone el fondo ${a.fam[0].toLowerCase()} y ${b.n} aporta el lado ${b.fam[0].toLowerCase()}.`:'Van por caminos distintos. Pruébalos antes en papel o en el brazo.' }
const dosis=(a,b,est,plan)=>{ const n=Math.max(2,Math.min(5,Math.round((sprays(a,est,plan)+sprays(b,est,plan))/2))); return [Math.ceil(n/2),Math.max(1,Math.floor(n/2))] };
function parejas(p,n=4){ return PERFUMES.filter(q=>q!==p&&!q.pend&&q.rec.split(' (')[0]!==p.n&&!(p.rec&&p.rec===q.rec)).map(q=>({q,s:afinidad(p,q)})).sort((x,y)=>y.s-x.s).slice(0,n) }

/* ---------- Tiempo ---------- */
const NORMAL=[[5,14],[5,14],[7,16],[9,18],[13,21],[17,25],[20,28],[20,29],[17,26],[14,22],[9,17],[6,14]]; // medias mensuales aproximadas de Barcelona
const m0=NORMAL[new Date().getMonth()];
let T={tipo:'media',lugar:'Barcelona',dia:m0[1],noche:m0[0]+2,lluvia:false};
{ const g=ls.get('tiempo'); if(g&&g.fecha===hoyISO()) T=g }
let plan=ls.get('plan','diario'), momento=new Date().getHours()>=6&&new Date().getHours()<18?'D':'N', giro=0, buscando=false;
const CIELO=c=>c==null?'':c===0?'Despejado':c<3?'Algo de nubes':c===3?'Nublado':c<50?'Niebla':c<68||c>79&&c<83?'Lluvia':c<78||c===85||c===86?'Nieve':'Tormenta';
async function pedirTiempo(la,lo,lugar){
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la.toFixed(2)}&longitude=${lo.toFixed(2)}&current=temperature_2m,weather_code&hourly=temperature_2m,precipitation_probability&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`);
  if(!r.ok) throw 0; const j=await r.json(), h=j.hourly.temperature_2m.map(Math.round);
  T={tipo:'real',fecha:hoyISO(),lugar,ahora:Math.round(j.current.temperature_2m),cielo:CIELO(j.current.weather_code),dia:Math.round(j.daily.temperature_2m_max[0]),noche:h[21],min:Math.round(j.daily.temperature_2m_min[0]),horas:[[9,h[9]],[15,h[15]],[21,h[21]]],lluvia:Math.max(...j.hourly.precipitation_probability.slice(8,23))>=55};
  ls.set('tiempo',T);
}
async function ubicar(manual){
  if(enClaude||buscando) return; buscando=true;
  let la=41.39,lo=2.17,lugar='Barcelona';
  try{ const p=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,{timeout:9000,maximumAge:18e5})); la=p.coords.latitude; lo=p.coords.longitude;
    if(Math.hypot(la-41.39,(lo-2.17)*.75)>.16) lugar='Tu ubicación' }catch{ if(manual) aviso('Sin permiso de ubicación: uso Barcelona.') }
  try{ await pedirTiempo(la,lo,lugar) }catch{ if(manual||T.tipo==='media') aviso('No se ha podido consultar el tiempo.') }
  buscando=false; if(ruta()==='hoy') pinta();
}
const temp=()=>momento==='D'?T.dia:T.noche;
const estTemp=t=>t>=23?'V':t<14||t<18&&estacionDe()==='I'?'I':['P','O'].includes(estacionDe())?estacionDe():estacionDe()==='V'?'P':'O';

/* ---------- Recomendador ---------- */
const semilla=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return((h>>>0)%1000)/1000};
const GUSTA={diario:{Aromático:6,Cítrico:5,Amaderado:5},oficina:{Aromático:9,Cítrico:8,Amaderado:8,Acuático:5,Gourmand:-5,Oud:-10},cita:{Avainillado:9,Especiado:7,Floral:4,Gourmand:5,Oud:3},fiesta:{Gourmand:8,Frutal:7,Ambarado:6,Avainillado:5},deporte:{Cítrico:14,Acuático:14,Aromático:6,Gourmand:-16,Oud:-18,'Cuero y tabaco':-16},casa:{Avainillado:8,Gourmand:7,Amaderado:3}};
function puntos(p){
  const t=temp(), R={P:[13,21],V:[22,40],O:[10,19],I:[-20,13]};
  let s=100-6*Math.min(...[...p.est].map(e=>Math.max(0,R[e][0]-t,t-R[e][1])));
  if(!p.mom.includes(momento)) s-=22;
  p.fam.forEach((f,i)=>s+=(GUSTA[plan][f]||0)*(1-i*.25));
  if(plan==='oficina') s-=(p.int-2)*4; if(plan==='deporte') s-=(p.int-1)*6; if(plan==='fiesta') s+=(p.int-3)*5;
  if(T.lluvia) s+=p.fam.some(f=>['Amaderado','Ambarado','Cuero y tabaco'].includes(f))?4:0;
  if(item(p.id).fav) s+=9;
  const u=item(p.id).usos?.at(-1); if(u&&u!==hoyISO()){ const d=(new Date(hoyISO()+'T12:00')-new Date(u+'T12:00'))/864e5; s-=d<=2?28:d<=6?14:d<=12?6:0 }
  return s+semilla(hoyISO()+p.id+momento+plan)*15;
}
function recomendar(){
  const L=PERFUMES.filter(p=>!p.pend).map(p=>({p,s:puntos(p)})).sort((a,b)=>b.s-a.s), solo=L[giro%12].p, top=L.slice(0,26), M=[];
  for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++){ const a=top[i].p,b=top[j].p; if(a===solo||b===solo||(a.rec&&a.rec===b.rec)) continue; M.push({a,b,s:afinidad(a,b)+(top[i].s+top[j].s)*.32+semilla(hoyISO()+a.id+b.id)*9}) }
  M.sort((x,y)=>y.s-x.s); const usados={}, F=M.filter(m=>{ if((usados[m.a.id]||0)>1||(usados[m.b.id]||0)>1) return false; usados[m.a.id]=(usados[m.a.id]||0)+1; usados[m.b.id]=(usados[m.b.id]||0)+1; return true });
  const m=F[giro%Math.min(10,F.length)]; return {solo,mez:orden(m.a,m.b)};
}

/* ---------- Pantallas ---------- */
const corazon='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C2 14 2 9 3.500 6.500 6 3 10.500 4 12 7.500 13.500 4 18 3 20.500 6.500 22 9 22 14 12 21z"/></svg>';
const botFav=(id,n,cl='cor')=>`<button class="${cl}" data-fav="${id}" aria-pressed="${!!item(id).fav}" aria-label="${item(id).fav?'Quitar de favoritos':'Añadir a favoritos'}: ${esc(n)}">${corazon}</button>`;
const mosaico=(p,tx)=>`<a class="tilt" style="--c:${vivo(p.color,42)}" href="#p-${p.id}"><span class="foto">${imagen(p)}</span><span class="tx">${tx}</span></a>`;
const tarjeta=p=>`<article class="pf">${mosaico(p,`<strong>${esc(p.n)}</strong><span class="soft peq">${esc(p.m)}</span>`)}${botFav(p.id,p.n)}</article>`;
const chips=(obj,val,attr)=>Object.entries(obj).map(([k,t])=>`<button class="chip" data-${attr}="${esc(k)}" aria-pressed="${k===val}">${esc(t)}</button>`).join('');

function verHoy(){
  const {solo,mez:[a,b]}=recomendar(), t=temp(), e=estTemp(t), n=sprays(solo,e,plan), d=dosis(a,b,e,plan), mid='m-'+a.id+'--'+b.id;
  const fecha=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}), puesto=item(solo.id).usos?.includes(hoyISO());
  tinte(solo,a);
  vista.innerHTML=`<section class="cabeza"><div class="fila entre"><h1>Hoy</h1><span class="soft">${fecha}</span></div>
<div class="vidrio" style="margin-top:16px"><div class="clima" style="margin:0"><span class="astro ${momento==='N'?'luna':''} ${T.lluvia||/nub|lluv|tor|nie/i.test(T.cielo||'')?'nube':''}" aria-hidden="true"></span><div><b>${T.tipo==='real'?T.ahora:t}°</b><span>${esc(T.lugar)}${T.cielo?', '+T.cielo.toLowerCase():''}</span></div>
<div class="horas">${(T.horas||[['Día',T.dia],['Noche',T.noche]]).map(([h,x])=>`<span><strong>${x}°</strong>${typeof h==='number'?h+' h':h}</span>`).join('')}</div></div>
<p class="soft peq" style="margin:14px 0">${T.tipo==='real'?'Previsión de Open-Meteo para hoy.':T.tipo==='mano'?'Temperatura puesta por ti.':enClaude?'Media aproximada de este mes, no la previsión de hoy. Ajústala para afinar.':'Media aproximada de este mes. Activa la ubicación para ver la previsión.'}</p>
<div class="fila">${enClaude?'':`<button class="btn" id="ubi">${T.tipo==='real'?'Actualizar':'Usar mi ubicación'}</button>`}<button class="btn" id="ajus">Ajustar temperatura</button></div></div>
<div class="scroll" role="group" aria-label="Momento y plan" style="margin-top:16px">${chips({D:'De día',N:'De noche'},momento,'mom')}${chips(PLANES,plan,'plan')}</div></section>
<section class="heroe reco">${escena(solo)}<div style="display:grid;gap:16px"><div><p class="tira">Tu perfume de hoy</p><h2>${esc(solo.n)}</h2><p class="soft">${esc(solo.m)}</p></div>
<div class="vidrio"><ul class="datos"><li class="dosis"><b>${n}</b><span><strong>${n===1?'pulverización':'pulverizaciones'}</strong><br><span class="soft">${zonasTxt(zonas(e,plan,n))}</span></span></li><li>${esc(solo.d)}</li></ul>
<div class="fila" style="margin-top:16px"><button class="btn pri" data-uso="${solo.id}">${puesto?'Puesto hoy':'Me lo pongo'}</button><a class="btn" href="#p-${solo.id}">Ver ficha</a></div></div></div></section>
<section class="sec"><div class="fila entre"><h2>Tu layering de hoy</h2>${botFav(mid,'layering','btn red '+(item(mid).fav?'lleno':''))}</div>
<div class="duo">${[[a,d[0],'Primero'],[b,d[1],'Encima']].map(([p,k,o])=>mosaico(p,`<span class="soft peq">${o}, ${k} ${k===1?'spray':'sprays'}</span><strong>${esc(p.n)}</strong>`)).join('')}</div><p>${esc(porQue(a,b))}</p>
<div class="fila"><a class="btn pri" data-mix="${a.id}|${b.id}" href="#layering">Abrir en el mezclador</a><button class="btn" id="otra">Dame otra propuesta</button></div><p class="soft peq">Tiene en cuenta la temperatura, el momento, el plan, tus favoritos y lo que te has puesto estos días.</p></section>`;
}

let F=ls.get('filtros',{}), q='', orden2=ls.get('orden','grupo');
const cuenta=(l,f)=>{const m={};l.forEach(p=>f(p).forEach(x=>m[x]=(m[x]||0)+1));return Object.entries(m).sort((a,b)=>a[0].localeCompare(b[0],'es'))};
const sel=(id,t,ops)=>`<label class="campo">${t}<select id="f-${id}" data-f="${id}"><option value="">Todas</option>${ops.map(([v,l])=>`<option value="${esc(v)}"${F[id]===v?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
function filtrar(){ const w=norm(q).split(/\s+/).filter(Boolean);
  return PERFUMES.filter(p=>(!F.est||p.est.includes(F.est))&&(!F.fam||p.fam.includes(F.fam))&&(!F.marca||p.m===F.marca)&&(!F.nota||notas(p).includes(F.nota))&&(!F.mom||p.mom.includes(F.mom))&&(!F.para||p.para===F.para)&&w.every(x=>norm([p.n,p.m,p.rec,p.d,p.fam,notas(p),[...p.est].map(e=>EST[e]),item(p.id).nota||''].join(' ')).includes(x))) }
function lista2(){
  const L=filtrar(), alf=(a,b)=>a.n.replace('(','').localeCompare(b.n.replace('(',''),'es'); let G;
  if(orden2==='nombre') G=[['De la A a la Z',[...L].sort(alf)]];
  else { const k={grupo:p=>[p.grupo],marca:p=>[p.m],est:p=>p.pend?['Sin datos']:[...p.est].map(e=>EST[e]),fam:p=>[p.fam[0]||'Sin datos']}[orden2], m=new Map(); if(orden2==='est') Object.values(EST).forEach(e=>m.set(e,[]));
    L.forEach(p=>k(p).forEach(x=>{if(!m.has(x))m.set(x,[]);m.get(x).push(p)})); G=[...m].filter(g=>g[1].length&&(orden2!=='est'||!F.est||g[0]===EST[F.est])); if(orden2==='marca'||orden2==='fam') G.sort((a,b)=>a[0].localeCompare(b[0],'es')) }
  $('#res').innerHTML=`<p class="soft" role="status">${L.length} ${L.length===1?'perfume':'perfumes'}</p>`+(L.length?G.map(([t,l])=>`<h2 class="grupo">${esc(t)}<span class="soft peq">${l.length}</span></h2><div class="rej">${l.map(tarjeta).join('')}</div>`).join(''):`<div class="vacio vidrio"><h3>Ningún perfume encaja</h3><p>Prueba con menos filtros o con otra palabra.</p><button class="btn" id="limpia">Quitar filtros</button></div>`);
}
function verColeccion(){
  const P=PERFUMES; tinte({color:'#2c62d6'},{color:'#0f7f8c'});
  vista.innerHTML=`<section class="cabeza"><h1>Mi colección</h1></section><div class="bus"><input id="busca" type="search" placeholder="Nombre, marca, nota…" aria-label="Buscar en la colección" value="${esc(q)}"></div>
<section class="sec" style="padding-top:16px;gap:2px"><div class="scroll" role="group" aria-label="Estación">${chips({'':'Todo el año',...EST},F.est||'','est')}</div><div class="scroll" role="group" aria-label="Tipo de aroma">${chips({'':'Todos los tipos',...Object.fromEntries(cuenta(P,p=>p.fam).map(([f])=>[f,f]))},F.fam||'','fam')}</div>
<details${F.marca||F.nota||F.mom||F.para?' open':''}><summary>Más filtros y orden</summary><div class="filtros">${sel('marca','Marca',cuenta(P,p=>[p.m]).map(([m,n])=>[m,`${m} (${n})`]))}${sel('nota','Nota',cuenta(P,notas).map(([m,n])=>[m,`${m} (${n})`]))}${sel('mom','Momento',Object.entries(MOM))}${sel('para','Para',cuenta(P,p=>[p.para]).map(([m])=>[m,m]))}
<label class="campo">Agrupar por<select id="orden">${Object.entries({grupo:'Mi catálogo',marca:'Marca',est:'Estación',fam:'Tipo de aroma',nombre:'Nombre'}).map(([k,t])=>`<option value="${k}"${k===orden2?' selected':''}>${t}</option>`).join('')}</select></label></div></details></section><section class="sec" id="res" style="padding-top:14px"></section>`;
  lista2();
}

let mz=ls.get('mz',{a:'khamrah',b:'art-of-universe'});
function verLayering(){
  const O=PERFUMES.filter(p=>!p.pend).sort((a,b)=>a.n.localeCompare(b.n,'es')), a=por[mz.a]||O[0], b=por[mz.b]||O[1], s=afinidad(a,b), e=estTemp(temp()), d=dosis(a,b,e,plan), mid='m-'+a.id+'--'+b.id;
  const op=(id,v)=>`<select id="${id}">${O.map(p=>`<option value="${p.id}"${p.id===v?' selected':''}>${esc(p.n)}</option>`).join('')}</select>`;
  tinte(a,b);
  vista.innerHTML=`<section class="cabeza"><h1>Layering</h1><p class="soft" style="margin-top:8px">Primero el más denso, en la piel. Espera un minuto y pon encima el más ligero.</p></section>
<section class="sec mezcla2"><div class="duo">${[['a',a,'Primero'],['b',b,'Encima']].map(([k,p,t])=>`<div style="display:grid;gap:12px;align-content:start">${mosaico(p,`<strong>${esc(p.n)}</strong>`)}<label class="campo">${t}${op('mz-'+k,p.id)}</label></div>`).join('')}</div>
<div class="vidrio" style="display:grid;gap:14px;align-content:start">${a===b?'<p>Elige dos perfumes distintos.</p>':`<div class="orbe" style="--n:${s};--c1:${vivo(a.color,46)};--c2:${vivo(b.color,46)}"><i></i><i></i><b><span class="num" data-n="${s}">${s}</span><small>de 100</small></b></div><h3 style="text-align:center">${s>=80?'Muy buena mezcla':s>=65?'Buena mezcla':s>=50?'Se puede probar':'Mezcla arriesgada'}</h3><p>${esc(porQue(a,b))}</p>
<p><strong>${d[0]} de ${esc(a.n)}</strong> en ${d[0]>1?'el pecho y la nuca':'el pecho'}. <strong>${d[1]} de ${esc(b.n)}</strong> en ${d[1]>1?'los lados del cuello':'un lado del cuello'}.</p>`}
<div class="fila"><button class="btn" id="cruza">Intercambiar</button><button class="btn" id="mejor">Mejor pareja para el primero</button>${a===b?'':`<button class="btn ${item(mid).fav?'on lleno':''}" data-fav="${mid}" aria-pressed="${!!item(mid).fav}">${corazon}${item(mid).fav?'Guardada':'Guardar'}</button>`}</div><p class="soft peq">La puntuación es una estimación según notas, familias, estación e intensidad. Tu piel decide.</p></div></section>
<section class="sec"><h2>Mezclas elegidas</h2><div class="cols" style="display:grid;gap:0 44px">${MEZCLAS.map(m=>filaMezcla(por[m.a],por[m.b],m.t)).join('')}</div></section>`;
}
const filaMezcla=(a,b,t)=>`<a class="lin" href="#layering" data-mix="${a.id}|${b.id}" style="grid-template-columns:104px minmax(0,1fr)"><span class="duo" style="gap:4px"><span class="mini">${imagen(a)}</span><span class="mini">${imagen(b)}</span></span><span><strong>${esc(a.n)} + ${esc(b.n)}</strong><br><span class="soft peq">${esc(t)}</span></span></a>`;

function verFavoritos(){
  const P=PERFUMES.filter(p=>item(p.id).fav), M=Object.keys(items).filter(k=>k.startsWith('m-')&&items[k].fav).map(k=>k.slice(2).split('--').map(i=>por[i])).filter(m=>m[0]&&m[1]);
  const U=PERFUMES.flatMap(p=>(item(p.id).usos||[]).map(f=>[f,p])).sort((x,y)=>y[0].localeCompare(x[0])).slice(0,14);
  tinte(P[0]||{color:'#c4264e'},P[1]||{color:'#5a1140'});
  vista.innerHTML=`<section class="cabeza"><h1>Favoritos</h1></section>
<section class="sec">${!listo&&enClaude?'<p class="soft">Cargando tus favoritos…</p>':P.length?`<div class="rej">${P.map(tarjeta).join('')}</div>`:`<div class="vacio vidrio"><h2>Aún no has marcado ninguno</h2><p>Toca el corazón de un perfume y aparecerá aquí. También saldrá más en las propuestas del día.</p><a class="btn pri" href="#coleccion">Ir a la colección</a></div>`}</section>
${M.length?`<section class="sec"><h2>Mis mezclas</h2><div>${M.map(([a,b])=>filaMezcla(a,b,porQue(a,b))).join('')}</div></section>`:''}
${U.length?`<section class="sec"><h2>Lo que me he puesto</h2><div>${U.map(([f,p])=>`<a class="lin" href="#p-${p.id}"><span class="mini">${imagen(p)}</span><strong>${esc(p.n)}</strong><span class="soft peq">${new Date(f+'T12:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</span></a>`).join('')}</div></section>`:''}`;
}

let modoVista='f', planF='diario', ultima='coleccion';
const cuerpo=n=>{ const P={'Nuca':[59,40],'Pecho':[59,88],'Pecho, bajo la camiseta':[59,88],'Pecho, bajo la ropa':[59,88],'Lados del cuello':[47,52],'Detrás de las orejas':[42,30],'Antebrazos':[17,128],'Muñecas, sin frotar':[15,152],'Camiseta, a 20 cm':[78,112],'Bufanda o forro del abrigo':[78,66]};
  return `<svg viewBox="0 0 118 190" aria-hidden="true"><path d="M59 4c14 0 20 10 19 23-1 11-6 17-9 20v9c4 6 30 6 35 20 5 16 8 60 8 84l-13 1-9-56v84H28v-84l-9 56-13-1c0-24 3-68 8-84 5-14 31-14 35-20v-9c-3-3-8-9-9-20C39 14 45 4 59 4z" fill="#ffffff2e" stroke="#ffffff90"/>${n.map(([t],i)=>{const [x,y]=P[t]||[59,90];return `<circle class="z" cx="${x}" cy="${y}" r="9" fill="#fff"/><text x="${x}" y="${y+4}" font-size="11" font-weight="600" text-anchor="middle" fill="#07080c">${i+1}</text>`}).join('')}</svg>` };
function verFicha(id){
  const p=por[id]; if(!p){location.hash='coleccion';return}
  const it=item(id), e=estTemp(temp()), es=['P','V','O','I'], n=sprays(p,e,planF), z=zonas(e,planF,n), tieneFoto=modoVista!=='a'&&foto(id,modoVista), ilus=k=>!foto(id,k), pie=modoVista==='a'?(ilus('f')&&ilus('c')?'Frasco y caja son ilustraciones.':ilus('c')?'La caja es una recreación. Pon tu foto desde la vista Caja.':ilus('f')?'El frasco es una ilustración.':''):!tieneFoto?`${modoVista==='f'?'Ilustración, no el frasco':'Recreación, no la caja'} real. Añade tu foto y se verá aquí en 3D.`:oficial(id,modoVista)?`Foto de catálogo${p.m==='Perfumarte'?' del frasco genérico de Perfumarte':modoVista==='c'||p.m==='Mercadona'?' de Mercadona':({Equivalenza:' de Equivalenza',Saphir:' de Perfume’s Club','Absoluto Parfum':' de Deseo Absoluto'})[p.m]||' de Fragrantica'}. Puedes cambiarla por la tuya.`:'';
  const fuente=p.src.startsWith('http')?`Notas contrastadas en <a href="${p.src}">${new URL(p.src).hostname.replace('www.','')}</a>.`:p.src==='ref'?(p.grupo==='Equivalencias'||p.id==='gold'?'Notas del perfume original al que imita.':'Notas de referencia del perfume, sin contrastar con la web de la marca.'):'Notas de tu catálogo. La marca no publica una pirámide completa que haya podido localizar.';
  tinte(p);
  vista.innerHTML=`<section class="fic"><div class="cab"><button class="btn red" id="atras" aria-label="Volver"><svg class="ico" viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button>${botFav(id,p.n,'btn red '+(it.fav?'lleno on':''))}</div>
<div class="cuerpo"><div>${escena(p,modoVista)}<div class="vistas" role="group" aria-label="Vista">${Object.entries(VN).map(([k,t])=>`<button class="btn ${k===modoVista?'on':''}" data-vista="${k}" aria-pressed="${k===modoVista}">${t}</button>`).join('')}</div></div>
<div><h1>${esc(p.n)}</h1><p class="soft" style="margin:6px 0 12px">${esc(p.m)} · ${esc(p.para)}</p><p style="font-size:18px">${esc(p.d)}</p>${p.rec?`<p style="margin-top:10px">Recuerda a ${esc(p.rec)}</p>`:''}
<div class="fila" style="margin-top:16px">${p.pend?'':`<button class="btn pri" data-uso="${id}">${it.usos?.includes(hoyISO())?'Puesto hoy':'Me lo pongo hoy'}</button>`}${modoVista==='a'?'':`<button class="btn" data-foto="${modoVista}">${tieneFoto?(oficial(id,modoVista)?'Poner mi foto':'Cambiar foto'):modoVista==='f'?'Añadir foto del frasco':'Añadir foto de la caja'}</button>`}</div><p class="peq" style="margin-top:10px">${pie}</p></div></div></section>
<section class="sec cols">${p.pend?'':`<div class="vidrio" style="display:grid;gap:14px"><h2>Notas</h2><div class="pir">${[['Salida, los primeros minutos',p.sal],['Corazón, las horas siguientes',p.cor],['Fondo, lo que queda',p.fon]].filter(x=>x[1].length).map(([t,l])=>`<div><span class="soft peq">${t}</span><span class="fila" style="gap:6px">${l.map(x=>`<button class="nota" data-nota="${esc(x)}">${esc(x)}</button>`).join('')}</span></div>`).join('')}</div><p class="soft peq">${fuente}</p></div>
<div class="vidrio" style="display:grid;gap:14px"><h2>Cuándo ponértelo</h2><p>${p.est.length===4?'Todo el año':[...p.est].map(x=>EST[x]).join(' y ').replace(/ y (?=.* y )/g,', ')}, ${[...p.mom].map(x=>MOM[x].toLowerCase()).join(' y ')}. ${p.fam.join(', ')}.</p><div class="fila entre"><span>Intensidad</span><span>${p.int} de 5</span></div><div class="barra"><i style="width:${p.int*20}%"></i></div>
<h3 style="margin-top:8px">Pulverizaciones</h3><table><thead><tr><th></th>${es.map(x=>`<th scope="col">${EST[x]}</th>`).join('')}</tr></thead><tbody>${Object.entries(PLANES).map(([k,t])=>`<tr><th scope="row">${t}</th>${es.map(x=>`<td${x===e&&k===planF?' class="hoy"':''}>${sprays(p,x,k)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<div class="vidrio" style="display:grid;gap:14px"><h2>Dónde ponértelo</h2><div class="scroll" role="group" aria-label="Plan">${chips(PLANES,planF,'planf')}</div><div class="zonas">${cuerpo(z)}<ol>${z.map(([t,k])=>`<li>${t}${k>1?`, ${k} veces`:''}</li>`).join('')}</ol></div><p class="soft peq">Para unos ${temp()}°, como hoy. Son cantidades orientativas: empieza por menos si el sitio es cerrado. Prueba antes en una costura, porque los jugos oscuros pueden manchar.</p></div>
<div class="vidrio" style="display:grid;gap:14px"><h2>Con qué mezclarlo</h2><div>${parejas(p).map(({q:o,s})=>{const [a,b]=orden(p,o);return `<a class="lin" href="#layering" data-mix="${a.id}|${b.id}"><span class="mini">${imagen(o)}</span><span><strong>${esc(o.n)}</strong><br><span class="soft peq">${esc(porQue(a,b))}</span></span><span class="pct">${s}</span></a>`}).join('')}</div></div>`}
<div class="vidrio" style="display:grid;gap:14px"><h2>Mis apuntes</h2><label class="campo">Cómo te va, cuánto dura, quién lo elogió<textarea id="apunte" rows="4" maxlength="1500">${esc(borrador[id]??it.nota??'')}</textarea></label><div><button class="btn" id="guarda">Guardar apunte</button></div></div></section>`;
}
const borrador={};

/* ---------- Navegación y eventos ---------- */
const ruta=()=>location.hash.slice(1)||'hoy';
function pinta(){ const r=ruta(), v=r.startsWith('p-')?'coleccion':r;
  ({hoy:verHoy,coleccion:verColeccion,layering:verLayering,favoritos:verFavoritos}[r]||(r.startsWith('p-')?()=>verFicha(r.slice(2)):verHoy))(); if(modoVista==='a'&&r.startsWith('p-')) $('.esc')?.classList.add('abierta'); pon3d();
  $('nav').style.setProperty('--i',Math.max(0,['hoy','coleccion','layering','favoritos'].indexOf(v))); document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')) }
const pos={}; let actual=ruta();
addEventListener('scroll',()=>{pos[actual]=scrollY},{passive:true});
let paso3=0;
addEventListener('hashchange',()=>{ const y=pos[ruta()]||0, r=ruta(); if(!actual.startsWith('p-')) ultima=actual; if(r.startsWith('p-')&&r!==actual) modoVista='f'; const antes=actual; actual=r;
  const cambia=()=>{ pinta(); vista.classList.remove('entra'); void vista.offsetWidth; vista.classList.add('entra'); scrollTo(0,r==='coleccion'?y:0); vista.focus({preventScroll:true}); cuenta2($('.num')) };
  acaba();
  const fuera=antes!==r&&saleFrasco(); if(fuera){ const turno=++paso3; return fuera.then(()=>{ if(turno===paso3&&ruta()===r) entra2() }) } paso3++; entra2(false);
  function entra2(ya=true){
  if(!quieto.matches&&!document.hidden){ if(r.startsWith('p-')&&por[r.slice(2)]){ cambia(); vista.classList.remove('entra'); return cineFicha(por[r.slice(2)]) }
    if(r==='layering'){ cambia(); vista.classList.remove('entra'); cineLayering(); return asoma() }
    if(r==='coleccion'&&!antes.startsWith('p-')){ cambia(); return cineRejilla() } if(ya){ cambia(); return } }
  if(!document.startViewTransition||quieto.matches||document.hidden) return cambia();
  const casa=id=>[...vista.querySelectorAll(`a[href="#${id}"] .foto`)].find(n=>{const b=n.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight}), marca=n=>{ if(n) n.style.viewTransitionName='frasco' };
  marca(antes.startsWith('p-')?$('.fic .vaiven'):r.startsWith('p-')?casa(r):null);
  document.startViewTransition(()=>{ cambia(); marca(r.startsWith('p-')?$('.fic .vaiven'):antes.startsWith('p-')?casa(antes):null) }).finished.finally(()=>vista.querySelectorAll('[style*=view-transition]').forEach(n=>n.style.viewTransitionName='')).catch(()=>{}) } });
const refresca=()=>{ vista.classList.remove('entra'); const foco=document.activeElement?.dataset, k=foco&&Object.keys(foco)[0], v=k&&foco[k], x=[...vista.querySelectorAll('.scroll')].map(s=>s.scrollLeft), y=scrollY; pinta(); vista.querySelectorAll('.scroll').forEach((s,i)=>s.scrollLeft=x[i]||0); scrollTo(0,y); if(k) [...vista.querySelectorAll(`[data-${k}]`)].find(n=>n.dataset[k]===v)?.focus({preventScroll:true}) };
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('button,a[data-mix]'); if(!b) return; const D=b.dataset;
  if(D.mix){ const [x,y]=D.mix.split('|'); mz={a:x,b:y}; ls.set('mz',mz); if(ruta()==='layering'){ev.preventDefault();pinta();scrollTo(0,0)} return }
  if(D.fav){ const f=!item(D.fav).fav, g=guardar(D.fav,{fav:f}); refresca(); late(vista.querySelector(`[data-fav="${D.fav}"]`),f&&item(D.fav).fav); if(await g) aviso(f?'Guardado en favoritos':'Quitado de favoritos'); return }
  if(D.uso){ const u=item(D.uso).usos||[], h=hoyISO(), ya=u.includes(h), g=guardar(D.uso,{usos:ya?u.filter(x=>x!==h):[...u,h].slice(-60)}); refresca(); if(!ya&&item(D.uso).usos?.includes(h)){ F3D.brota() } if(await g) aviso(ya?'Quitado del registro de hoy':'Apuntado para hoy'); return }
  if(D.mom){momento=D.mom;giro=0;return refresca()} if(D.plan){plan=D.plan;giro=0;ls.set('plan',plan);return refresca()}
  if(D.planf){planF=D.planf;return refresca()} if(D.vista){ if(D.vista===modoVista) return; const v=modoVista, g=$('.esc').style.getPropertyValue('--ry'); modoVista=D.vista; refresca(); const s=$('.esc'), k=$('.caja'); if(modoVista==='a'){ if(v==='c') s.style.setProperty('--ry',g||'0deg'); s.classList.remove('abierta'); void s.offsetWidth; s.classList.add('abierta') } else if(v==='a'&&modoVista==='c'){ s.style.setProperty('--ry',g||'0deg'); s.querySelectorAll('*').forEach(n=>n.style.transition='none'); s.classList.add('abierta'); void s.offsetWidth; s.querySelectorAll('*').forEach(n=>n.style.transition=''); s.classList.remove('abierta') } return }
  if('est' in D||'fam' in D){ const k='est' in D?'est':'fam'; F={...F,[k]:D[k]}; ls.set('filtros',F); return refresca() }
  if(D.nota){ F={nota:D.nota}; q=''; ls.set('filtros',F); pos.coleccion=0; location.hash='coleccion'; return }
  if(D.foto){ if(enClaude&&(!assets||!listo)) return aviso('Aquí no se pueden guardar fotos ahora mismo.'); destino={id:ruta().slice(2),k:D.foto}; return $('#foto').click() }
  switch(b.id){
    case 'otra': { acaba(); const s0=saleFrasco(); if(s0) await s0; if(ruta()!=='hoy') break; giro++; pinta(); pon3d('breve'); letras($('.reco h2'),700); scrollTo({top:$('.reco').offsetTop-10,behavior:quieto.matches?'auto':'smooth'}); break }
    case 'ubi': aviso('Consultando el tiempo…'); ubicar(true); break;
    case 'ajus': ajustar(); break;
    case 'atras': location.hash=ultima; break;
    case 'limpia': F={}; q=''; ls.set('filtros',F); pinta(); break;
    case 'cruza': mz={a:mz.b,b:mz.a}; ls.set('mz',mz); refresca(); cuenta2($('.num')); cineLayering(); break;
    case 'mejor': { const L=parejas(por[mz.a],6), i=L.findIndex(x=>x.q.id===mz.b); mz={a:mz.a,b:L[(i+1)%L.length].q.id}; ls.set('mz',mz); refresca(); cuenta2($('.num')); cineLayering(); break }
    case 'guarda': { const id=ruta().slice(2); if(await guardar(id,{nota:$('#apunte').value.trim()})){ delete borrador[id]; aviso('Apunte guardado') } }
  }
});
document.addEventListener('input',e=>{ if(e.target.id==='busca'){q=e.target.value;lista2()} if(e.target.id==='apunte') borrador[ruta().slice(2)]=e.target.value });
document.addEventListener('change',e=>{ const t=e.target; if(t.dataset.f){F={...F,[t.dataset.f]:t.value};ls.set('filtros',F);lista2()} if(t.id==='orden'){orden2=t.value;ls.set('orden',orden2);lista2()} if(t.id==='mz-a'||t.id==='mz-b'){mz={...mz,[t.id.slice(3)]:t.value};ls.set('mz',mz);const i=t.id;pinta();cuenta2($('.num'));$('#'+i).focus({preventScroll:true});cineLayering()} });
function ajustar(){
  const d=document.createElement('dialog'); d.innerHTML=`<form method="dialog"><h2>Qué tiempo hace</h2><label class="campo"><span>De día: <output id="o1">${T.dia}</output>°</span><input id="t-dia" type="range" min="-5" max="42" value="${T.dia}"></label><label class="campo"><span>De noche: <output id="o2">${T.noche}</output>°</span><input id="t-noche" type="range" min="-10" max="35" value="${T.noche}"></label><label class="fila" style="min-height:44px"><input id="t-lluvia" type="checkbox" style="width:22px;height:22px"${T.lluvia?' checked':''}>Llueve</label><div class="fila"><button class="btn pri" value="ok">Usar</button><button class="btn" value="">Cancelar</button></div></form>`;
  document.body.append(d); d.addEventListener('input',()=>{d.querySelector('#o1').value=d.querySelector('#t-dia').value;d.querySelector('#o2').value=d.querySelector('#t-noche').value});
  d.addEventListener('close',()=>{ if(d.returnValue==='ok'){ T={tipo:'mano',fecha:hoyISO(),lugar:T.lugar,dia:+d.querySelector('#t-dia').value,noche:+d.querySelector('#t-noche').value,lluvia:d.querySelector('#t-lluvia').checked}; ls.set('tiempo',T); giro=0; pinta() } d.remove() }); d.showModal();
}
const estado=()=>({q,mz,plan,momento,giro,modoVista,planF,borrador});
window.claude?.hot?.snapshot?.(estado);
const arranca=s=>{ if(s&&s.mz){ ({q,mz,plan,momento,giro,modoVista,planF}=s); Object.assign(borrador,s.borrador) } pinta(); vista.classList.add('entra'); if(!s){ const r=ruta(), u=$('.reco [data-uso]'); intro(r.startsWith('p-')&&por[r.slice(2)]||(u&&por[u.dataset.uso])||PERFUMES.find(p=>FOTOS[p.id])) } iniciarDatos();
  if(!enClaude){ if(T.tipo!=='mano') ubicar(); let dia=hoyISO(); document.addEventListener('visibilitychange',()=>{ if(document.hidden) return; if(dia!==hoyISO()){dia=hoyISO();giro=0;T={...T,tipo:'media'}} if(T.tipo!=='mano') ubicar() });
    if('serviceWorker' in navigator&&location.protocol==='https:') navigator.serviceWorker.register('sw.js') } };
if(window.claude?.hot?.ready) claude.hot.ready(arranca); else arranca(window.claude?.hot?.data);
}
