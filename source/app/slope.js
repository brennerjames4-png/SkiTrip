// ---------- slope overlay (Advanced Plus): slope angle and aspect from real terrain, bulletin aspects highlighted ----------
// Inlined by pipeline/assemble.py at /*__SLOPE__*/ (template.html, before plan.js and ui.js, so they can use it as they
// start), so it shares the map's scope (RG, REG, scene, tg, THREE, invalidate, $). Data: regions/<slug>/slope.json from pipeline/slope_grid.py (optional, under the catalogue's
// "extra" list; areas.js loads it as RG.slope). No file, or a broken one: available() is false and nothing else changes.
// Plan §2B (map overlay) and §7: information only. It shows how steep the ground is and which way it faces; it says
// nothing about the snow, never calls a slope safe, draws no lines or routes, and is off until something calls set(true)
// (the Advanced Plus brief's toggle; nothing here turns it on by itself).
// API (window.SlopeOverlay):
//   available()   true when this area has a slope file that decodes
//   set(on)       show / hide (off by default; drawing costs nothing while off: the mesh is built on first show)
//   flag(list)    list = [{aspects:['N','NE',...], lower: metres|null, upper: metres|null}]: hatch the cells whose aspect is
//                 listed and whose real-terrain height is within [lower, upper]; [] clears. Returns the number of cells.
//   isOn(), info(), cellAt(x, z)   for the brief, tests and the dev view
const SlopeOverlay=window.SlopeOverlay=(()=>{
 const ASP=['N','NE','E','SE','S','SW','W','NW'],NODATA=255;
 // band colours (0: under 30°, no tint) and how strongly they show on the snow
 const BAND=[[0,0,0,0],[242,197,0,.58],[240,120,0,.64],[200,16,46,.68]],HATCH='#1a237e';
 const LABEL=['<30°','30–35°','35–40°','>40°'];
 const S=RG&&RG.slope;let G=null,tried=false,on=false,flags=[],mask=null,nFlag=0,mesh=null,colT=null,flagT=null,lg=null;
 const b64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
 // decode once, on first use: header checks, run-length cells, block heights
 function grid(){if(tried)return G;tried=true;try{
   if(!S||S.format!==1||S.enc!=='rle1'||!(S.cell>0)||!Number.isInteger(S.nx)||!Number.isInteger(S.nz)||S.nx<1||S.nz<1||S.nx*S.nz>4e6||typeof S.cells!=='string')return null;
   const r=b64(S.cells),n=S.nx*S.nz,c=new Uint8Array(n);let k=0;
   for(let i=0;i+1<r.length;i+=2){const m=r[i]+1,v=r[i+1];if(k+m>n)return null;c.fill(v,k,k+m);k+=m}
   if(k!==n)return null;
   const h=S.h||{},B=h.block|0;let H=null;
   if(B>0&&h.enc==='u16le'&&typeof h.data==='string'){const u=b64(h.data);if(u.length===h.nx*h.nz*2)H=new Uint16Array(u.buffer,u.byteOffset,h.nx*h.nz)}
   G={nx:S.nx,nz:S.nz,cell:S.cell,x0:S.x0,z0:S.z0,c,H,B,hx:h.nx|0,hz:h.nz|0,hc:null}}catch(e){G=null}return G}
 // real-terrain height of a cell: bilinear between block centres (a missing neighbour falls back to the cell's own block)
 function cellH(i,j){const g=G;if(!g.H)return null;const B=g.B,fx=(i+.5)/B-.5,fy=(j+.5)/B-.5,i0=Math.floor(fx),j0=Math.floor(fy),tx=fx-i0,ty=fy-j0;
  const at=(a,b)=>a<0||b<0||a>=g.hx||b>=g.hz?0:g.H[b*g.hx+a];const own=at(Math.floor(i/B),Math.floor(j/B));
  const q=[at(i0,j0),at(i0+1,j0),at(i0,j0+1),at(i0+1,j0+1)];if(q.some(v=>!v))return own||null;
  return q[0]*(1-tx)*(1-ty)+q[1]*tx*(1-ty)+q[2]*(1-tx)*ty+q[3]*tx*ty}
 function heights(){const g=G;if(g.hc)return g.hc;const o=new Float32Array(g.nx*g.nz).fill(NaN);
  for(let j=0;j<g.nz;j++)for(let i=0;i<g.nx;i++){const k=j*g.nx+i;if(g.c[k]!==NODATA){const h=cellH(i,j);if(h!=null)o[k]=h}}return g.hc=o}
 const num=v=>v==null||v===''?null:Number.isFinite(+v)?+v:null;
 // the flag list, checked: unknown aspects and bad numbers are dropped, an entry with no known aspect is ignored
 function clean(list){if(!Array.isArray(list))return[];return list.map(e=>e&&typeof e==='object'?{aspects:(Array.isArray(e.aspects)?e.aspects:[]).map(a=>String(a).toUpperCase().trim()).filter(a=>ASP.includes(a)),lower:num(e.lower),upper:num(e.upper)}:null).filter(e=>e&&e.aspects.length)}
 function computeMask(){const g=G,m=new Uint8Array(g.nx*g.nz);let n=0;if(!flags.length){mask=m;nFlag=0;return}
  const H=heights(),F=flags.map(e=>({a:e.aspects.map(x=>ASP.indexOf(x)),lo:e.lower==null?-Infinity:e.lower,hi:e.upper==null?Infinity:e.upper}));
  for(let k=0;k<m.length;k++){const v=g.c[k];if(v===NODATA)continue;const a=v%9;if(a===8)continue;const h=H[k];
   for(const f of F)if(f.a.includes(a)&&(Number.isFinite(h)?h>=f.lo&&h<=f.hi:f.lo===-Infinity&&f.hi===Infinity)){m[k]=1;n++;break}}
  mask=m;nFlag=n}
 // ---- drawing: one extra mesh on the terrain's own geometry, coloured in the shader from two small textures ----
 function build(){const g=G,n=g.nx*g.nz,col=new Uint8Array(n*4);
  for(let k=0;k<n;k++){const v=g.c[k];if(v===NODATA)continue;const b=BAND[(v/9)|0];if(!b||!b[3])continue;   // premultiplied
   col[k*4]=b[0]*b[3];col[k*4+1]=b[1]*b[3];col[k*4+2]=b[2]*b[3];col[k*4+3]=255*b[3]}
  const mk=d=>{const t=new THREE.DataTexture(d,g.nx,g.nz,THREE.RGBAFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
  colT=mk(col);flagT=mk(new Uint8Array(n*4));
  const U={uC:{value:colT},uF:{value:flagT},uO:{value:new THREE.Vector2(g.x0,g.z0)},uS:{value:new THREE.Vector2(1/(g.nx*g.cell),1/(g.nz*g.cell))},
   uH:{value:new THREE.Color(HATCH)},uP:{value:1}};
  const mat=new THREE.ShaderMaterial({uniforms:U,transparent:true,premultipliedAlpha:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fog:false,
   vertexShader:'varying vec2 vXZ;void main(){vec4 w=modelMatrix*vec4(position,1.);vXZ=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`uniform sampler2D uC,uF;uniform vec2 uO,uS;uniform vec3 uH;uniform float uP;varying vec2 vXZ;
void main(){vec2 t=(vXZ-uO)*uS;if(t.x<0.||t.y<0.||t.x>1.||t.y>1.)discard;vec4 c=texture2D(uC,t);float f=texture2D(uF,t).r;
 if(f>.5){float s=fract((gl_FragCoord.x+gl_FragCoord.y)/(9.*uP));vec4 h=s<.42?vec4(uH*.85,.85):vec4(vec3(1.)*.28,.28);c=h+c*(1.-h.a);}
 if(c.a<.004)discard;gl_FragColor=c;}`});
  mesh=new THREE.Mesh(tg,mat);mesh.renderOrder=1;mesh.frustumCulled=false;mesh.visible=false;
  mesh.onBeforeRender=r=>{U.uP.value=r.getPixelRatio()};scene.add(mesh);upload()}
 function upload(){if(!flagT)return;const d=flagT.image.data;d.fill(0);if(mask)for(let k=0;k<mask.length;k++)if(mask[k])d[k*4]=d[k*4+3]=255;flagT.needsUpdate=true}
 // ---- legend (shown with the overlay) ----
 function srcLine(){const m=(S.sources||{})[S.src]||{};return(S.approx?'Approximate. ':'')+'Steepness from '+(m.name||S.src)+(m.res?', '+m.res:'')+'. Terrain only: it does not show snow conditions.'}
 function legend(){if(!lg){const css=document.createElement('style');css.textContent=`#slopeLg{position:fixed;left:8px;bottom:calc(var(--safeB,0px) + 96px);z-index:40;max-width:min(300px,calc(100vw - 16px));background:var(--surf,rgba(255,255,255,.94));color:var(--ink,#14202b);border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,.22);font:12px/1.35 system-ui,sans-serif;padding:7px 9px;pointer-events:none}
#slopeLg b{display:block;font-size:12px;margin-bottom:3px}#slopeLg .r{display:flex;flex-wrap:wrap;gap:4px 10px}#slopeLg .r span{white-space:nowrap}#slopeLg i{display:inline-block;width:13px;height:13px;border-radius:3px;vertical-align:-2px;margin-right:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
#slopeLg .fl{margin-top:4px}#slopeLg .fl i{background:repeating-linear-gradient(135deg,${HATCH} 0 3px,#fff 3px 6px)}#slopeLg small{display:block;margin-top:4px;color:var(--mut,#5b6773);font-size:11px}`;document.head.appendChild(css);
   lg=document.createElement('div');lg.id='slopeLg';lg.setAttribute('role','note');document.body.appendChild(lg)}
  const sw=b=>{const c=BAND[b];return c[3]?`rgba(${c[0]},${c[1]},${c[2]},${Math.min(1,c[3]+.2)})`:'transparent'};
  lg.innerHTML=`<b>Slope angle</b><div class="r">${LABEL.map((t,b)=>`<span><i style="background:${sw(b)}"></i>${t}</span>`).join('')}</div>`+
   (nFlag?`<div class="fl"><i></i>Aspects/elevations flagged in today's bulletin</div>`:'')+`<small></small>`;
  lg.querySelector('small').textContent=srcLine();lg.style.display=on?'':'none'}
 function set(v){v=!!v;if(v&&!grid())return false;on=v;if(on&&!mesh)build();if(mesh)mesh.visible=on;if(on||lg)legend();if(typeof invalidate==='function')invalidate();return on}
 function flag(list){if(!grid())return 0;flags=clean(list);computeMask();upload();if(lg)legend();if(on&&typeof invalidate==='function')invalidate();return nFlag}
 function cellAt(x,z){const g=grid();if(!g)return null;const i=Math.floor((x-g.x0)/g.cell),j=Math.floor((z-g.z0)/g.cell);if(i<0||j<0||i>=g.nx||j>=g.nz)return null;
  const v=g.c[j*g.nx+i];if(v===NODATA)return null;const a=v%9;return{band:(v/9)|0,label:LABEL[(v/9)|0],aspect:a===8?null:ASP[a],h:g.H?Math.round(cellH(i,j)):null,flagged:!!(mask&&mask[j*g.nx+i])}}
 function info(){const g=grid();return g?{nx:g.nx,nz:g.nz,cell:g.cell,x0:g.x0,z0:g.z0,src:S.src,approx:!!S.approx,flagged:nFlag}:null}
 // attribution: the terrain source, once (run facts often credit the same one already)
 if(grid()){try{const s=$('hSmall'),t=Object.values(S.sources||{}).map(m=>m&&m.attribution).filter(a=>a&&!s.textContent.includes(a));if(t.length)s.textContent+=` Slope overlay: ${t.join('; ')}.`}catch(e){}}
 // dev view (?dev=1): buttons to try the overlay and a sample flag list without the Advanced Plus brief
 if(/[?&]dev=1\b/.test(location.search)&&grid()){try{const w=document.createElement('div');w.id='slopeDev';
   w.style.cssText='position:fixed;left:8px;bottom:calc(var(--safeB,0px) + 44px);z-index:59;display:flex;gap:6px';
   const btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='font:700 12px system-ui;padding:6px 10px;border-radius:14px;border:0;background:#14202b;color:#fff';b.onclick=()=>f(b);w.appendChild(b);return b};
   // S4 (Verifier): ?dev=1 also works on the public site, so the overlay button goes through the same gate as the brief's toggle
   // (Advanced Plus + rules accepted + a current, rated bulletin at 1–3; Conditions turns it off again when that stops)
   btn('Slope overlay',b=>{const C=window.Conditions;if(!C||typeof C.toggleOverlay!=='function')return;C.toggleOverlay();
    if(!C.overlayOn()&&typeof showToast==='function')showToast('Slope overlay: only with Advanced Plus, the rules accepted and a current bulletin at danger 1–3');
    b.style.background=C.overlayOn()?'#c2410c':'#14202b'});
   // sample flags (not from a bulletin): only on a local dev host, never on the website or in the app
   if(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname))btn('Flag N/NE/E >2400 m',b=>{const f=!nFlag;flag(f?[{aspects:['N','NE','E'],lower:2400,upper:null}]:[]);b.style.background=nFlag?'#1a237e':'#14202b'});
   document.body.appendChild(w)}catch(e){}}
 return{available:()=>!!grid(),set,flag,isOn:()=>on,info,cellAt}})();
