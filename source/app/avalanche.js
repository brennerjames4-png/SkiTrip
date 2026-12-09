// ---------- avalanche bulletins for the off-piste brief (pure, no DOM) ----------
// Plan §2B, §5.2, §7. Sources, licences and region IDs: docs/next-update/B/sources.md (W2).
// Loaded in the page (inlined by pipeline/assemble.py after snowrules.js, before cond.js), by node for tests/conditions, and
// copied into the trip API by `node db/sync_conditions.mjs` (the API fetches and parses; the phone re-checks).
//
//  - SOURCES: one entry per bulletin feed (Euregio, AINEVA, LWD Vorarlberg, LWD Salzburg, Météo-France via the EAWS aggregate, SLF): URLs for a
//    given time, issuer and licence per region, and whether its prose may be shown (Vorarlberg: no licence found, so facts only).
//    `ids` is the pattern of the EAWS region IDs the feed owns: sourceFor() routes each of an area's region IDs to the one listed
//    source that owns it, and an ID no listed source owns gets no bulletin (fail closed). SLF: docs/five-more-areas/SLF.md.
//    Salzburg (at-05) and AINEVA Veneto (IT-34): docs/areas-austria-italy/AT05.md.
//  - parse(json, source, regionIds): CAAMLv6 -> compact bulletins, only the ones naming one of the area's regions, regions
//    cut down to the area's. Elevation bounds are kept as given ("2000", "treeline", or none).
//  - brief(...): the compact JSON the trip API's `conditions` action returns (and the dev fixture mode builds on the phone).
//  - assess(brief, now, area): the safety logic, run on the phone with its own clock (also for an offline copy):
//      a bulletin is current only if now is inside its validTime AND it was published 24 h ago or less;
//      every one of the area's regions needs a current bulletin, else "No current avalanche bulletin" and no off-piste content;
//      area danger = the highest level across the area's regions, elevation bands and times of day;
//      danger 4–5: bulletin facts only, no snow table, no overlay; danger 3: warning first, guide recommended; never "safe".
const Avalanche=(()=>{
 const LEVEL={low:1,moderate:2,considerable:3,high:4,very_high:5};
 // EAWS mainValue -> 1..5, case and spacing ignored ("HIGH", "Very high", "very-high"). no_snow counts as low. Anything else
 // (missing, "no_rating", unknown words) is null = NOT RATED, and an unrated bulletin never allows off-piste content (fail closed)
 const levelOf=v=>{if(typeof v!=='string')return null;const k=v.trim().toLowerCase().replace(/[\s-]+/g,'_');return k==='no_snow'?1:Object.prototype.hasOwnProperty.call(LEVEL,k)?LEVEL[k]:null};   // own keys only ("__proto__", "constructor" are not levels)
 const LEVEL_NAME=['','Low','Moderate','Considerable','High','Very high'];
 const PROBLEM={new_snow:'New snow',wind_slab:'Wind slab',persistent_weak_layers:'Persistent weak layers',wet_snow:'Wet snow',gliding_snow:'Gliding snow',cornices:'Cornices',no_distinct_avalanche_problem:'No distinct avalanche problem',favourable_situation:'Favourable situation'};
 const TEND={increasing:'Increasing',steady:'Steady',decreasing:'Decreasing'};
 const ASPECTS=['N','NE','E','SE','S','SW','W','NW'];
 const H=3600e3,MAX_AGE=24*H;
 const UA='SkiTrip avalanche brief (github.com/brennerjames4-png/SkiTrip)';
 const GEAR='Off-piste: carry an avalanche transceiver, shovel and probe and know how to use them. In Italy this is required by law in avalanche terrain.';
 const GUIDE='This is not a substitute for a qualified mountain guide.';
 const NONE='No current avalanche bulletin';
 // local calendar date (YYYY-MM-DD) of ms in time zone tz. No time zone is an error, never a silent default (an area without
 // `tz` would be dated in the wrong country): assess() fails closed for such an area, callers that mean UTC pass 'UTC'
 const NOTZ=tz=>{if(!tz)throw new Error('no time zone')};
 const ymd=(ms,tz)=>{NOTZ(tz);try{return new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms))}catch(e){return new Date(ms).toISOString().slice(0,10)}};
 const localHour=(ms,tz)=>{NOTZ(tz);try{const p=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(ms)).split(':');return +p[0]+p[1]/60}catch(e){return new Date(ms).getUTCHours()+1}};
 const addDay=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
 // ---- sources (sources.md) ----
 const EUREGIO_LIC={name:'CC BY 4.0',url:'https://avalanche.report/more/open-data'};
 const SOURCES={
  euregio:{name:'Euregio avalanche report',prose:true,ids:/^(AT-07|IT-32)(-|$)/,
   urls:()=>['https://avalanche.report/bulletins/latest/EUREGIO_en_CAAMLv6.json'],
   issuer:id=>/^IT-32-TN/.test(id)?'Avalanche Warning Service of the Autonomous Province of Trento':/^IT-32-BZ/.test(id)?'Avalanche Warning Service of South Tyrol':'Avalanche Warning Service of the Province of Tyrol',
   link:d=>`https://avalanche.report/simple/${d}/EUREGIO_en.html`,lic:EUREGIO_LIC,
   credit:'Avalanche bulletin: Euregio avalanche report (Avalanche Warning Services of Tyrol and of the Autonomous Province of Trento), CC BY 4.0, shown unchanged; not endorsed by them.'},
  // AINEVA's albina feed, one file per EAWS region group: IT-25 Lombardia (Livigno), IT-23 Valle d'Aosta (Cervinia, Valtournenche),
  // IT-34 Veneto (Cortina d'Ampezzo; docs/areas-austria-italy/AT05.md)
  aineva:{name:'AINEVA',prose:true,ids:/^IT-(23|25|34)(-|$)/,
   // "latest" turns to tomorrow's bulletin at 17:00 although it is valid from midnight: today's dated file too. One pair of
   // files per region group the area's IDs name (IT-25 when called without IDs, as before)
   urls:(now,tz,ids)=>{const g=[...new Set((ids||[]).map(id=>(/^IT-(23|25|34)(-|$)/.exec(id)||[])[0]).filter(Boolean).map(x=>x.replace(/-$/,'')))],d=ymd(now,tz);
    return(g.length?g:['IT-25']).flatMap(x=>[`https://bollettini.aineva.it/albina_files/latest/${x}_en_CAAMLv6.json`,`https://bollettini.aineva.it/albina_files/${d}/${d}_${x}_en_CAAMLv6.json`])},
   issuer:id=>/^IT-23/.test(id||'')?"Ufficio neve e valanghe of the Autonomous Region of Valle d'Aosta (via AINEVA)":/^IT-34/.test(id||'')?'ARPAV, the Regional Agency for Environmental Prevention and Protection of Veneto (via AINEVA)':'Centro Nivometeorologico of ARPA Lombardia (via AINEVA)',link:()=>'https://bollettini.aineva.it/bulletin/latest',
   credits:[[/^IT-23/,"Avalanche bulletin: Ufficio neve e valanghe of the Autonomous Region of Valle d'Aosta via AINEVA, CC BY 4.0, shown unchanged; not endorsed by them."],
    [/^IT-34/,'Avalanche bulletin: ARPAV (Agenzia Regionale per la Prevenzione e Protezione Ambientale del Veneto) via AINEVA, CC BY 4.0, shown unchanged; not endorsed by them.']],
   lic:{name:'CC BY 4.0',url:'https://bollettini.aineva.it/content/more/open-data/en.html'},
   credit:'Avalanche bulletin: Centro Nivometeorologico of ARPA Lombardia via AINEVA, CC BY 4.0, shown unchanged; not endorsed by them.'},
  'at-08':{name:'LWD Vorarlberg',prose:false,ids:/^AT-08(-|$)/,   // no reuse licence found (sources.md §3): structured facts only, link to its portal
   urls:()=>['https://static.at-08.lawinen-warnung.eu/bulletins/latest/AT-08_en_CAAMLv6.json'],
   issuer:()=>'Avalanche Warning Service of Vorarlberg (LWD, Landeswarnzentrale Vorarlberg)',link:()=>'https://warnung.vorarlberg.at/vtgdb/dist/index.html#//lwd_lagebericht_en.html',
   lic:{name:'facts only; read the full report on its site',url:'https://warnung.vorarlberg.at/vtgdb/dist/index.html#//lwd_lagebericht_en.html'},
   credit:'Avalanche danger facts for Lech, Zürs, Stuben and Warth: © Landeswarnzentrale Vorarlberg (LWD Vorarlberg); only the ratings are shown, read the full report on its site.'},
  // LWD Salzburg: CAAMLv6 on its own host (static.lawinen-warnung.eu without the at-05 prefix redirects to at-08's host). Open
  // licence CC BY 4.0 with a required attribution (imprint of lawine.salzburg.at, docs/areas-austria-italy/AT05.md), so prose is
  // shown. Issued 17:00 local, valid 17:00 to 17:00 like Euregio and at-08, so the latest file alone always holds the current one
  'at-05':{name:'Salzburg avalanche report',prose:true,ids:/^AT-05(-|$)/,
   urls:()=>['https://static.at-05.lawinen-warnung.eu/bulletins/latest/AT-05_en_CAAMLv6.json'],
   issuer:()=>'Avalanche Warning Service of Salzburg (Lawinenwarndienst Salzburg)',link:()=>'https://lawine.salzburg.at/en/',
   lic:{name:'CC BY 4.0',url:'https://lawine.salzburg.at/en/translate-to-english-impressum'},
   credit:'Avalanche bulletin: State of Salzburg, Salzburg Avalanche Warning Service, CC BY 4.0, shown unchanged; not endorsed by them.'},
  // Météo-France has no keyless API (its DonneesPubliquesBRA API needs an account the owner creates). Until then: the keyless
  // EAWS aggregate, a CAAMLv6 conversion of the BRA (danger by elevation and the most exposed aspects; no problems, no
  // tendency). Never files.data.gouv.fr (robots.txt disallows it). A Météo-France API adapter would plug in here: a source
  // 'meteofrance-api' with urls() for DonneesPubliquesBRA (key from the Neon Function's environment) and a parse step from the
  // BRA XML (CARTOUCHERISQUE/RISQUE, PENTE, SitAvalTyp) into the same compact bulletin shape as parse() below.
  // The aggregate carries the French massifs only: no Andorre (massif 71) and no AD- ids, so Andorra is not ours to read here
  // (Andorra's own EAWS ids AD-01..03 come from SMA, not used: docs/areas-west/AVALANCHE.md).
  meteofrance:{name:'Météo-France (BRA)',prose:false,ids:/^FR-/,
   urls:(now,tz)=>{const d=ymd(now,tz);return[`https://static.avalanche.report/eaws_bulletins/${d}/${d}-FR.json`,`https://static.avalanche.report/eaws_bulletins/${addDay(d,1)}/${addDay(d,1)}-FR.json`]},
   issuer:()=>'Météo-France',link:()=>'https://meteofrance.com/meteo-montagne/alpes-du-nord/risques-avalanche',
   lic:{name:'Licence Ouverte 2.0, Source: Météo-France',url:'https://www.data.gouv.fr/datasets/archive-des-bulletins-avalanches'},
   credit:'Avalanche danger for the French areas: Source: Météo-France (BRA), Licence Ouverte 2.0, via the EAWS aggregate on avalanche.report; only the ratings and most exposed aspects are shown.'},
  // SLF, Switzerland: open CAAMLv6 API, no key, CC BY 4.0 (docs/five-more-areas/SLF.md). One bulletin per micro-region (CH-4222).
  // Its own shape: no highlights or avalancheActivity; the danger description is each problem's comment and the tendency is
  // comment-only (slfText). Issued 17:00 local, valid to 17:00 the next day; an 08:00 update only on some days.
  slf:{name:'SLF avalanche bulletin',prose:true,slfText:true,ids:/^CH-/,
   urls:()=>['https://aws.slf.ch/api/bulletin/caaml/v5/en/json'],
   issuer:()=>'WSL Institute for Snow and Avalanche Research SLF',link:()=>'https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/',
   lic:{name:'CC BY 4.0',url:'https://www.slf.ch/en/services-and-products/slf-data-service/'},
   credit:'Avalanche bulletin: WSL Institute for Snow and Avalanche Research SLF (www.slf.ch), CC BY 4.0, shown unchanged; not endorsed by them.'}};
 // names for regions a feed gives without one (the EAWS aggregate's French massifs; names as regions.avalanches.org gives them).
 // FR-03 Chamonix (all four areas), FR-12 Alpe d'Huez: docs/areas-west/AVALANCHE.md
 const RNAME={'FR-01':'Chablais','FR-06':'Haute-Tarentaise','FR-09':'Maurienne','FR-10':'Vanoise','FR-11':'Haute-Maurienne','FR-03':'Mont-Blanc','FR-12':'Grandes-Rousses'};
 const srcList=s=>Array.isArray(s)?s:s?[s]:[];
 // which of the area's listed feeds covers a region ID (Arlberg uses two, Ischgl–Samnaun euregio + slf): the one whose `ids`
 // own it, else null = no bulletin for that region (fail closed: the area shows "No current avalanche bulletin")
 const sourceFor=(av,id)=>{const L=srcList(av&&av.source);return L.find(s=>Object.prototype.hasOwnProperty.call(SOURCES,s)&&typeof id==='string'&&SOURCES[s].ids.test(id))||null};
 const idsFor=(av,s)=>((av&&av.regionIds)||[]).filter(id=>sourceFor(av,id)===s);
 // the attribution lines for an area: per source, the line of the region group its IDs are in (AINEVA: Lombardia or Valle d'Aosta)
 const credits=av=>[...new Set(srcList(av&&av.source).flatMap(s=>{const S=SOURCES[s];if(!S)return[];
   return idsFor(av,s).map(id=>((S.credits||[]).find(c=>c[0].test(id))||[0,S.credit])[1])}).filter(Boolean))];

 // ---- parsing ----
 const bound=v=>v==null||v===''?null:/^\d+$/.test(String(v))?+v:String(v);   // metres, or "treeline"
 const text=v=>typeof v==='string'&&v.trim()?v.replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]*>/g,'').replace(/[ \t]+\n/g,'\n').trim():null;
 const elev=e=>({lo:bound(e&&e.lowerBound),hi:bound(e&&e.upperBound)});
 const ms=s=>{const t=Date.parse(s);return isFinite(t)?t:null};
 function parse(json,source,regionIds){const S=SOURCES[source];if(!S)throw new Error('unknown source '+source);
  const list=json&&Array.isArray(json.bulletins)?json.bulletins:Array.isArray(json)?json:[];const want=new Set(regionIds),out=[];
  for(const b of list){if(!b||!Array.isArray(b.regions))continue;const regs=b.regions.filter(r=>r&&want.has(r.regionID)).map(r=>({id:r.regionID,name:r.name&&r.name!==r.regionID?r.name:RNAME[r.regionID]||r.regionID}));
   if(!regs.length)continue;const vt=b.validTime||{};
   const d={id:String(b.bulletinID||''),src:source,iss:S.issuer(regs[0].id),pub:ms(b.publicationTime),from:ms(vt.startTime),to:ms(vt.endTime),unsch:!!b.unscheduled,regions:regs,
    danger:(b.dangerRatings||[]).map(r=>({lv:levelOf(r.mainValue),v:r.mainValue||null,...elev(r.elevation),per:r.validTimePeriod||'all_day',...(Array.isArray(r.aspects)&&r.aspects.length?{asp:r.aspects.filter(a=>ASPECTS.includes(a))}:{})})),
    probs:(b.avalancheProblems||[]).map(p=>({type:p.problemType||null,asp:Array.isArray(p.aspects)?p.aspects.filter(a=>ASPECTS.includes(a)):[],...elev(p.elevation),per:p.validTimePeriod||'all_day',
     ...(p.frequency?{freq:p.frequency}:{}),...(p.avalancheSize!=null?{size:p.avalancheSize}:{}),...(p.snowpackStability?{stab:p.snowpackStability}:{})})),
    tend:(Array.isArray(b.tendency)?b.tendency:b.tendency?[b.tendency]:[]).filter(t=>t&&t.tendencyType).map(t=>({type:t.tendencyType,from:ms(t.validTime&&t.validTime.startTime),to:ms(t.validTime&&t.validTime.endTime)})),
    link:S.link(ymd(ms(vt.endTime)||Date.now(),'UTC'))};
   // official prose, unchanged (line breaks kept, markup removed), only where its licence allows showing it
   if(S.prose){const t={hl:text(b.highlights),actHl:text(b.avalancheActivity&&b.avalancheActivity.highlights),act:text(b.avalancheActivity&&b.avalancheActivity.comment),
     snow:text(b.snowpackStructure&&b.snowpackStructure.comment),tendHl:(Array.isArray(b.tendency)?b.tendency:[]).map(x=>text(x&&x.highlights)).filter(Boolean).join('\n')||null};
    if(S.slfText){const pc=(b.avalancheProblems||[]).map(p=>text(p&&p.comment)).filter(Boolean);if(!t.act&&pc.length)t.act=[...new Set(pc)].join('\n\n');
     if(!t.tendHl)t.tendHl=(Array.isArray(b.tendency)?b.tendency:[]).map(x=>text(x&&x.comment)).filter(Boolean).join('\n')||null}
    for(const k in t)if(t[k]==null)delete t[k];if(Object.keys(t).length)d.text=t}
   if(!d.id||d.pub==null||d.from==null||d.to==null)continue;   // without times a bulletin can never count as current
   out.push(d)}
  return out}
 // the same bulletin from two files (latest + dated): keep the newest publication
 function merge(lists){const m=new Map();for(const b of lists.flat()){const k=b.src+':'+b.id+':'+b.pub,o=m.get(b.src+':'+b.id);if(!o||b.pub>o.pub)m.set(b.src+':'+b.id,b)}
  return[...m.values()].sort((a,b)=>a.from-b.from||a.pub-b.pub)}

 // ---- the safety logic ----
 const isCurrent=(b,now)=>b.from!=null&&b.to!=null&&b.pub!=null&&now>=b.from&&now<b.to&&now>=b.pub-5*60e3&&now-b.pub<=MAX_AGE;
 const num=x=>typeof x==='number'&&isFinite(x);
 const toM=(v,tl)=>v==='treeline'?tl:num(v)?v:null;
 // a bulletin is rated only when it has danger ratings and every one of them is a known level (one unrated band = unrated)
 const lvOf=r=>r&&(num(r.lv)&&r.lv>=1&&r.lv<=5?r.lv:levelOf(r.v));   // r.v again: a copy parsed by an older API with case-sensitive values
 const rated=b=>!!(b&&Array.isArray(b.danger)&&b.danger.length&&b.danger.every(r=>lvOf(r)!=null));
 const maxLv=b=>rated(b)?Math.max(...b.danger.map(lvOf)):null;   // null = not rated, never 0
 // the ski day the brief is for: today until 17:00 local, then tomorrow (the evening bulletin covers tomorrow)
 const skiDay=(now,tz)=>localHour(now,tz)>=17?addDay(ymd(now,tz),1):ymd(now,tz);
 // area: {slug, tz, avalanche:{source, regionIds}, treeline}
 function assess(brief,now,area){const av=(area&&area.avalanche)||(brief&&brief.avalanche)||{},ids=av.regionIds||[],tl=(area&&area.treeline)||(brief&&brief.treeline)||2000;
  const st={current:false,partial:false,reason:'none',danger:null,dangerName:'',allowOffPiste:false,warn:false,noSuggest:false,flagged:[],snowTable:null,
   issuedAt:null,validUntil:null,bulletins:[],missing:[],unrated:[],rated:false,bulletinDay:null,split:[],issuers:[],skiDay:null,at:brief&&brief.at||null,stale:[]};
  const tz=(area&&area.tz)||(brief&&brief.tz);if(!tz){st.missing=ids.slice();st.reason='no-tz';return st}   // no time zone: never dated by a guess
  st.skiDay=skiDay(now,tz);
  if(!brief||!Array.isArray(brief.bulletins)||!ids.length){st.missing=ids.slice();return st}
  const per=ids.map(id=>{const c=brief.bulletins.filter(b=>b.regions.some(r=>r.id===id)&&isCurrent(b,now)).sort((a,b)=>b.pub-a.pub);return{id,b:c[0]||null}});
  st.missing=per.filter(p=>!p.b).map(p=>p.id);
  st.stale=brief.bulletins.filter(b=>!isCurrent(b,now)&&b.regions.some(r=>st.missing.includes(r.id))).map(b=>({id:b.id,pub:b.pub,to:b.to}));
  const bs=[...new Set(per.filter(p=>p.b).map(p=>p.b))];st.bulletins=bs;
  if(!bs.length){st.reason=brief.bulletins.length?'stale':'none';return st}
  st.current=!st.missing.length;st.partial=!st.current;st.reason=st.current?'ok':'partial';
  st.issuedAt=Math.max(...bs.map(b=>b.pub));st.validUntil=Math.min(...bs.map(b=>b.to));st.issuers=[...new Set(bs.map(b=>b.iss))];
  // the highest level counts; a region whose current bulletin has no usable rating makes the whole area "not rated"
  st.unrated=per.filter(p=>p.b&&!rated(p.b)).map(p=>p.id);st.covered=per.filter(p=>p.b).length;
  const levels=bs.map(maxLv).filter(x=>x!=null);st.danger=levels.length?Math.max(...levels):null;st.dangerName=st.danger?LEVEL_NAME[st.danger]:'';
  st.rated=!st.unrated.length&&st.danger!=null;
  // the day the shown bulletins are for (validity ends at 17:00/18:00, or midnight for AINEVA: the minute before the end)
  st.bulletinDay=ymd(st.validUntil-1,(area&&area.tz)||(brief&&brief.tz));
  // per region when the levels differ across the area's regions
  st.split=per.filter(p=>p.b).map(p=>({id:p.id,name:(p.b.regions.find(r=>r.id===p.id)||{}).name||p.id,lv:maxLv(p.b),iss:p.b.iss}));
  if(new Set(st.split.map(s=>s.lv)).size<2)st.split=[];   // lv null = not rated
  // aspects/elevations the bulletins flag: every problem, and danger ratings that name aspects (Météo-France's most exposed)
  const fl=[];for(const b of bs){for(const p of b.probs)if(p.asp&&p.asp.length&&p.type!=='no_distinct_avalanche_problem'&&p.type!=='favourable_situation')fl.push({aspects:p.asp.slice(),lower:toM(p.lo,tl),upper:toM(p.hi,tl),type:p.type});
   for(const r of b.danger)if(r.asp&&r.asp.length&&(r.lv||0)>=2)fl.push({aspects:r.asp.slice(),lower:toM(r.lo,tl),upper:toM(r.hi,tl),type:'danger'})}
  const seen=new Set();st.flagged=fl.filter(f=>{const k=f.aspects.join()+'|'+f.lower+'|'+f.upper;if(seen.has(k))return false;seen.add(k);return true});
  st.warn=st.current&&st.rated&&st.danger===3;st.noSuggest=st.danger!=null&&st.danger>=4;
  st.allowOffPiste=st.current&&st.rated&&st.danger>=1&&st.danger<=3;
  // the table is for the ski day; shown only when the bulletins shown are that day's too (S3), never otherwise
  st.snowTable=st.allowOffPiste&&brief.tables&&st.bulletinDay===st.skiDay?brief.tables[st.skiDay]||null:null;
  return st}
 // S1: the rider on top of the bulletin rules. Off-piste content needs level advanced_plus AND the current rules screen
 // accepted; otherwise allowOffPiste is false whatever the bulletin says (the Day Planner relies on this alone).
 function riderGate(st,rider){const ok=!!(rider&&rider.skill==='advanced_plus'&&rider.accepted===true);
  return Object.assign({},st,{rider:ok},ok?{}:{allowOffPiste:false,snowTable:null})}
 // M3: keeps the slope overlay inside the rules. o: {state:()=>Conditions-style state, overlay:()=>SlopeOverlay|null}.
 // check() (on a timer, visibilitychange, level change, every refresh) turns it off and clears the flags as soon as the state
 // stops allowing off-piste content, and keeps the flags in step with the bulletin while it stays allowed.
 function overlayGuard(o){let on=false,key='';
  const flagsOf=st=>(st.flagged||[]).map(f=>({aspects:f.aspects,lower:f.lower,upper:f.upper}));
  const ov=()=>{try{const x=o.overlay();return x&&typeof x.set==='function'&&typeof x.flag==='function'?x:null}catch(e){return null}};
  function off(){const x=ov();on=false;key='';if(x){try{x.set(false)}catch(e){}try{x.flag([])}catch(e){}}return false}
  function turnOn(){const st=o.state(),x=ov();if(!st||!st.allowOffPiste||!x||(x.available&&!x.available()))return off();
   const f=flagsOf(st);try{x.set(true);x.flag(f)}catch(e){return off()}on=true;key=JSON.stringify(f);return true}
  function check(){if(!on)return false;const st=o.state();if(!st||!st.allowOffPiste||!ov())return off();
   const f=flagsOf(st),k=JSON.stringify(f);if(k!==key){key=k;try{ov().flag(f)}catch(e){return off()}}return true}
  return{turnOn,off,check,toggle:()=>on?off():turnOn(),isOn:()=>on}}
 // does a flagged aspect/elevation overlap this table row (aspects + band)?
 function rowFlagged(flagged,aspects,lo,hi){return flagged.filter(f=>f.aspects.some(a=>aspects.includes(a))&&(f.lower==null||hi==null||hi>f.lower)&&(f.upper==null||lo==null||lo<f.upper))}

 // ---- the brief (trip API `conditions`, and the dev fixture mode on the phone) ----
 // area: {slug, tz, lat, lon, avalanche, treeline}; bulletins: merge()d; H: SnowRules.wxBuild output or null;
 // sources: [{key, ok, error?, at}]; now: ms. Tables are built for today and tomorrow, and only for a day whose bulletins cover
 // every region at danger 1–3 (the phone checks again with its own clock).
 function brief(area,bulletins,H,sources,now,SR){const SRx=SR||(typeof SnowRules!=='undefined'?SnowRules:null);
  const out={v:1,region:area.slug,at:now,tz:area.tz,treeline:area.treeline,avalanche:area.avalanche,sources,bulletins,wx:null,tables:{},credit:credits(area.avalanche)};
  if(H&&SRx){const today=ymd(now,area.tz);try{out.wx={facts:SRx.facts(H,now),hourly:SRx.hourly(H,today,48),src:'Weather data by Open-Meteo.com'}}catch(e){out.wx=null}
   for(const d of [today,addDay(today,1)]){const noon=Date.parse(d+'T11:00:00Z');   // ~noon local: a bulletin valid for that day's skiing
    const cover=area.avalanche.regionIds.map(id=>bulletins.filter(b=>b.regions.some(r=>r.id===id)&&noon>=b.from&&noon<b.to).sort((a,b)=>b.pub-a.pub)[0]);
    if(cover.some(b=>!b||!rated(b)))continue;const lv=Math.max(...cover.map(maxLv));if(!(lv>=1&&lv<=3))continue;
    try{out.tables[d]=SRx.table(H,{date:d,lat:area.lat,lon:area.lon,slug:area.slug,treeline:area.treeline,now,context:'offpiste'})}catch(e){}}}
  return out}

 // Dev fixture mode only (?dev=1&cond=<fixture>): the fixture's ski day at 08:00 UTC (09:00 in the Alps) counts as "now", so a
 // past bulletin can be shown. The ski day is the day its validity ends (Euregio/Vorarlberg 17:00, AINEVA midnight, Météo-France 18:00).
 const devNow=bulletins=>{const t=Math.max(...bulletins.map(b=>b.to).filter(x=>x!=null));return isFinite(t)?Date.parse(new Date(t).toISOString().slice(0,10)+'T08:00:00Z'):null};
 return{devNow,levelOf,rated,maxLv,riderGate,overlayGuard,LEVEL,LEVEL_NAME,PROBLEM,TEND,ASPECTS,SOURCES,UA,GEAR,GUIDE,NONE,MAX_AGE,parse,merge,assess,isCurrent,brief,sourceFor,idsFor,credits,srcList,rowFlagged,skiDay,ymd,localHour,addDay,bound}})();
if(typeof module!=='undefined')module.exports=Avalanche;
