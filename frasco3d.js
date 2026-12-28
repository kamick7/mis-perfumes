/* Frascos con volumen: la silueta de la foto se convierte en malla y una cámara la rodea sobre una mesa negra */
window.F3D=(()=>{
const TAU=Math.PI*2, N=72, FI=150, FOC=2.6;
let gl,cv,pm,pf,pg,pd,pt,pi,pb,pe,ft,fe,mitad,qb,polvo,falla=false,cache=new Map(),act=null,raf=0,ult=0,visible=true,io=null;
// n: esquinas (2 redondo, 7 caja) · d: fondo respecto al ancho
const PERF={}; for(const [ids,n,d] of [
 ['asad teriaq-intense sauvage-eau-de-parfum the-most-wanted-edp-intense i-will jean-lowe-azure jean-lowe-immortel 212-vip-mujer solar-bossa shamanilla titanium momento spicebomb-extreme fuerza bharara-king oud-by-saphir les-secrets-cafe les-secrets-marshmallow-temptation',2,1],
 ['liquid-brun liquid-brun-limited-edition-150-ml vulcan-feu odyssey-mandarin-sky-elixir myslf-le-parfum eclaire',3.4,.92],
 ['equivalencia-de-angels-share equivalencia-de-bianco-latte',7,1],
 ['erba-gold le-male-elixir le-beau-le-parfum uomo-born-in-roma-intense invictus phantom',2.3,.62],
 ['stronger-with-you-intensely hawas-chrome fakhar-black boss-bottled-absolu 9-pm-night-out',2.7,.46],
 ['my-soul-quartz my-soul-noite my-soul-rubis borealia',3,.62],
 ['khamrah ateeq',6,.8],['atlantis-extrait wadi shk-ii gentleman-reserve-privee tonka-temptation deseo-absoluto gesto',6,.5],
 ['black-phantom phantom-my-hero art-of-universe aquatica crimson vintage-radio 1-million-black',6.5,.33]]) for(const i of ids.split(' ')) PERF[i]=[n,d];
// etiqueta hasta el borde: el color del canto se toma justo del filo
const FILO=new Set('art-of-universe lush-cherry crimson aquatica qaed-al-fursan bade-e-al-oud-oud-for-glory 1-million-black phantom-my-hero vintage-radio club-de-nuit-precieux-i'.split(' '));
const VM=`#version 300 es
in vec3 p;in vec3 n;in vec2 t;in vec3 e;uniform vec4 C;uniform vec4 K;uniform float esp,Ro;out vec3 P,M,O;out vec2 u;out vec3 E;
vec3 g(vec3 v){float c=cos(C.x),s=sin(C.x);v=vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);c=cos(C.y);s=sin(C.y);v=vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);c=cos(Ro);s=sin(Ro);return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);}
void main(){vec3 q=p,m=n;if(esp>0.){q.y=-1.-q.y;m.y=-m.y;}O=vec3(m.z,q.y,m.x);q.y-=C.w;P=g(q);M=g(m);u=t;E=e;float z=C.z-P.z;gl_Position=vec4((P.x+K.z*z)*K.x,(P.y+K.w*z)*K.y,(z-2.)*.9,z);}`;
// T: foto real · S: canto y trasera sacados de la propia foto, fila a fila · F: 1 = de frente, manda la foto tal cual
const FM=`#version 300 es
precision highp float;in vec3 P,M,O;in vec2 u;in vec3 E;out vec4 o;uniform sampler2D T,S;uniform vec4 C;uniform vec3 A;uniform float esp,L,Rim,Sat,Lv,F,Dos,Caja;uniform vec2 Y;uniform float Lad;
vec4 fo(vec2 q){vec4 t=texture(T,q);return vec4(t.rgb/max(t.a,.05),t.a);}
void main(){vec4 f=fo(u);vec2 u2=vec2(2.*E.y-u.x,u.y);vec4 d=fo(u2);
if(f.a<.45&&O.x>.35)discard;if(Dos>.5&&d.a<.45&&O.x<-.35)discard;
vec3 la=texture(S,vec2(E.x,(u.y-Y.x)/Y.y)).rgb;if(Lad!=0.){float g=2.*E.x-1.,hw=(u.x-E.y)/(abs(g)<.05?.05:g);vec4 q=fo(vec2(E.y+hw*(Lad*.5+E.z*.44),u.y));la=mix(la,q.rgb,smoothstep(.5,.9,q.a));}if(Dos<.5&&f.a<.3&&O.x<-.35&&textureLod(T,u,3.).a<.6)discard;
float fr=max(smoothstep(.12,.55,O.x),max(F,0.)*smoothstep(-.05,.08,O.x))*smoothstep(.3,.7,f.a),tr=Dos*max(smoothstep(-.12,-.55,O.x),max(-F,0.)*smoothstep(.05,-.08,O.x))*smoothstep(.3,.7,d.a);
vec3 c=mix(mix(la,f.rgb,fr),d.rgb,tr);
vec3 n=normalize(M),v=normalize(vec3(0,0,C.z)-P);float nv=max(dot(n,v),0.);vec3 r=reflect(-v,n);float a=atan(r.x,r.z);
float s1=smoothstep(.34,.10,abs(a+1.1))*smoothstep(-.75,-.2,r.y)*smoothstep(.95,.5,r.y),s2=smoothstep(.12,.03,abs(a-.92))*smoothstep(-.8,-.3,r.y),s3=smoothstep(.55,.9,r.y),fe=pow(1.-nv,3.);
vec3 k=c*(.52+.56*max(dot(n,normalize(vec3(-.35,.3,.9))),0.));
float bi=Caja*exp(-pow((abs(O.x)-.6)/.17,2.));k+=(c*.8+.035)*bi*.5;k*=1.-.25*Caja*(1.-fr)*(1.-tr)*(1.-bi)*smoothstep(.25,1.,abs(E.z));
float cl=smoothstep(1.05,.25,abs(a+.35));k*=mix(.03+1.08*cl*cl*Lv,1.,L);
float lc=dot(c,vec3(.3,.59,.11));k+=mix(vec3(1),c/max(lc,.12),.55)*(s1*.16+s2*.22+s3*.08)*(.35+.65*lc)*mix(Lv,1.,L)*(.35+fe*1.5)*mix(.5,1.,Rim)*(.4+.6*(1.-abs(F)));
float cara=max(max(F,0.)*fr,max(-F,0.)*tr);k=mix(k,c,cara*L);
k+=mix(A,vec3(1),.6)*pow(1.-nv,4.)*.5*Rim*(1.-.55*cara);k=mix(vec3(dot(k,vec3(.3,.59,.11))),k,Sat);
float al=1.;if(esp>0.){al=.42*exp(-(-.5-O.y)*5.5);}
o=vec4(min(k,1.)*al,al);}`;
const VF=`#version 300 es
in vec2 q;out vec2 u;void main(){u=q;gl_Position=vec4(q,.999,1);}`;
// resplandor por detrás, siempre alineado con la cámara
const FF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec3 A;uniform vec4 G;uniform float L;void main(){vec2 d=(u-G.xy)/G.zw;float r=length(d);float g=exp(-r*r*2.6),h=exp(-r*r*9.);vec3 k=(A*g*.42+vec3(1)*h*.20+A*h*.25)*L;float al=clamp(max(k.r,max(k.g,k.b)),0.,1.);al*=smoothstep(1.,.72,max(abs(u.x),abs(u.y)));o=vec4(k*smoothstep(1.,.72,max(abs(u.x),abs(u.y))),al);}`;
const VG=`#version 300 es
in vec2 q;uniform vec4 C;uniform vec4 K;out vec2 w;void main(){w=q*1.7;vec3 v=vec3(w.x,-.5-C.w,w.y);float c=cos(C.y),s=sin(C.y);v=vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);float z=C.z-v.z;gl_Position=vec4((v.x+K.z*z)*K.x,(v.y+K.w*z)*K.y,(z-2.)*.9+.004,z);}`;
const FG=`#version 300 es
precision highp float;in vec2 w;out vec4 o;uniform vec3 A;uniform float L,R,Al;void main(){float r=length(w);if(r>R+.012)discard;float a=atan(w.x,w.y);
float som=exp(-r*r*16.);float gl=exp(-pow(length(w+vec2(0,.34)),2.)*7.);
vec3 k=A*gl*.28*L+vec3(1)*gl*gl*.07*L;float bo=smoothstep(.016,.0,abs(r-R));float lu=.35+.65*pow(.5+.5*cos(a*2.+.6),3.);
k+=mix(A,vec3(1),.5)*bo*lu*(.35+.5*L);float al=.62+.3*som;al*=smoothstep(R+.012,R-.01,r);o=vec4(k*smoothstep(R+.012,R,r),max(al,bo*.6))*Al;}`;
const VD=`#version 300 es
in vec4 d;uniform vec4 C;uniform vec4 K;uniform float T,px;out float b;void main(){vec3 v=d.xyz;v.y=mod(v.y+T*.018*d.w,1.7)-.55;float c=cos(C.x),s=sin(C.x);v=vec3(v.x*c+v.z*s,v.y-C.w,-v.x*s+v.z*c);c=cos(C.y);s=sin(C.y);v=vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);float z=C.z-v.z;gl_Position=vec4((v.x+K.z*z)*K.x,(v.y+K.w*z)*K.y,(z-2.)*.9,z);gl_PointSize=clamp(px*.011*d.w/z*2.6,1.,9.);b=.25+.75*d.w*(.5+.5*sin(T*1.3+d.x*40.));}`;
const FD=`#version 300 es
precision highp float;in float b;out vec4 o;uniform vec3 A;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r)*b*.6;o=vec4(mix(A,vec3(1),.35)*a,a*.2);}`;
// campo de tinta: a qué hora llega la mancha a cada punto (simétrico, con lóbulos, pelillos y huecos)
const FT=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform vec4 Q;uniform vec2 B;uniform float asp,sem,dos;uniform vec4 Z[6];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*no(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 q=vec2(u.x*asp,u.y)-Q.xy;q.x=abs(q.x);vec2 w=q+.17*(vec2(fb(q*4.5+sem),fb(q*4.5+sem+19.))-.47);float T=9.,G=0.;
for(int i=0;i<6;i++){vec2 c=Z[i].xy*B;vec2 d=w-c;float r=length(d),a=atan(d.y,d.x),k=float(i)*3.7+sem;
float lo=no(vec2(a*1.6+k,k))*.6+no(vec2(a*4.+k,r*3.))*.4;float p1=no(vec2(a*(26.+r*30.)+k,r*3.2+k)),p2=no(vec2(a*(70.+r*60.)-k,r*4.));
float t=Z[i].z+r/Z[i].w*(1.55-1.05*lo)-(p1*.62+p2*.38-.5)*smoothstep(.02,.30,r)*.62;float e=clamp(.5+.5*(T-t)/.10,0.,1.);T=mix(T,t,e)-.10*e*(1.-e);G=mix(G,(p1*.4+p2*.6)*smoothstep(.08,.4,r),e);}
T+=smoothstep(.60,.78,no(q*17.+sem*3.))*smoothstep(.45,.7,fb(q*5.+sem))*.55;
float mz=fb(q*3.1+(w-q)*5.+sem*1.7);o=vec4(clamp(T,0.,8.)/8.,G,mz,1);}`;
// tinta sobre negro: recién llegada brilla con el color del frasco, la que lleva rato se hunde en la sombra
const FI2=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D T;uniform vec3 P,I,J;uniform float t,pap,al,dos,cx;void main(){vec4 m=texture(T,u*.5+.5);float s=.018+.15*m.g*m.g,e=t-m.r*8.,a=smoothstep(-s*.35,s,e);e=max(e,0.);
float f=mix(smoothstep(.42,.50,m.b),smoothstep(-.1,.1,u.x-cx+(m.b-.47)*.5),dos);vec3 i=mix(I,J,f);float ve=.72+.56*m.g;
vec3 k=i*ve*(.10+1.05*exp(-e*.85))+mix(i,vec3(1),.4)*.26*exp(-e*8.);vec3 c=mix(P,min(k,1.),a);float q=max(a,pap)*al;o=vec4(c*q,q);}`;
const FB=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D T;uniform vec2 px;uniform float R;void main(){vec2 q=u*.5+.5;vec4 s=vec4(0);float l=max(0.,log2(R*.55));for(int i=0;i<20;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/20.);s+=textureLod(T,q+vec2(cos(a),sin(a))*r*R*px,l);}o=s/20.;}`;
// destello en estrella sobre el canto del tapón
const VE=`#version 300 es
in vec2 q;uniform vec4 G;out vec2 u;void main(){u=q;gl_Position=vec4(G.xy+q*G.zw,0,1);}`;
const FE=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform float L;void main(){float r=length(u),a=atan(u.y,u.x);float s=exp(-r*r*70.)+.55*exp(-r*7.)*pow(abs(cos(a*3.+.4)),26.)+.35*exp(-r*5.)*pow(abs(cos(a*2.)),70.);s*=L*smoothstep(1.,.6,r);o=vec4(vec3(s),s*.4);}`;
const SEM=[ // x,y en medias anchuras y alturas del frasco · hora de salida · velocidad
 [[.75,-.3,0,.42],[.7,.25,.16,.30],[.35,.85,.22,.26],[1.05,-.55,.34,.40],[.3,-1,.5,.24],[1.15,.35,.6,.36]],
 [[.45,.82,0,.46],[.9,.34,.08,.38],[.1,-1.02,.12,.26],[.95,-.35,.3,.20],[1.05,.75,.42,.42],[.7,-.9,.5,.30]],
 [[.8,-.95,0,.46],[1.4,-.8,.08,.44],[.95,-.4,.2,.38],[.9,.15,.42,.34],[1.6,-.2,.5,.40],[.5,.75,.7,.34]]];
function prog(v,f,at){ const p=gl.createProgram(); for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){ const h=gl.createShader(t); gl.shaderSource(h,s); gl.compileShader(h); if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost()) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p,h) } at.forEach((n,i)=>gl.bindAttribLocation(p,i,n)); gl.linkProgram(p); const u={}; return {p,u:n=>u[n]??=gl.getUniformLocation(p,n)} }
function ft0(z){ return {t:gl.createTexture(),f:gl.createFramebuffer(),d:z&&gl.createRenderbuffer(),w:0,h:0} }
function lienzo(o,w,h,fmt,mip){ if(o.w===w&&o.h===h) return; o.w=w;o.h=h; gl.bindTexture(gl.TEXTURE_2D,o.t); fmt?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null); for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,o.f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.t,0); if(o.d){ gl.bindRenderbuffer(gl.RENDERBUFFER,o.d); gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,o.d) } }
const quad=()=>{ for(let i=1;i<4;i++) gl.disableVertexAttribArray(i); gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER,qb); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); gl.drawArrays(gl.TRIANGLE_STRIP,0,4) };
function campo(asp,ox,oy,bw,bh,v,sem,pw,ph){ lienzo(ft,Math.max(64,pw>>1),Math.max(64,ph>>1),mitad); gl.bindFramebuffer(gl.FRAMEBUFFER,ft.f); gl.viewport(0,0,ft.w,ft.h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(pt.p); gl.uniform4f(pt.u('Q'),ox*asp,oy,0,0); gl.uniform2f(pt.u('B'),bw,bh); gl.uniform1f(pt.u('asp'),asp); gl.uniform1f(pt.u('sem'),sem); gl.uniform4fv(pt.u('Z'),SEM[v].flat()); quad() }
const pintaTinta=(P,I,J,t,pap,al,dos,cx)=>{ gl.useProgram(pi.p); gl.bindTexture(gl.TEXTURE_2D,ft.t); gl.uniform3fv(pi.u('P'),P); gl.uniform3fv(pi.u('I'),I); gl.uniform3fv(pi.u('J'),J); for(const [k,v] of Object.entries({t,pap,al,dos,cx})) gl.uniform1f(pi.u(k),v); quad() };
function monta(){ if(gl) return true; if(falla) return false;
  try{ cv=document.createElement('canvas'); cv.className='f3d'; cv.setAttribute('aria-hidden','true'); gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true}); if(!gl) throw 0;
    pm=prog(VM,FM,['p','n','t','e']); pf=prog(VF,FF,['q']); pg=prog(VG,FG,['q']); pd=prog(VD,FD,['d']); pt=prog(VF,FT,['q']); pi=prog(VF,FI2,['q']); pb=prog(VF,FB,['q']); pe=prog(VE,FE,['q']); mitad=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')); ft=ft0(); fe=ft0(true);
    qb=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,qb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const d=[]; for(let i=0;i<90;i++){ const a=Math.random()*TAU, r=.45+Math.random()*1.1; d.push(Math.cos(a)*r,Math.random()*1.7,Math.sin(a)*r,.25+Math.random()*.75) } polvo=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,polvo); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);
    cv.addEventListener('webglcontextlost',()=>{ cancelAnimationFrame(raf); raf=0; const pa=cv.parentElement; cv.remove(); pa?.classList.remove('gl'); gl=null; cache.clear(); act=null });
    io=new IntersectionObserver(e=>{ visible=e.at(-1).isIntersecting; if(visible) arranca() }); io.observe(cv); return true
  }catch(e){ falla=true; gl=null; return false } }
async function modelo(id,url){ if(cache.has(id)&&cache.get(id).url===url) return cache.get(id).m; 
  const im=new Image(); im.src=url; await im.decode(); if(!gl) throw 0;
  const e=Math.min(1,1400/Math.max(im.naturalWidth||400,im.naturalHeight||600)), svg=url.startsWith('data:'), w=svg?600:Math.round(im.naturalWidth*e), h=svg?900:Math.round(im.naturalHeight*e);
  let c=document.createElement('canvas'); c.width=w;c.height=h; let x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,w,h);
  let D=x.getImageData(0,0,w,h).data; const op=(i,j)=>D[(j*w+i)*4+3]>165;
  // recorte al contenido
  let y0=0,y1=h-1; const fila=j=>{ let l=-1,r=-1; for(let i=0;i<w;i++) if(op(i,j)){ if(l<0)l=i; r=i } return l<0?null:[l,r] };
  while(y0<h&&!fila(y0))y0++; while(y1>y0&&!fila(y1))y1--;
  let F=[]; for(let k=0;k<=FI;k++){ const j=Math.round(y0+(y1-y0)*k/FI); F.push(fila(j)||F.at(-1)) }
  F=F.map((_,k)=>{ const s=F.slice(Math.max(0,k-1),k+2), m=i=>s.map(v=>v[i]).sort((a,b)=>a-b)[s.length>>1]; return [m(0),m(1)] });
  const alto=y1-y0, W=Math.max(...F.map(f=>f[1]-f[0]))/alto, [n,dr]=PERF[id]||[6,.4], X0=(Math.min(...F.map(f=>f[0]))+Math.max(...F.map(f=>f[1])))/2;
  const pot=(v,q)=>Math.sign(v)*Math.pow(Math.abs(v),q), v=[], ix=[], filas=FI+3;
  const an=k=>{ const f=F[Math.max(0,Math.min(FI,k))]; const hw=(f[1]-f[0])/2/alto*.985; return [hw,Math.min(hw*(n>4?.96:1),W*dr/2*(1-.0*k)),((f[0]+f[1])/2-X0)/alto] };
  for(let r=0;r<filas;r++){ const k=Math.max(0,Math.min(FI,r-1)), tapa=r===0||r===filas-1; let [hw,hd,cx]=an(k); const y=.5-k/FI, [a1,b1]=an(k-1), [a2,b2]=an(k+1), dy=2/FI; if(tapa){hw*=.001;hd*=.001}
    const cuad=Math.min(1,hd/(W*dr/2)), m=n>4&&cuad<.98?3.2:n;
    for(let i=0;i<=N;i++){ const a=i/N*TAU, cx1=Math.sin(a), cz=Math.cos(a), px=pot(cx1,2/m)*hw, pz=pot(cz,2/m)*hd;
      let nx=pot(cx1,2-2/m)/Math.max(hw,.001), nz=pot(cz,2-2/m)/Math.max(hd,.001), l=Math.hypot(nx,nz)||1; nx/=l;nz/=l; let ny=tapa?(r?-6:6):Math.max(-3,Math.min(3,((hd<hw*.9?(b2-b1)*Math.abs(nz)+(a2-a1)*Math.abs(nx):(a2-a1))/dy)));
      const q=Math.hypot(1,ny); 
      const u0=(cx+px)*alto+X0;
      v.push(cx+px,y,pz,nx/q,ny/q,nz/q,Math.max(.002,Math.min(.998,(u0+.5)/w)),(y0+(y1-y0)*Math.min(.994,Math.max(.006,k/FI))+.5)/h,.5+.5*px/Math.max(hw,.001),(cx*alto+X0+.5)/w,pz/Math.max(hd,.001)) } }
  for(let r=0;r<filas-1;r++)for(let i=0;i<N;i++){ const a=r*(N+1)+i,b=a+N+1; ix.push(a,b,a+1,a+1,b,b+1) }
  // canto: el color de cada fila cerca del borde (mediana, así no se cuelan letras), nítido en vertical
  const fi0=svg||FILO.has(id)?.012:.05, fi1=svg||FILO.has(id)?.04:.2, LW=16, LH=Math.min(700,alto), lat=new Uint8Array(LW*LH*4), Lu=[]; for(let r=0;r<LH;r++){ const j=y0+Math.min(alto,Math.round(r/(LH-1)*alto)), f=fila(j), par=[]; for(const la of [0,1]){ const q=[]; if(f){ const an=f[1]-f[0]; for(let i=0;i<24;i++){ const X=Math.round(la?f[1]-an*(fi0+fi1*i/23):f[0]+an*(fi0+fi1*i/23)), o=(j*w+X)*4; if(D[o+3]>225) q.push([D[o]*.3+D[o+1]*.59+D[o+2]*.11,D[o],D[o+1],D[o+2]]) } } q.sort((a,b)=>a[0]-b[0]); par.push(q.length?q[q.length>>1].slice(1):(Lu.at(-1)?.[la]||[40,40,40])) } Lu.push(par) }
  // mediana en vertical: quita rayas y dibujo, conserva el escalón entre tapón, cuello y cuerpo
  const V=n>2.2?Math.round(LH*.032):3, lu=c=>c[0]*.3+c[1]*.59+c[2]*.11, Lm=Lu.map((_,r)=>[0,1].map(k=>{ const q=[]; for(let d=-V;d<=V;d++) q.push(Lu[Math.max(0,Math.min(LH-1,r+d))][k]); return q.sort((a,b)=>lu(a)-lu(b))[V] }));
  for(let r=0;r<LH;r++) for(let i=0;i<LW;i++){ const t=i/(LW-1), o=(r*LW+i)*4; for(let k=0;k<3;k++){ let v=0,z=0; for(let d=-2;d<=2;d++){ const p=Lm[Math.max(0,Math.min(LH-1,r+d))]; v+=p[0][k]*(1-t)+p[1][k]*t; z++ } lat[o+k]=v/z } lat[o+3]=255 }
  const tl=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tl); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,LW,LH,0,gl.RGBA,gl.UNSIGNED_BYTE,lat); for(const [k,z] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,z);
  const vb=gl.createBuffer(), ib=gl.createBuffer(), tx=gl.createTexture(); gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D,tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c); gl.generateMipmap(gl.TEXTURE_2D); for(const [k,z] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,z);
  const an2=gl.getExtension('EXT_texture_filter_anisotropic'); if(an2) gl.texParameterf(gl.TEXTURE_2D,an2.TEXTURE_MAX_ANISOTROPY_EXT,8);
  const m={vb,ib,tx,tl,ya:y0/h,yb:(y1-y0)/h,caja:n>4?1:0,lado:{khamrah:-1,ateeq:1}[id]||0,dos:id==='odyssey-mandarin-sky-elixir'?0:1,n:ix.length,W:Math.max(W,W*dr),w,h}; cache.set(id,{url,m});
  if(cache.size>5){ const [k,o]=cache.entries().next().value; if(k!==id&&o.m!==act?.m){ gl.deleteBuffer(o.m.vb);gl.deleteBuffer(o.m.ib);gl.deleteTexture(o.m.tx);gl.deleteTexture(o.m.tl);cache.delete(k) } }
  return m }
const ss=(a,b,x)=>{ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x) }, sal=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3.2), mz=(a,b,t)=>a+(b-a)*t;
/* Planos. yaw/pitch en radianes, z = acercamiento (1 = plano general), y = altura a la que mira */
const BASE={roll:0,blur:0,rim:1,sat:1,papel:0,tinta:-1,tal:1,casa:1,mesa:1,polvo:1,llave:0};
// 1) a oscuras: gira inclinado, entra desenfocado, la luz le recorre las caras y se apaga
const oscuro=(v,z,y)=>t=>({...BASE,yaw:v*(-2.5+t*3.1),pit:.02,roll:v*mz(.10,.17,t),z:z*mz(.94,1.1,t),y,l:.0,blur:ss(.38,.05,t)+ss(.76,1,t)*.9,llave:ss(0,.3,t)*ss(1,.8,t),casa:0,mesa:0,rim:.9*ss(0,.2,t)*ss(1,.82,t),sat:1});
// 2) corte a claro: de frente, la cámara empuja despacio y la tinta crece detrás
const claro=t=>({...BASE,yaw:mz(-.10,.07,t),pit:.0,z:mz(.94,1.04,t),y:0,l:1,papel:1,tinta:.05+1.15*(1-Math.pow(1-t,1.5)),casa:0,mesa:0,rim:.75,polvo:0});
// 3) la tinta lo cubre todo y el frasco queda en su sitio, ya a oscuras
const cubre=v=>t=>{ const e=ss(.12,1,t); return {...BASE,yaw:mz(.07,.32*v,e),pit:mz(0,.09,e),z:mz(1.04,1,e),y:0,l:mz(1,.92,Math.sin(t*Math.PI)),papel:1,tal:ss(1,.52,t),tinta:1.2+Math.pow(t,1.5)*8.5,casa:e,mesa:ss(.45,.95,t),rim:.75+.25*t,polvo:ss(.5,1,t)} };
const PLANOS={
 ficha:v=>[[1.75,oscuro(v,2,.16)],[1.55,claro],[1.15,cubre(v)]],
 corta:v=>[[1.35,claro],[1.05,cubre(v)]],
 intro:v=>[[1.8,oscuro(v,2.5,.26)],[1.7,oscuro(-v,1.8,-.02)],[2,claro],[1.25,cubre(v)]],
 breve:v=>[[1.7,t=>{ const e=sal(t); return {...BASE,yaw:v*(-3.6+e*3.6),pit:.09,z:mz(1.5,1,e),y:mz(.1,0,e),l:ss(.1,.75,t),blur:ss(.55,.05,t)*.8} }]]};
function dibuja(){ const s=act; if(!s||!gl||(!s.m&&!s.solo)) return; const pa=cv.parentElement; if(!pa) return; const w=cv.clientWidth,h=cv.clientHeight; if(!w||!h) return; const e=Math.min(2,devicePixelRatio||1,Math.sqrt(1.3e6/(w*h))), pw=Math.round(w*e), ph=Math.round(h*e); if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
  const c=s.c, asp=w/h, A=s.color; gl.activeTexture(gl.TEXTURE0);
  if(s.solo){ if(s.campo!==pw+'x'+ph){ s.campo=pw+'x'+ph; campo(asp,s.solo.x,s.solo.y,s.solo.w,s.solo.h,0,s.sem,pw,ph) } gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,pw,ph); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); pintaTinta(A,A,s.color2,c.tinta,0,c.tal,1,s.solo.x); return }
  // encuadre: pantalla completa (casa 0) o el hueco del frasco en la página (casa 1)
  const cine=pa.id==='cine'; let cabe=Math.min(s.al,.80*asp/s.m.W), k=1, ox=0, oy=s.ey, sx=1/asp;
  if(cine){ const f=s.hueco, q=c.casa, fa=f.w/f.h, c0=Math.min(.47,.60*asp/s.m.W), c1=Math.min(s.al,.80*fa/s.m.W); cabe=mz(c0,c1,q); k=mz(1,f.h/h,q); ox=mz(0,(f.x+f.w/2)/w*2-1,q); oy=mz(.03,1-(f.y+f.h*(1-s.ey)/2)/h*2,q); pa.style.background=c.papel?'transparent':'#000' }
  const D=FOC/(cabe*c.z), C=[c.yaw,c.pit,D+.35,c.y], K=[FOC*2*sx*k,FOC*2*k,ox/(FOC*2*sx*k),oy/(FOC*2*k)];
  if(c.tinta>=0){ const cl=[pw,ph,cine].join(); if(s.campo!==cl){ s.campo=cl; campo(asp,ox,oy,s.m.W*.5*cabe*2*k*.92,cabe*k,s.var,s.sem,pw,ph) } }
  const bl=c.blur>.03; if(bl) lienzo(fe,pw,ph,false,true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,bl?fe.f:null);
  gl.viewport(0,0,pw,ph); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
  const u=(p)=>{ gl.useProgram(p.p); gl.uniform4fv(p.u('C'),C); gl.uniform4fv(p.u('K'),K); gl.uniform3fv(p.u('A'),A); gl.uniform1f(p.u('L'),c.l) };
  if(c.tinta>=0) pintaTinta(s.papel,s.ti[0],s.ti[1],c.tinta,c.papel,c.tal,0,0);
  if(c.mesa>0){ u(pf); gl.uniform1f(pf.u('L'),c.l*c.mesa); gl.uniform4f(pf.u('G'),ox,oy+.05*k,Math.min(1.15,cabe*1.05/asp*k),cabe*1.15*k); quad() }
  const malla=esp=>{ u(pm); for(const [n,v] of Object.entries({esp,Ro:c.roll,Rim:c.rim,Sat:c.sat})) gl.uniform1f(pm.u(n),v); const co=Math.cos(c.yaw); gl.uniform1f(pm.u('F'),Math.sign(co)*ss(.80,.97,Math.abs(co))); gl.uniform1f(pm.u('Dos'),s.m.dos); gl.uniform1f(pm.u('Caja'),s.m.caja); gl.uniform1f(pm.u('Lad'),s.m.lado); gl.uniform2f(pm.u('Y'),s.m.ya,s.m.yb); gl.uniform1i(pm.u('S'),1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,s.m.tl); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,s.m.tx); gl.bindBuffer(gl.ARRAY_BUFFER,s.m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,s.m.ib); [[3,0],[3,12],[2,24],[3,32]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o)}); gl.uniform1f(pm.u('Lv'),c.llave); gl.drawElements(gl.TRIANGLES,s.m.n,gl.UNSIGNED_SHORT,0) };
  gl.enable(gl.DEPTH_TEST); if(c.mesa>0&&c.pit>0){ gl.depthMask(false); u(pg); gl.uniform1f(pg.u('L'),c.l); gl.uniform1f(pg.u('R'),Math.max(.62,s.m.W*.95)); gl.uniform1f(pg.u('Al'),c.mesa); quad(); gl.depthMask(true); if(c.mesa>.6) malla(1); gl.clear(gl.DEPTH_BUFFER_BIT) }
  malla(0);
  if(c.polvo>0){ gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER,polvo); for(let i=1;i<4;i++) gl.disableVertexAttribArray(i); gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0); u(pd); gl.uniform1f(pd.u('T'),s.t); gl.uniform1f(pd.u('px'),ph*k*c.polvo); gl.drawArrays(gl.POINTS,0,90); gl.depthMask(true) }
  gl.disable(gl.DEPTH_TEST);
  if(c.llave>0){ const b=Math.pow(Math.max(0,Math.cos(c.yaw*2.2+.9)),14)*c.llave*(1-Math.min(1,c.blur)); if(b>.02){ const X=s.m.W*.12*Math.cos(c.yaw), Y=.44-c.y, R=c.roll, cr=Math.cos(R), sr=Math.sin(R), d=C[2]; gl.blendFunc(gl.ONE,gl.ONE); gl.useProgram(pe.p); gl.uniform4f(pe.u('G'),((X*cr-Y*sr)/d+K[2])*K[0],((X*sr+Y*cr)/d+K[3])*K[1],.34/asp,.34); gl.uniform1f(pe.u('L'),b*1.25); quad(); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA) } }
  if(bl){ gl.bindTexture(gl.TEXTURE_2D,fe.t); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND); gl.useProgram(pb.p); gl.uniform2f(pb.u('px'),1/pw,1/ph); gl.uniform1f(pb.u('R'),Math.max(1,c.blur*ph*.022)); quad() } }
function paso(t){ raf=0; const s=act; if(!s||!cv.isConnected) return; const dt=Math.min(.05,(t-ult)/1000||.016); ult=t; s.t+=dt;
  if(s.solo){ const k=s.t/2.6; if(k>=1){ act=null; cv.remove(); return } Object.assign(s.c,{tinta:1.25*(1-Math.pow(1-Math.min(1,k),2)),tal:ss(1,.45,k)}); dibuja(); return arranca() }
  if(s.m){ const c=s.c;
    if(s.sal){ s.sal.t+=dt; const k=Math.min(1,s.sal.t/s.sal.d), e=k*k; c.yaw=s.sal.c.yaw+e*2.2; c.z=s.sal.c.z*(1+e*.55); c.roll=e*.12; c.blur=ss(.2,1,k); c.l=s.sal.c.l*(1-ss(.1,.85,k)); c.rim=1-ss(.5,1,k); c.mesa=1-ss(0,.6,k) }
    else if(s.plan){ s.pt+=dt; let a=s.pt, i=0; while(i<s.plan.length&&a>s.plan[i][0]) a-=s.plan[i++][0]; if(i<s.plan.length) Object.assign(c,s.plan[i][1](a/s.plan[i][0])); else { Object.assign(c,s.plan.at(-1)[1](1),{tinta:-1,papel:0}); c.yaw%=TAU; s.plan=null; s.dada=s.t; const f=s.fin; s.fin=null; f?.() } }
    else if(!s.mano){ // órbita continua: despacio de frente, más rápida por detrás
      if(Math.abs(s.vel)>.02){ c.yaw+=s.vel*dt; s.vel*=Math.exp(-2.2*dt) } s.arr=Math.min(1,s.arr+dt*.7); const co=Math.cos(c.yaw); c.yaw+=(s.m.dos?1.25-1.0*Math.cos(2*c.yaw):1.05-.78*co+.5*(1-co*co))*s.arr*dt; const g=s.t-s.dada; c.pit+=(.09+.05*Math.sin(g*.42)-c.pit)*dt*1.5; c.z+=(1+.045*(1-Math.cos(g*.42))-c.z)*dt*1.5; c.l+=(1-c.l)*dt*3; c.y+=(0-c.y)*dt*3 }
    if(s.brote>=0&&!s.plan){ s.brote+=dt; c.papel=0; c.tinta=1.05*(1-Math.pow(1-Math.min(1,s.brote/2.2),2)); c.tal=.8*ss(2.2,1.1,s.brote); if(s.brote>2.2){ s.brote=-1; c.tinta=-1 } }
    dibuja() }
  arranca() }
const arranca=()=>{ if(!raf&&act&&visible&&cv.isConnected) raf=requestAnimationFrame(paso) };
const rgb=c=>{ const x=document.createElement('canvas').getContext('2d'); x.fillStyle=c; x.fillRect(0,0,1,1); return [...x.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255) };
return {
  get id(){return act?.id}, get activo(){return !!act&&cv?.isConnected}, puede:()=>monta(),
  /* coloca el frasco en el elemento; plano = nombre de la secuencia o null para seguir como estaba */
  pon(el,id,url,color,plano,{al=.74,ey=.06,fin,hueco,tintas}={}){ if(!monta()) return false; el.classList.add('gl'); el.prepend(cv);
    const n=[...id].reduce((a,x)=>(a*31+x.charCodeAt(0))%9973,7), v=n%2?1:-1, plan=plano?PLANOS[plano](v):null;
    if(act&&act.id===id&&!act.sal&&act.m&&act.url===url){ Object.assign(act,{al,ey,campo:null}); if(hueco) act.hueco=hueco; if(plan) Object.assign(act,{plan,pt:0,fin}); else act.c.casa=1; dibuja(); arranca(); return true }
    const q=rgb(color), s=act={id,url,al,ey,fin,hueco,color:q,papel:[.004,.005,.007],ti:(tintas||[color,color]).map(rgb),m:null,t:0,vel:0,arr:0,dada:0,mano:false,plan,pt:0,sal:null,var:n%3,sem:n%89,brote:-1,campo:null,c:{...BASE,yaw:0,pit:.09,z:1,y:0,l:1}};
    if(cv.width){ gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT) }
    modelo(id,url).then(m=>{ if(act===s){ s.m=m; ult=performance.now(); arranca() } }).catch(()=>{ if(act===s){ el.classList.remove('gl'); cv.remove(); act=null; fin?.() } }); return true },
  sale(d=.55){ if(!act?.m||!cv.isConnected||!visible) return false; act.plan=null; act.brote=-1; act.c.tinta=-1; act.c.papel=0; act.sal={t:0,d,c:{...act.c}}; arranca(); return true },
  /* mancha de tinta tenue detrás del frasco, sin salir de su escena */
  brota(){ if(!act?.m||act.plan||act.sal) return; act.campo=null; act.brote=0; arranca() },
  /* dos tintas que se encuentran, detrás de las tarjetas */
  dosTintas(el,c1,c2,x,y,w,h){ if(!monta()) return false; el.prepend(cv); act={solo:{x,y,w,h},color:rgb(c1),color2:rgb(c2),sem:Math.random()*80,t:0,c:{tinta:0,tal:1}}; visible=true; ult=performance.now(); arranca(); return true },
  coge(){ if(act){act.mano=true;act.plan=null;act.vel=0;act.arr=0; act.c.l=Math.max(act.c.l,.9)} },
  gira(dx,dy){ if(act?.mano){ act.c.yaw+=dx*.011; act.vel=dx*.011*60*.35; act.c.pit=Math.max(.01,Math.min(.55,act.c.pit+dy*.004)) } },
  suelta(){ if(act){act.mano=false;act.dada=act.t} },
  salta(){ if(act?.plan) act.pt=1e3 }, _ir(t){ if(act) act.pt=t }, _c:()=>act?.c, _ok:i=>act?.id===i&&!!act.m, _pon(c){ if(act){act.plan=null;act.mano=true;Object.assign(act.c,c);dibuja()} }
}})();
