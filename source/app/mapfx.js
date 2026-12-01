// ---------- map effects: official run lengths, direction arrows, route focus ----------
// Inlined into template.html by pipeline/assemble.py (placeholder /*__FX__*/), sharing the map's scope.

// Official piste lengths (metres) from the ski area's own piste map table (ski.it "Ski_Map_Skiarea.pdf", 2026/27),
// keyed by official run number, with the printed name so a number is only trusted when the names agree.
const RUN_LEN_OFFICIAL={1:["Nera Folgarida",1850],2:["Azzurra",3000],3:["Belvedere",3000],4:["Spolverino",1600],5:["Provetti",1300],6:["Malghetto",1800],7:["Panoramica",1500],8:["Brenzi",1200],9:["Delle Rocce",1500],10:["Malghette",2000],11:["Orso Bruno",2200],12:["Busa Del Vigo",1400],13:["Skiweg Brenzi",170],14:["Malghet Aut",350],16:["Mastellina",1100],18:["Skiweg Malghet Aut",1800],20:["Doss Della Pesa",1700],21:["Doss Della Pesa Facile",500],22:["Sghirlat",700],23:["Panciana",2500],24:["Skiweg Panciana",500],25:["Orti",700],26:["Nera Marilleva",1800],27:["Biancaneve",320],28:["Skiweg Albarè",600],29:["Ometto 1",1020],30:["Ometto 2",992],31:["Campo Primi Passi",220],32:["Mastellissima",3100],33:["Stadio Slalom Ill.",400],34:["Bamby",400],35:["Skiweg Orti",1100],36:["Skiweg Mastellissima",2650],37:["Little Grizzly",810],38:["Snowpark Marilleva",200],39:["Skiweg Malghetto",305],45:["Genziana",1780],46:["Genziana Bassa",970],47:["Variante Genziana",540],48:["Fiocco Di Neve",1480],49:["Zeledria",1310],50:["Pradalago Facile",3740],51:["Larici",570],52:["Pradalago Provetti",1150],53:["Pradalago Diretta",1500],54:["Malga Zeledria-Fortini",1360],55:["Belvedere",1160],56:["Skiweg Campiglio",2200],57:["Amazzonia",1600],60:["Graffer",4830],61:["Corna Rossa",1760],62:["Ursus Snowpark",1200],63:["Cima Grostè",1550],64:["Lame",1020],65:["Vagliana",1150],66:["Pozza Vecia",3250],70:["Spinale Direttissima",2400],71:["Boch",1350],72:["Variante Boch",460],73:["Spinale Diretta",3500],74:["Nube D’Oro",1200],75:["Variante Marchi",550],76:["Nube D’Argento",1280],77:["Fortini",640],78:["Skiweg Fortini",890],79:["Grotte",1250],80:["Gendarme",760],81:["Montagnoli",300],85:["5 Laghi",3620],86:["5 Laghi Variante 1",440],87:["Canalino 5 Laghi",120],88:["F.I.S. 3-Tre",2360],89:["Nambino",1800],90:["Pancugolo",490],91:["Miramonti",610],92:["Skiweg Patascoss",150],93:["Centenario",550],94:["Patascoss",460],100:["Tulot",2600],101:["Rododendro",3100],102:["Competition",1300],103:["Grual Nera",600],104:["Grual Rossa",2100],105:["Valagola",1200],106:["Mandrel",500],107:["Cioca 1",1800],108:["Cioca 2",1700],109:["Fossadei",1900],110:["Campo Pra’ Rodont",200],111:["Clump",700],112:["Brenta",1500],113:["Variante Rododendro-Cioca2",300],114:["Skiweg Fossadei-Rododendro",200],115:["Variante Rododendro-Fossadei",300],116:["Brenta Snowpark",400],117:["Variante Tulot",800],118:["Skiweg Fossadei-Cioca2",200],119:["Campo Primi Passi",180]};
const _tok=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[.’']/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>1&&!/^(campo|skiweg|variante|pista|ill|\d+)$/.test(w));
function namesAgree(a,b){const A=_tok(a),Bt=_tok(b);if(!A.length||!Bt.length)return _tok(a).join()===_tok(b).join();const hit=A.filter(w=>Bt.some(v=>v.startsWith(w)||w.startsWith(v))).length;return hit/Math.max(A.length,Bt.length)>=.5}
const _offByName=new Map();Object.entries(RUN_LEN_OFFICIAL).forEach(([n,[nm,L]])=>{const k=_tok(nm).join(' ');_offByName.set(k,_offByName.has(k)?null:L)});
// {m, official}: the resort's printed length when there is one, else the on-slope model length.
function runLenInfo(o){const r=o.r,f=r.no&&RUN_LEN_OFFICIAL[r.no];if(f&&namesAgree(f[0],r.n))return{m:f[1],official:true};
 if(!r.no&&r.n){const L=_offByName.get(_tok(r.n).join(' '));if(L)return{m:L,official:true}}return{m:runLen(o),official:false}}
const fmtRunLen=o=>{const i=runLenInfo(o);return(i.official?'':'≈ ')+fmtLen(i.m)};

// Direction arrows: small, thin chevrons in a darker shade of the run's colour (visible on snow, still subtle) riding on the run ribbons, with detail that grows as you zoom in.
// Level 0: one per run piece (middle distance). Level 1: extra spacing on longer pieces (closer). Level 2: extras where
// runs bunch together at junctions (close up). Route arrows (while directions show) are a little stronger.
const runArrows=(()=>{const cell=60,grid=new Map(),key=(x,z)=>Math.floor(x/cell)+','+Math.floor(z/cell);
 runs.forEach((o,ri)=>o.sp.forEach(p=>{const k=key(p.x,p.z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(ri)}));
 const busy=(p,ri)=>{const cx=Math.floor(p.x/cell),cz=Math.floor(p.z/cell);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const a=grid.get((cx+dx)+','+(cz+dz));if(a&&a.some(r=>r!==ri))return true}return false};
 const items=[];
 runs.forEach((o,ri)=>{const sp=o.sp,n=sp.length;if(n<3)return;const cum=[0];for(let i=1;i<n;i++)cum.push(cum[i-1]+Math.hypot(sp[i].x-sp[i-1].x,sp[i].z-sp[i-1].z));const L=cum[n-1];if(L<50)return;
  const at=[],place=(d,lvl,gap)=>{if(at.some(a=>Math.abs(a.d-d)<gap))return;at.push({d,lvl})};
  place(L/2,L<150?1:0,0);
  if(L>=900){place(L*.18,1,200);place(L*.82,1,200)}
  let nb=0,last=-1e9;for(let i=1;i<n-1&&nb<2;i++){if(cum[i]-last>150&&cum[i]>30&&L-cum[i]>30&&busy(sp[i],ri)&&!busy(sp[i-1],ri)){place(cum[i]+20,2,110);last=cum[i];nb++}}
  at.forEach(({d,lvl})=>{let i=1;while(i<n-1&&cum[i]<d)i++;const a=sp[i-1],b=sp[i],f=Math.min(1,(d-cum[i-1])/Math.max(1e-6,cum[i]-cum[i-1]));
   const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;items.push({ri,lvl,x:a.x+dx*f,y:a.y+(b.y-a.y)*f,z:a.z+dz*f,dx:dx/l,dz:dz/l})})});
 // slim chevron (an open "V"), tip forward; units are ribbon widths
 const V=[[0,.32],[-.36,-.06],[-.36,-.28],[0,.1],[.36,-.28],[.36,-.06]],tri=[0,1,2, 0,2,3, 0,3,4, 0,4,5];
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(tri.flatMap(i=>[V[i][0],0,V[i][1]]),3));
 const iPos=new Float32Array(items.length*3),iDir=new Float32Array(items.length*2),iLvl=new Float32Array(items.length),iCol=new Float32Array(items.length*3),iOn=new Float32Array(items.length).fill(1),c=new THREE.Color();
 items.forEach((a,k)=>{iPos.set([a.x,a.y,a.z],k*3);iDir.set([a.dx,a.dz],k*2);iLvl[k]=a.lvl;const kk=runs[a.ri].r.k;c.set(kk==='K'?'#2b2f33':COL[kk]||COL.B).multiplyScalar(kk==='K'?1:.72);iCol.set([c.r,c.g,c.b],k*3)});
 g.setAttribute('iCol',new THREE.InstancedBufferAttribute(iCol,3));
 g.setAttribute('iPos',new THREE.InstancedBufferAttribute(iPos,3));g.setAttribute('iDir',new THREE.InstancedBufferAttribute(iDir,2));g.setAttribute('iLvl',new THREE.InstancedBufferAttribute(iLvl,1));
 const onAttr=new THREE.InstancedBufferAttribute(iOn,1);g.setAttribute('iOn',onAttr);g.instanceCount=items.length;
 const uR={value:17000};
 const mat=new THREE.ShaderMaterial({uniforms:{uW:lineW,uR},transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,
  vertexShader:'attribute vec3 iPos;attribute vec2 iDir;attribute float iLvl;attribute float iOn;attribute vec3 iCol;uniform float uW;uniform float uR;varying float vA;varying vec3 vC;'+
   'void main(){vC=iCol;float th=iLvl<.5?8000.:iLvl<1.5?4000.:2000.;float vis=1.-smoothstep(th*.8,th,uR);float route=step(1.5,iOn);'+
   'vA=iOn<.01?0.:mix(vis*.8,iLvl<1.5?1.:vis,route);vec2 f=iDir,r=vec2(-iDir.y,iDir.x);float s=uW*(route>.5?3.6:3.);vec2 q=(r*position.x+f*position.z)*s;'+
   'vec3 p=iPos+vec3(q.x,3.+uW*.3,q.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'varying float vA;varying vec3 vC;void main(){if(vA<.02)discard;gl_FragColor=vec4(vC,vA);}'});
 const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=5;scene.add(mesh);
 // runs before every drawn frame (render scheduler hook), not in a loop of its own
 mapHook(()=>{uR.value=st.orb.r;mesh.visible=mode==='over'&&(st.orb.r<8000||routeObj!=null);
  if(routeObj)routeObj.children.forEach(c=>{if(c.userData.routeRib)c.visible=mode==='over';else c.visible=mode!=='over'})});
 return{items,onAttr,mesh}})();

// Route focus: while directions are shown, fade every run and lift that isn't on the route and make the route's own
// runs and lifts bold. routeFocus(null) restores the normal map.
// Runs and lifts closed today (live status, status.js) stay on the map but almost fully faded.
let lastFocus=[null,null];
function routeFocus(fR,fL){const on=!!fR;lastFocus=[fR||null,fL||null];
 runs.forEach(o=>{const inR=on&&fR.has(o.i),shut=liveRunClosedNow(o.i);runBatch.set(o.piece,inR?(shut?.55:1):shut?.08:!on?.92:.14,inR?1.6:1)});
 liftObjs.forEach((o,i)=>{const inR=on&&fL.has(i),shut=liveLiftClosedNow(i);(o.rib||[]).forEach(pc=>liftBatch.set(pc,inR?(shut?.55:1):shut?.08:!on?1:.12,inR?1.7:1))});
 overlays.forEach(rb=>{if(rb.userData.road)rb.material.uniforms.uA.value=on?.25:1});
 const a=runArrows.onAttr.array;runArrows.items.forEach((it,k)=>{a[k]=liveRunClosedNow(it.ri)&&!(on&&fR.has(it.ri))?0:!on?1:fR.has(it.ri)?2:0});runArrows.onAttr.needsUpdate=true;invalidate()}
