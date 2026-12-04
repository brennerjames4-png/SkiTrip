// ---------- snow rules: how the snow will likely feel to ski, by slope direction, height and time (pure, no DOM) ----------
// Plan §5.4. The rule table is docs/next-update/B/snow-rules.md (W3), rules R01–R29, in code below with each rule's sources.
// Loaded in the page (inlined by pipeline/assemble.py with avalanche.js and cond.js; the Day Planner, Session 4, reuses it),
// by node for tests/snowrules and tests/conditions, and copied into the trip API by `node db/sync_conditions.mjs`.
//
// What this is NOT: an avalanche assessment. The labels describe how the snow is likely to feel; they never say a slope is
// safe. The bulletin is the only source of danger information (plan §7). The flags `wet-snow` / `drift-deposits` only let the
// brief point at the bulletin's own matching avalanche problem when the bulletin lists one.
//
// evaluate(inputs, {context:'piste'|'offpiste'}) -> {label, confidence, reason, ruleId, key, flags}
//   labels: powder / packed / soft / heavy / crust / icy / wind-affected; confidence: high / med / low.
// Inputs (snow-rules.md §2): aspect (deg, 0 = N, facing downhill), z (m), hour (local, decimal), date ('YYYY-MM-DD'), T (°C at
//   z), FL (freezing level, m), hs24/hs48/hs72 (new snow cm), W/G (wind, gusts km/h at z), Wdir (deg, wind comes FROM), C
//   (cloud %), sunH (geometric sun hours today), effSunH (sun hours weighted by cloud), inSun, hShade, and the derived history
//   values Tmin_n, Cn, FLmin_n, Tmax_y, meltY, Tmax48, Wmax24, Wmax72, rain3h, rain72, invNight; plus warmH3 (hours of the
//   last 3 at or above T_WARM), warmRun (hours in a row at or above T_WARM), TdayMax, Cday, wasWet (soft/heavy earlier today),
//   snowing, precipRate (mm/h), aheadH (hours ahead of the forecast run), treeline (m).
// A missing input never makes a rule match: conditions that need it are false. A rule that matches while one of the inputs
// it names in `needs` is missing has its confidence lowered one step (snow-rules.md §5.2).
//
// table(H, o): the brief's snow-quality-by-aspect-and-time table (snow-rules.md §5.4): 8 aspect sectors x the area's altitude
// bands, 08:00–17:00 every 30 min, collapsed into phrases like "Crust early, softens 10:30, best before 12:00, then heavy".
// H is the weather history built by wxBuild from one Open-Meteo request (the area's weather sample points and model, as the
// weather chip uses, with ~4 days of past hours for new snow, night minimum, yesterday's maximum, wind and rain).
const SnowRules=(()=>{
 // ---- tunable constants (snow-rules.md §4; published figures say so) ----
 const K={
  LEE_DEG:60,POWDER_24:10,POWDER_KEEP_72:15,T_POWDER:-3,T_KEEP:-4,
  W_LOOSE:15,W_DENSE:36,W_MOD:20,W_STRONG:40,W_VSTRONG:60,   // EAWS glossary: transported snow, wind-speed classes (published)
  G_VSTRONG:80,RAIN_MM:0.5,RAIN72_MM:2,SNOWLINE_OFFSET:300,SNOWLINE_OFFSET_HEAVY:600,   // snowfall level: EAWS glossary (published)
  SOFT_H:{EARLY:2.5,MID:2.5,LATE:1.5,SPRING:1.0},T_SOFT:{EARLY:0,MID:0,LATE:-2,SPRING:-4},CORN_H:{EARLY:1.5,MID:1.5,LATE:1.5,SPRING:2.0},
  STRONG_FREEZE_DELAY:0.5,T_WARM:3,T_HOT:6,REFREEZE_LAG_H:1.0,HIGH_DRY_Z:2800,MARGIN:200,
  SLOPE:30,HORIZON:8};   // sun geometry for the table: a 30° slope, sun counted once it is 8° above the horizon (mountain horizon)
 // tree line per area (SLF interpretation guide: ~2200 m inner-alpine (Engadine borders Livigno), ~2000 m elsewhere). Confirm on the map.
 const TREELINE={'campiglio-dolomiti':2000,'ski-arlberg':2000,'livigno':2200,'les-3-vallees':2000,'tignes-val-disere':2000};
 const SECTORS=[['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]];
 const LABEL_WORD={powder:'powder',packed:'firm, packed',soft:'soft (corn)',heavy:'heavy, wet',crust:'crust',icy:'icy, hard','wind-affected':'wind-affected'};
 const CAVEAT='Snow feel is estimated from the weather forecast, not observed. It doesn’t know about grooming, snowmaking, skier traffic or local wind, and it is not an avalanche assessment.';
 const num=x=>typeof x==='number'&&isFinite(x);
 const angDiff=(a,b)=>{const d=Math.abs(((a-b)%360+360)%360);return d>180?360-d:d};
 const inArc=(a,lo,hi)=>{a=((a%360)+360)%360;return lo<=hi?a>=lo&&a<=hi:a>=lo||a<=hi};
 const shaded=a=>inArc(a,292.5,67.5),eastish=a=>inArc(a,45,135),sunny=a=>inArc(a,112.5,247.5),westish=a=>inArc(a,225,315);
 // season by date (snow-rules.md §2.3; tunable). June–October count as SPRING (glaciers).
 function season(date){const m=+String(date).slice(5,7),d=+String(date).slice(8,10);
  if(m===11)return'EARLY';if(m===12||m===1||(m===2&&d<=10))return'MID';if((m===2)||(m===3&&d<=10))return'LATE';return'SPRING'}
 // refreeze quality from the night's minimum and cloud (snow-rules.md §2.3)
 function refreeze(Tn,Cn){if(!num(Tn)||!num(Cn))return null;
  if((Tn<=-3&&Cn<=50)||(Tn<=-1&&Cn<=20))return'strong';if(Tn<=0||(Tn<=2&&Cn<=30))return'weak';return'failed'}
 const lower=c=>c==='high'?'med':'low';
 const fmt=v=>Math.round(v);

 // ---- the rules, in priority order (first match wins); R26 is checked just before R14 when invNight is set ----
 // c: the context built in evaluate(): {s (season), lee, windward, aboveTL, rf (refreeze), soft/corn window numbers, piste}
 const RULES=[
  {id:'R01',key:'rain-on-snow',src:'AR-DP dp.3; EAWS-P; SLF-WET; EAWS-G #snowfall-level',needs:['rain3h'],snowLine:true,
   when:(x,c)=>num(x.rain3h)&&x.rain3h>=K.RAIN_MM,
   out:()=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:'Raining at this height: wet, heavy snow.'})},
  {id:'R02',key:'rain-crust',src:'EAWS-G #melt-freeze-metamorphism, #crust; AR-DP dp.3',needs:['rain72','Tmin_n'],
   when:(x,c)=>num(x.rain72)&&x.rain72>=K.RAIN72_MM&&num(x.T)&&x.T<=-1&&(x.hs24??0)<K.POWDER_24,
   out:x=>num(x.Tmin_n)&&x.Tmin_n<=-3?{label:'icy',conf:'high',reason:'Rain then frost: hard, glazed crust.'}:{label:'crust',conf:'med',reason:'Rain-wetted snow has frozen into a crust.'}},
  {id:'R03',key:'storm-wind',src:'EAWS-G #transported-snow, #wind-speed, #lee-slope; SLF-WIND; AR-DP dp.6; MF',needs:[],
   when:(x,c)=>((x.hs24??0)>=5||x.snowing)&&num(x.W)&&x.W>=K.W_STRONG&&c.aboveTL,
   out:(x,c)=>c.lee?{label:'wind-affected',conf:'high',flags:['drift-deposits'],reason:'Strong wind is piling new snow here: deep, dense drifts.'}
    :{label:'wind-affected',conf:'high',reason:'Strong wind is stripping the new snow: scoured and uneven.'}},
  {id:'R04',key:'warm-new-snow',src:'EAWS-G #snowfall-level; MF (dry vs wet snow density)',needs:[],snowLine:true,
   when:x=>(x.hs24??0)>=K.POWDER_24&&((num(x.T)&&x.T>=-1)||(num(x.FL)&&x.z<x.FL+300)),
   out:x=>({label:'heavy',conf:'med',reason:`${fmt(x.hs24)} cm fell near the snow line: dense, heavy new snow.`})},
  {id:'R05',key:'fresh-cold-powder',src:'EAWS-G #new-fallen-snow, #very-light-new-snow; SLF-TR',needs:['Wmax24'],
   when:x=>(x.hs24??0)>=K.POWDER_24&&num(x.T)&&x.T<=K.T_POWDER&&num(x.Wmax24)&&x.Wmax24<K.W_MOD,
   out:x=>({label:'powder',conf:x.hs24<20?'med':'high',reason:`${fmt(x.hs24)} cm of cold new snow, little wind: powder.`})},
  {id:'R06',key:'fresh-snow-moderate-wind',src:'EAWS-G #transported-snow, #wind-speed; SLF-WIND; SLF-IG (forest shelters)',needs:['Wmax24'],
   when:x=>(x.hs24??0)>=K.POWDER_24&&num(x.T)&&x.T<=-1&&num(x.Wmax24)&&x.Wmax24>=K.W_MOD&&x.Wmax24<K.W_STRONG,
   out:(x,c)=>c.aboveTL&&c.lee?{label:'wind-affected',conf:'med',flags:['drift-deposits'],reason:'New snow drifted in by wind: deeper but dense and slabby.'}
    :c.aboveTL&&c.windward?{label:'wind-affected',conf:'med',reason:'Wind has thinned and packed the new snow.'}
    :{label:'powder',conf:'med',reason:`${fmt(x.hs24)} cm new; sheltered from the wind: powder.`}},
  {id:'R07',key:'thin-new-snow',src:'EAWS-G #new-fallen-snow (5–10 cm band is judgement)',needs:['Wmax24'],
   when:x=>(x.hs24??0)>=5&&x.hs24<K.POWDER_24&&num(x.T)&&x.T<=K.T_POWDER&&num(x.Wmax24)&&x.Wmax24<K.W_MOD,
   out:x=>({label:'powder',conf:'low',reason:`Only ${fmt(x.hs24)} cm new: light powder over a ${num(x.rain72)&&x.rain72>=K.RAIN72_MM?'hard crust':'firmer base'}.`})},
  {id:'R08',key:'sun-on-new-snow',src:'EAWS-G #incoming-radiation; MF; SLF-IG (sunny slopes settle faster)',needs:['effSunH'],
   when:(x,c)=>(x.hs48??0)>=5&&x.inSun&&num(x.effSunH)&&x.effSunH>=1&&((num(x.T)&&x.T>=-3)||c.s==='LATE'||c.s==='SPRING')
    &&(sunny(x.aspect)||(c.s==='SPRING'&&(eastish(x.aspect)||westish(x.aspect)))),
   out:()=>({label:'heavy',conf:'med',reason:'Sun on recent snow: turning moist and sticky.'})},
  {id:'R09',key:'sun-crust',src:'EAWS-G #breakable-crust, #melt-freeze-crust; AIN',needs:['meltY','Tmin_n','effSunH'],
   when:(x,c)=>(x.hs72??0)>=5&&x.meltY===true&&num(x.Tmin_n)&&x.Tmin_n<=-1&&num(x.effSunH)&&x.effSunH<K.SOFT_H[c.s],
   out:(x,c)=>({label:c.piste?'icy':'crust',conf:'med',reason:'Yesterday’s sun wetted the new snow; it froze overnight into a crust.'})},
  {id:'R10',key:'cold-powder-kept',src:'SLF-IG "Shady and sunny slopes"; EAWS-G #shady-slope, #sintering',needs:['Tmax48','Wmax72'],
   when:(x,c)=>(x.hs72??0)>=K.POWDER_KEEP_72&&(x.hs24??0)<K.POWDER_24&&num(x.T)&&x.T<=K.T_KEEP&&num(x.Tmax48)&&x.Tmax48<=-2&&num(x.Wmax72)&&x.Wmax72<K.W_DENSE
    &&(shaded(x.aspect)||(num(x.effSunH)&&x.effSunH<=0.5&&c.s==='MID')),
   out:x=>({label:'powder',conf:x.hs72>=30&&x.T<=-8?'high':'med',reason:'Shaded and cold since it snowed: powder kept.'})},
  {id:'R11',key:'post-storm-wind',src:'EAWS-G #transported-snow; SLF-WIND; AR-DP dp.5',needs:['Wmax24','Tmax48'],
   when:(x,c)=>(x.hs72??0)>=5&&(x.hs24??0)<5&&num(x.Wmax24)&&num(x.Tmax48)&&c.aboveTL&&(x.Tmax48<=0?x.Wmax24>=K.W_LOOSE:x.Wmax24>=K.W_DENSE),
   out:(x,c)=>c.lee?{label:'wind-affected',conf:'med',flags:['drift-deposits'],reason:'Wind after the snowfall has drifted snow onto this slope.'}
    :{label:'wind-affected',conf:'med',reason:'Wind after the snowfall has scoured this slope.'}},
  {id:'R12',key:'sastrugi-wind-crust',src:'EAWS-G #sastrugi, #wind-crust, #transported-snow; SLF-TR',needs:['Wmax72'],
   when:(x,c)=>(x.hs72??0)<5&&num(x.Wmax72)&&x.Wmax72>=K.W_DENSE&&c.aboveTL,
   out:(x,c)=>c.lee?{label:'wind-affected',conf:'low',reason:'Old wind drifts: firm and uneven.'}:{label:'wind-affected',conf:'med',reason:'Wind-hardened surface with ridges (sastrugi, wind crust).'}},
  {id:'R13',key:'very-strong-wind-now',src:'EAWS-G #wind-speed, #blowing-snow',needs:[],
   when:(x,c)=>((num(x.W)&&x.W>=K.W_VSTRONG)||(num(x.G)&&x.G>=K.G_VSTRONG))&&c.aboveTL,
   out:()=>({label:'wind-affected',conf:'med',reason:'Very strong wind now: blowing snow, wind-packed and scoured surfaces.'})},
  // D. the melt-freeze cycle: only with no deciding new snow (hs72 < 5) or new snow already wetted (meltY); R20 is exempt
  {id:'R26',key:'inversion-night',src:'EAWS-G #outgoing-longwave-radiation; E profile (inversion); confirm: true',needs:['meltY','Tmin_n','Cn'],inv:true,
   when:(x,c)=>c.meltCycle&&x.invNight===true&&c.rf==='failed'&&((num(x.Cn)&&x.Cn>30)||(num(x.Tmin_n)&&x.Tmin_n>2)),
   out:()=>({label:'heavy',conf:'med',flags:['wet-snow'],reason:'Inversion: warmer up high overnight, so these slopes didn’t freeze.'})},
  {id:'R14',key:'failed-refreeze',src:'SLF-WET; AR-AP; AVC-F',needs:['meltY','Tmin_n','Cn'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf==='failed',
   out:()=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:'No overnight freeze (mild, cloudy night): wet and heavy from the start.'})},
  {id:'R15',key:'above-freezing-all-night',src:'EAWS-G #zero-degree-level; AVC-F; SLF-IG "Marginal areas"',needs:['meltY','FLmin_n','Cn'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&num(x.FLmin_n)&&x.z<x.FLmin_n-K.MARGIN&&num(x.Cn)&&x.Cn>30,
   out:()=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:'The freezing level stayed above this height all night: no refreeze, slushy.'})},
  // R16/R17: "not softened yet" also covers the corn window while the air is still too cold to soften (T < T_SOFT)
  {id:'R16',key:'weak-refreeze',src:'AVC-F; SLF-WET',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf==='weak'&&num(x.effSunH)&&(x.effSunH<c.softStart||(x.effSunH<c.softEnd&&num(x.T)&&x.T<K.T_SOFT[c.s])),
   out:(x,c)=>c.piste?{label:'icy',conf:'low',reason:'Only a light overnight freeze: thin crust that will soften early.'}:{label:'crust',conf:'med',reason:'Only a light overnight freeze: thin crust that will soften early.'}},
  {id:'R17',key:'refrozen-hard',src:'SLF-WET; AR-AP; EAWS-G #melt-freeze-crust; MF; AVC-S',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf==='strong'&&num(x.effSunH)&&(x.effSunH<c.softStart||(x.effSunH<c.softEnd&&num(x.T)&&x.T<K.T_SOFT[c.s])),
   out:(x,c)=>({label:c.piste?'icy':'crust',conf:'high',reason:'Frozen hard overnight and not softened yet.'})},
  // R18: also past the window while the air stays below 0 °C (R19 needs T >= 0): still soft rather than nothing
  {id:'R18',key:'corn-window',src:'EAWS-G #corn-snow, #daytime-changes-during-the-course-of-the-day; AR-DP dp.10; AVC-S; SLF-IG "Double map"',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&(c.rf==='strong'||c.rf==='weak')&&num(x.effSunH)&&x.effSunH>=c.softStart&&num(x.T)&&x.T>=K.T_SOFT[c.s]
    &&!(x.effSunH>=c.softEnd&&x.T>=0),
   out:(x,c)=>({label:'soft',conf:c.rf==='strong'?'high':'med',reason:'Frozen overnight, now softened on top: corn snow. Best now.'})},
  {id:'R19',key:'past-corn',src:'SLF-IG "Double map"; SLF-WET; MF; AIN',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&c.rf&&c.rf!=='failed'&&num(x.effSunH)&&x.effSunH>=c.softEnd&&num(x.T)&&x.T>=0,
   out:x=>({label:'heavy',conf:'high',flags:['wet-snow'],reason:`${Math.round(x.effSunH*10)/10} h of sun: crust has broken down, wet and heavy.`})},
  {id:'R20',key:'warm-air-melt',src:'SLF-WET; EAWS-P; EAWS-G #isothermal-snow-cover; MF',needs:[],
   when:x=>num(x.warmH3)&&x.warmH3>=2,
   out:x=>(num(x.T)&&x.T>=K.T_HOT)||(num(x.C)&&x.C>=80&&num(x.warmRun)&&x.warmRun>=4)
    ?{label:'heavy',conf:'med',flags:['wet-snow'],reason:'Air well above freezing at this height: snow soaked and heavy.'}
    :{label:'soft',conf:'med',reason:'Air well above freezing at this height: snow softening even without sun.'}},
  // R21 (confirm: true): needs a melt day before (meltY) like the other refreeze rules; with no melt there is no crust to keep
  {id:'R21',key:'overcast-stays-firm',src:'EAWS-G #incoming-radiation; SLF-WET; confirm: true',needs:['meltY','Tmin_n','Cn','effSunH'],
   when:(x,c)=>c.meltCycle&&x.meltY===true&&(c.rf==='strong'||c.rf==='weak')&&num(x.effSunH)&&x.effSunH<0.5&&num(x.sunH)&&x.sunH>=K.SOFT_H[c.s]
    &&num(x.Cday)&&x.Cday>=80&&num(x.T)&&x.T<2,
   out:(x,c)=>({label:c.rf==='strong'?'icy':'crust',conf:'med',reason:'Cloud has kept the sun off: still firm from the night.'})},
  {id:'R22',key:'evening-refreeze',src:'EAWS-G #melt-freeze-crust; AVC-S',needs:[],
   when:(x,c)=>(c.s==='LATE'||c.s==='SPRING')&&x.wasWet===true&&num(x.hShade)&&x.hShade>=K.REFREEZE_LAG_H&&num(x.T)&&x.T<=-1,
   out:(x,c)=>({label:x.T<=-4||c.piste?'icy':'crust',conf:'med',reason:'Sun has left the slope and it’s freezing: re-hardening.'})},
  // E. dry and winter snow by aspect and altitude
  {id:'R23',key:'midwinter-sun-too-cold',src:'EAWS-G #incoming-radiation; SLF-IG',needs:[],
   when:(x,c)=>(c.s==='EARLY'||c.s==='MID')&&sunny(x.aspect)&&(x.hs72??0)<5&&num(x.T)&&x.T<=-5,
   out:()=>({label:'packed',conf:'med',reason:'In the sun but too cold to soften: firm packed snow.'})},
  {id:'R24',key:'midwinter-sun-mild',src:'SLF-IG; EAWS-G #sunny-slope; confirm: true',needs:['effSunH'],
   when:(x,c)=>(c.s==='EARLY'||c.s==='MID')&&sunny(x.aspect)&&x.z<2000&&num(x.T)&&x.T>=K.T_SOFT.MID&&num(x.effSunH)&&x.effSunH>=K.SOFT_H.MID,
   out:()=>({label:'soft',conf:'low',reason:'Low winter sun but mild: south slopes soften a little after midday.'})},
  {id:'R25',key:'high-shaded-dry',src:'SLF-WET; EAWS-P; EAWS-G #altitudes, #shady-slope',needs:['TdayMax'],
   when:(x,c)=>(c.s==='LATE'||c.s==='SPRING')&&shaded(x.aspect)&&(x.z>=K.HIGH_DRY_Z||(num(x.FLdayMax)&&x.z>=x.FLdayMax+800))&&num(x.TdayMax)&&x.TdayMax<=-3,
   out:x=>(x.hs72??0)>=K.POWDER_24?{label:'powder',conf:'med',reason:'High and north-facing: snow stays dry and wintry.'}:{label:'packed',conf:'med',reason:'High and north-facing: snow stays dry and wintry.'}},
  {id:'R27',key:'new-snow-settled-mild',src:'EAWS-G #sintering, #settlement; SLF-IG; SLF-NEW',needs:['Tmax48'],
   when:x=>(x.hs72??0)>=K.POWDER_KEEP_72&&(x.hs24??0)<2&&num(x.Tmax48)&&x.Tmax48>-2&&!shaded(x.aspect),
   out:()=>({label:'packed',conf:'med',reason:'Recent snow has settled fast in mild weather: firm, packed.'})},
  {id:'R28',key:'old-settled-snow',src:'EAWS-G #settlement, #sintering',needs:['meltY'],
   when:x=>(x.hs72??0)<5&&x.meltY!==true&&num(x.T)&&x.T<0,
   out:()=>({label:'packed',conf:'med',reason:'No new snow for 3 days: settled, firm snow.'})},
  {id:'R29',key:'fallback',src:'(default)',needs:[],when:()=>true,
   out:()=>({label:'packed',conf:'low',reason:'No clear signal from the weather: probably firm, packed snow.'})}];
 const ORDER=RULES.filter(r=>!r.inv);   // R26 is placed just before R14 only when invNight is set
 const R26=RULES.find(r=>r.id==='R26');

 function evaluate(x,o={}){
  const s=season(x.date||'2027-01-15'),tl=num(x.treeline)?x.treeline:2000,piste=(o.context||x.context)==='piste';
  const rf=refreeze(x.Tmin_n,x.Cn),weak=rf==='weak',delay=rf==='strong'&&num(x.Tmin_n)&&x.Tmin_n<=-6?K.STRONG_FREEZE_DELAY:0;
  const softStart=weak?0.5*K.SOFT_H[s]:K.SOFT_H[s]+delay,softEnd=softStart+(weak?K.CORN_H[s]-0.5:K.CORN_H[s]);
  const c={s,piste,rf,softStart,softEnd,aboveTL:num(x.z)&&x.z>=tl,meltCycle:(x.hs72??0)<5||x.meltY===true,
   lee:num(x.Wdir)&&angDiff(x.aspect,(x.Wdir+180)%360)<=K.LEE_DEG,windward:num(x.Wdir)&&angDiff(x.aspect,x.Wdir)<=K.LEE_DEG};
  const list=x.invNight===true?ORDER.flatMap(r=>r.id==='R14'?[R26,r]:[r]):ORDER;
  for(const r of list){if(!r.when(x,c))continue;const out=r.out(x,c);let conf=out.conf;
   if(r.needs.some(k=>x[k]==null))conf=lower(conf);                                     // a history input it uses is missing
   const fl=num(x.FL)?(r.snowLine?x.FL-((x.precipRate??0)>=3?K.SNOWLINE_OFFSET_HEAVY:K.SNOWLINE_OFFSET):x.FL):null;
   if(fl!=null&&num(x.z)&&Math.abs(x.z-fl)<=K.MARGIN)conf=lower(conf);                   // altitude limits are bands, not lines
   if(num(x.aheadH)&&x.aheadH>24)conf=lower(conf);                                      // far ahead in the forecast
   let reason=out.reason;if(r.id>'R07'&&(x.hs24??0)>0&&x.hs24<5&&!/new/.test(reason))reason+=' A dusting of new snow on top.';
   return{label:out.label,confidence:conf,reason,ruleId:r.id,key:r.key,flags:out.flags||[]}}}

 // ---------- weather history: one Open-Meteo request at the area's weather sample points ----------
 const HV={t:'temperature_2m',w:'wind_speed_10m',g:'wind_gusts_10m',d:'wind_direction_10m',cc:'cloud_cover',s:'snowfall',p:'precipitation',z:'freezing_level_height',v:'visibility',c:'weather_code'};
 const HR={t:10,w:10,g:10,d:1,cc:1,s:100,p:100,z:1,v:1,c:1};
 const CHAIN={meteoswiss_icon_ch1:['meteoswiss_icon_ch1','meteoswiss_icon_ch2','best_match'],meteoswiss_icon_ch2:['meteoswiss_icon_ch2','best_match'],best_match:['best_match']};
 const chain=m=>CHAIN[m]||(m?[m,'best_match']:['best_match']);
 // area: {points:[{lat,lon,elev}], model}. o.base: other host (the historical-forecast API for fixtures), o.start/o.end: dates.
 function wxUrl(area,o={}){const p=area.points,m=chain(area.model),q=new URLSearchParams({latitude:p.map(x=>x.lat).join(','),longitude:p.map(x=>x.lon).join(','),
   elevation:p.map(x=>x.elev).join(','),hourly:Object.values(HV).join(','),timeformat:'unixtime',timezone:area.tz||'auto'});
  if(o.start){q.set('start_date',o.start);q.set('end_date',o.end||o.start)}else{q.set('past_hours',String(o.pastHours??96));q.set('forecast_hours',String(o.hours??48))}
  if(m.length>1||m[0]!=='best_match')q.set('models',m.join(','));
  return(o.base||'https://api.open-meteo.com/v1/forecast')+'?'+q.toString().replace(/%2C/g,',')}
 const pick=(sec,v,models)=>{const arrs=[...models.map(m=>v+'_'+m),v].map(k=>sec[k]).filter(Array.isArray);if(!arrs.length)return null;
  const n=sec.time.length,out=new Array(n);for(let i=0;i<n;i++){let y=null;for(const a of arrs)if(num(a[i])){y=a[i];break}out[i]=y}return out};
 // Open-Meteo reply (one object per point) -> {v, at, off (s), t0 (ms), n, pts:[{e,lat,lon}], h:{key:[per point [per hour]]}}
 function wxBuild(raw,area,o={}){const arr=Array.isArray(raw)?raw:[raw],pts=area.points||[];
  if(arr.length!==pts.length)throw new Error(`weather reply has ${arr.length} points, expected ${pts.length}`);
  const models=chain(area.model),hs=arr[0].hourly;if(!hs||!Array.isArray(hs.time)||!hs.time.length)throw new Error('weather reply has no hourly data');
  const t0=typeof hs.time[0]==='number'?hs.time[0]*1000:Date.parse(hs.time[0]+'Z')-(arr[0].utc_offset_seconds||0)*1000;
  const H={v:1,at:o.now||Date.now(),off:arr[0].utc_offset_seconds||0,t0,n:hs.time.length,pts:pts.map(p=>({e:p.elev,lat:p.lat,lon:p.lon})),h:{}};
  for(const [k,v] of Object.entries(HV))H.h[k]=arr.map(a=>{const y=pick(a.hourly,v,models);return y&&y.map(q=>q==null?null:Math.round(q*HR[k])/HR[k])});
  if(H.h.t.every(a=>!a||a.every(q=>q==null)))throw new Error('weather reply has no temperatures');
  return H}
 // value at altitude z from per-point values: straight lines between points sorted by altitude (points within 150 m merged),
 // the end segment's slope beyond the ends capped at `cap` per metre (temperature 0.010 = 10 °C/km; others flat). The same
 // vertical profile idea as wxpoint.js (no horizontal correction: the table is for the whole area).
 function vert(es,vs,z,cap){const ps=[];for(let i=0;i<es.length;i++)if(num(vs[i]))ps.push([es[i],vs[i]]);if(!ps.length)return null;ps.sort((a,b)=>a[0]-b[0]);
  const N=[];let g=null;for(const [e,v] of ps){if(g&&e-g.e0<=150){g.se+=e;g.sv+=v;g.k++}else{g={e0:e,se:e,sv:v,k:1};N.push(g)}}
  const M=N.map(q=>({e:q.se/q.k,v:q.sv/q.k}));if(M.length===1)return M[0].v;const cl=s=>Math.max(-cap,Math.min(cap,s)),L=M.length-1;
  if(z<=M[0].e)return M[0].v+cl((M[1].v-M[0].v)/(M[1].e-M[0].e))*(z-M[0].e);if(z>=M[L].e)return M[L].v+cl((M[L].v-M[L-1].v)/(M[L].e-M[L-1].e))*(z-M[L].e);
  let i=0;while(M[i+1].e<z)i++;return M[i].v+(M[i+1].v-M[i].v)*(z-M[i].e)/(M[i+1].e-M[i].e)}
 const col=(A,k)=>A?A.map(a=>a?a[k]:null):[];
 const median=a=>{const b=a.filter(num).sort((p,q)=>p-q);return b.length?b[b.length>>1]:null};
 const mean=a=>{const b=a.filter(num);return b.length?b.reduce((p,q)=>p+q,0)/b.length:null};
 // hourly series at altitude z: T (vertical profile), wind and gusts and snowfall (vertical, flat beyond the ends), direction
 // from the point nearest in height, cloud and precipitation as the area's mean, freezing level as the median.
 function series(H,z){const es=H.pts.map(p=>p.e),n=H.n,S={z,t0:H.t0,n,off:H.off,T:[],W:[],G:[],D:[],C:[],SN:[],P:[],FL:[],V:[],WC:[]};
  let near=0;es.forEach((e,i)=>{if(Math.abs(e-z)<Math.abs(es[near]-z))near=i});
  for(let k=0;k<n;k++){S.T.push(vert(es,col(H.h.t,k),z,0.010));S.W.push(vert(es,col(H.h.w,k),z,0));S.G.push(vert(es,col(H.h.g,k),z,0));
   S.SN.push(vert(es,col(H.h.s,k),z,0));S.D.push(H.h.d&&H.h.d[near]?H.h.d[near][k]:null);S.C.push(mean(col(H.h.cc,k)));S.P.push(mean(col(H.h.p,k)));
   S.FL.push(median(col(H.h.z,k)));S.V.push(H.h.v&&H.h.v[near]?H.h.v[near][k]:null);S.WC.push(H.h.c&&H.h.c[near]?H.h.c[near][k]:null)}
  return S}

 // ---------- sun on a slope (for the table's aspect sectors) ----------
 const RAD=Math.PI/180;
 // sun altitude and azimuth (deg, azimuth from north, clockwise) at time ms (UTC), lat/lon in degrees (low-precision formulae)
 function sunPos(ms,lat,lon){const d=ms/864e5-10957.5,g=(357.529+0.98560028*d)*RAD,q=280.459+0.98564736*d,L=(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))*RAD,e=(23.439-0.00000036*d)*RAD;
  const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L)),gmst=((18.697374558+24.06570982441908*d)%24+24)%24;
  const H=(gmst*15+lon)*RAD-ra,la=lat*RAD,alt=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(H));
  const az=(Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(la)-Math.tan(dec)*Math.cos(la))/RAD+180+360)%360;return{alt:alt/RAD,az}}
 // is a slope of `slope` degrees facing `aspect` in direct sun? (terrain shading is not modelled beyond a fixed horizon)
 function slopeSun(aspect,sp,slope=K.SLOPE){if(sp.alt<K.HORIZON)return false;const a=sp.alt*RAD,b=slope*RAD;
  return Math.cos(b)*Math.sin(a)+Math.sin(b)*Math.cos(a)*Math.cos((sp.az-aspect)*RAD)>0.1}

 // ---------- derived inputs and the table ----------
 // local date/hour -> UTC ms with the reply's UTC offset (constant over the few days used)
 const localMs=(S,date,h)=>Date.UTC(+date.slice(0,4),+date.slice(5,7)-1,+date.slice(8,10))+h*3600e3-S.off*1000;
 const addDays=(date,n)=>new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7)-1,+date.slice(8,10))+n*864e5).toISOString().slice(0,10);
 const idx=(S,ms)=>(ms-S.t0)/3600e3;
 const atN=(S,a,ms)=>{const k=Math.round(idx(S,ms));return k<0||k>S.n-1?null:a[k]};   // nearest hour (direction, weather code)
 const at=(S,a,ms)=>{const x=idx(S,ms);if(x<0||x>S.n-1)return null;const k=Math.floor(x),f=x-k,p=a[k],q=a[Math.min(S.n-1,k+1)];return num(p)&&num(q)?p+(q-p)*f:num(p)?p:null};
 // hourly values with times in (t1, t2]; null when the window is not fully inside the data
 function win(S,a,t1,t2){const k1=Math.ceil(idx(S,t1)+1e-9),k2=Math.floor(idx(S,t2)+1e-9);if(k1<0||k2>S.n-1||k2<k1)return null;
  const out=[];for(let k=k1;k<=k2;k++)out.push(a[k]);return out.some(v=>v==null)?null:out}
 const sum=a=>a?a.reduce((p,q)=>p+q,0):null,max=a=>a&&a.length?Math.max(...a):null,min=a=>a&&a.length?Math.min(...a):null,avg=a=>a&&a.length?sum(a)/a.length:null;
 // aspect-independent inputs for band series S at time ms (and the day's night/yesterday values)
 function bandInputs(S,ms,day,base){const H=3600e3,x={z:S.z,T:at(S,S.T,ms),W:at(S,S.W,ms),G:at(S,S.G,ms),Wdir:atN(S,S.D,ms),C:at(S,S.C,ms),FL:at(S,S.FL,ms)};
  // new snow as of the start of the ski day (08:00) plus any falling since: snow that fell yesterday morning doesn't turn old
  // halfway through today's table just because it slipped out of a sliding 24 h window
  const s0=Math.min(ms,day.start??ms);x.hs24=sum(win(S,S.SN,s0-24*H,ms));x.hs48=sum(win(S,S.SN,s0-48*H,ms));x.hs72=sum(win(S,S.SN,s0-72*H,ms));
  x.Wmax24=max(win(S,S.W,ms-24*H,ms));x.Wmax72=max(win(S,S.W,ms-72*H,ms));x.Tmax48=max(win(S,S.T,ms-48*H,ms));
  const liquid=(t1,t2)=>{const k1=Math.ceil(idx(S,t1)+1e-9),k2=Math.floor(idx(S,t2)+1e-9);if(k1<0||k2>S.n-1||k2<k1)return null;let r=0;
   for(let k=k1;k<=k2;k++){const p=S.P[k],T=S.T[k],F=S.FL[k];if(p==null||T==null)return null;if((F!=null&&S.z<F-K.SNOWLINE_OFFSET)||T>=1)r+=p}return r};
  x.rain3h=liquid(ms-3*H,ms);x.rain72=liquid(ms-72*H,ms);
  const pr=win(S,S.P,ms-H,ms);x.precipRate=pr?pr[0]:null;const sn=win(S,S.SN,ms-H,ms);x.snowing=!!(sn&&sn[0]>=0.2);
  const t3=win(S,S.T,ms-3*H,ms);x.warmH3=t3?t3.slice(-3).filter(v=>v>=K.T_WARM).length:null;
  let run=0;for(let k=Math.floor(idx(S,ms));k>=0&&S.T[k]!=null&&S.T[k]>=K.T_WARM;k--)run++;x.warmRun=run;
  for(const k in day)if(k!=='start')x[k]=day[k];return x}
 function dayInputs(S,date,base){const n0=localMs(S,date,0);
  const d={start:n0+8*3600e3,Tmin_n:min(win(S,S.T,n0-6*3600e3-1,n0+8*3600e3)),Cn:avg(win(S,S.C,n0-2*3600e3-1,n0+6*3600e3)),FLmin_n:min(win(S,S.FL,n0-2*3600e3-1,n0+6*3600e3)),
   Tmax_y:max(win(S,S.T,n0-24*3600e3-1,n0)),TdayMax:max(win(S,S.T,n0+8*3600e3-1,n0+17*3600e3)),FLdayMax:max(win(S,S.FL,n0+8*3600e3-1,n0+17*3600e3))};
  // inversion night: warmer at this height than at the area's base for >= 3 hours between 22:00 and 06:00, while the base froze
  if(base&&base!==S){const a=win(S,S.T,n0-2*3600e3-1,n0+6*3600e3),b=win(base,base.T,n0-2*3600e3-1,n0+6*3600e3);
   d.invNight=a&&b?a.filter((v,i)=>v>b[i]).length>=3&&Math.min(...b)<=0:null}else d.invNight=false;
  return d}
 // effective (cloud-weighted) and geometric sun hours on one aspect from 06:00 to hour h of `date`, half-hour steps
 function sunHours(S,date,aspect,h,lat,lon){let eff=0,geo=0,last=null;for(let t=6;t<h-1e-9;t+=0.5){const ms=localMs(S,date,t+0.25),g=slopeSun(aspect,sunPos(ms,lat,lon));
   const C=at(S,S.C,ms);if(g){geo+=0.5;if(C!=null){eff+=0.5*(1-C/100);if(C<60)last=t+0.5}}}
  return{eff,geo,last}}
 // The table. H: wxBuild output. o: {date ('YYYY-MM-DD' local), lat, lon (area centre, for the sun), treeline, bands?, slug,
 //  context ('offpiste'), now (ms: hours ahead of the forecast lower confidence)}
 // -> {date, from:'08:00', to:'17:00', bands:[{lo, hi, z, name, rows:[{aspects, text, confidence, labels, flags, ruleIds}]}], caveat}
 function table(H,o){const tl=o.treeline??TREELINE[o.slug]??2000,es=H.pts.map(p=>p.e),lo=Math.min(...es),hi=Math.max(...es);
  const bands=o.bands||bandsFor(tl,lo,hi),base=series(H,lo),slots=[];for(let h=8;h<=17+1e-9;h+=0.5)slots.push(h);
  const out={date:o.date,from:'08:00',to:'17:00',slots:slots.length,bands:[],caveat:CAVEAT};
  for(const B of bands){const S=series(H,B.z),day=dayInputs(S,o.date,base),yday=addDays(o.date,-1),rows=[];
   for(const [name,asp] of SECTORS){
    // yesterday's sun on this aspect (meltY): Tmax_y >= +3, or >= -2 with yesterday's effective sun >= SOFT_H(season)
    const ys=sunHours(S,yday,asp,18,o.lat,o.lon),sz=season(o.date),meltY=day.Tmax_y==null?null:day.Tmax_y>=3||(day.Tmax_y>=-2&&ys.eff>=K.SOFT_H[sz]);
    const seq=[];let wasWet=false,Cacc=[];
    for(const h of slots){const ms=localMs(S,o.date,h),x=bandInputs(S,ms,day,base),sh=sunHours(S,o.date,asp,h,o.lat,o.lon);
     Cacc.push(x.C);const sp=sunPos(ms,o.lat,o.lon),g=slopeSun(asp,sp);
     Object.assign(x,{aspect:asp,hour:h,date:o.date,treeline:tl,meltY,effSunH:sh.eff,sunH:sh.geo,inSun:g&&x.C!=null&&x.C<60,
      hShade:g&&x.C!=null&&x.C<60?0:sh.last==null?null:h-sh.last,wasWet,Cday:avg(Cacc.filter(num)),aheadH:o.now?(ms-o.now)/3600e3:null});
     const r=evaluate(x,{context:o.context||'offpiste'});seq.push(Object.assign(r,{h}));if(r.label==='soft'||r.label==='heavy')wasWet=true}
    rows.push({sector:name,seq})}
   // collapse: sectors with the same phrase share a row
   const groups=new Map();for(const r of rows){const text=phrase(r.seq),key=text;let g=groups.get(key);
    if(!g)groups.set(key,g={aspects:[],text,confidence:'high',labels:[],flags:[],ruleIds:[]});g.aspects.push(r.sector);
    for(const s of r.seq){if(rank(s.confidence)<rank(g.confidence))g.confidence=s.confidence;if(!g.labels.includes(s.label))g.labels.push(s.label);
     for(const f of s.flags)if(!g.flags.includes(f))g.flags.push(f);if(!g.ruleIds.includes(s.ruleId))g.ruleIds.push(s.ruleId)}}
   out.bands.push({lo:B.lo,hi:B.hi,z:B.z,name:B.name,rows:[...groups.values()]})}
  return out}
 const rank=c=>c==='high'?2:c==='med'?1:0;
 // the area's altitude bands: below the tree line, the tree line to +500 m, and above that when the area reaches 100 m higher
 function bandsFor(tl,lo,hi){const r=v=>Math.round(v/100)*100,B=[];const top=Math.max(hi,tl+300);
  B.push({lo:null,hi:tl,z:Math.max(r(lo)+200,tl-250),name:`Below ${tl.toLocaleString('en-GB')} m`});
  if(top>tl+600){B.push({lo:tl,hi:tl+500,z:tl+250,name:`${tl.toLocaleString('en-GB')}–${(tl+500).toLocaleString('en-GB')} m`});
   B.push({lo:tl+500,hi:null,z:Math.min(r(top),tl+750),name:`Above ${(tl+500).toLocaleString('en-GB')} m`})}
  else B.push({lo:tl,hi:null,z:tl+Math.max(150,Math.min(300,(top-tl)/2)),name:`Above ${tl.toLocaleString('en-GB')} m`});
  return B}
 // label sequence (one per slot, 08:00 every 30 min) -> phrase
 const hm=h=>String(Math.floor(h)).padStart(2,'0')+':'+(h%1?'30':'00');
 function phrase(seq){let segs=[];for(const s of seq){const L=segs[segs.length-1];if(L&&L.label===s.label)L.end=s.h;else segs.push({label:s.label,start:s.h,end:s.h})}
  // a single half-hour that flips to another label and back (wind direction wobbling around lee) joins the one before it
  for(let i=1;i<segs.length-1;i++)if(segs[i].start===segs[i].end){segs[i-1].end=segs[i].end;segs.splice(i,1);i--}
  segs=segs.reduce((a,s)=>{const L=a[a.length-1];if(L&&L.label===s.label)L.end=s.end;else a.push(s);return a},[]);
  const w=l=>LABEL_WORD[l]||l,parts=[];
  segs.slice(0,5).forEach((s,i)=>{const nx=segs[i+1];
   if(segs.length===1)parts.push(`${w(s.label)} all day`);
   else if(s.label==='soft'){parts.push(i===0?`soft (corn) from 08:00`:`softens ${hm(s.start)}`);if(nx)parts.push(`best before ${hm(nx.start)}`)}
   else if(i===0)parts.push(nx&&nx.label==='soft'?`${w(s.label)} early`:`${w(s.label)} until ${hm(nx.start)}`);
   else if(segs[i-1].label==='soft')parts.push(`then ${w(s.label)}`);
   else parts.push(`${w(s.label)} after ${hm(s.start)}`)});
  const t=parts.join(', ');return t.charAt(0).toUpperCase()+t.slice(1)}

 // weather facts for the brief at time ms: base and top of the area (lowest and highest sample point heights)
 function facts(H,ms){const es=H.pts.map(p=>p.e),lo=Math.min(...es),hi=Math.max(...es),B=series(H,lo),T=series(H,hi),h=3600e3;
  const r=(v,k=10)=>v==null?null:Math.round(v*k)/k;
  const f=S=>({z:S.z,t:r(at(S,S.T,ms)),w:r(at(S,S.W,ms),1),g:r(at(S,S.G,ms),1),d:atN(S,S.D,ms),hs24:r(sum(win(S,S.SN,ms-24*h,ms)),1),hs48:r(sum(win(S,S.SN,ms-48*h,ms)),1),hs72:r(sum(win(S,S.SN,ms-72*h,ms)),1)});
  return{at:ms,base:f(B),top:f(T),fl:r(at(T,T.FL,ms),0.1),cc:r(at(T,T.C,ms),1),vis:r(at(T,T.V,ms),0.01),code:atN(T,T.WC,ms)}}
 // compact hourly series for the phone (base and top, from local midnight of `date` for `hours` hours), so the brief can show
 // "now" values offline without the whole history
 function hourly(H,date,hours=48){const es=H.pts.map(p=>p.e),B=series(H,Math.min(...es)),T=series(H,Math.max(...es)),t0=localMs(T,date,0),o={t0,n:hours,step:3600e3,base:{z:B.z,t:[]},top:{z:T.z,t:[],w:[],g:[],d:[]},fl:[],cc:[],vis:[],code:[]};
  const r=(v,k=10)=>v==null?null:Math.round(v*k)/k;
  for(let k=0;k<hours;k++){const ms=t0+k*3600e3;o.base.t.push(r(at(B,B.T,ms)));o.top.t.push(r(at(T,T.T,ms)));o.top.w.push(r(at(T,T.W,ms),1));o.top.g.push(r(at(T,T.G,ms),1));
   o.top.d.push(atN(T,T.D,ms));o.fl.push(r(at(T,T.FL,ms),0.1));o.cc.push(r(at(T,T.C,ms),1));o.vis.push(r(at(T,T.V,ms),0.01));o.code.push(atN(T,T.WC,ms))}
  return o}

 return{K,TREELINE,SECTORS,LABEL_WORD,CAVEAT,RULES,season,refreeze,evaluate,angDiff,wxUrl,wxBuild,series,sunPos,slopeSun,table,bandsFor,phrase,facts,hourly,localMs,addDays,chain}})();
if(typeof module!=='undefined')module.exports=SnowRules;
