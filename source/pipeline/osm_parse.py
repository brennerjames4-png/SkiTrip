import sys,json,xml.etree.ElementTree as ET
import pathlib; R=pathlib.Path(__file__).resolve().parent.parent; DATA=R/'regions/campiglio-dolomiti'; RAW=DATA/'raw'  # Campiglio's region folder (Phase 1 makes the slug an argument)
out={}
for fn in sys.argv[1:]:
    t=ET.parse(fn).getroot()
    b=t.find('bounds');N={}
    for n in t.iter('node'):N[n.get('id')]=(float(n.get('lat')),float(n.get('lon')))
    B=[];R=[];P=[]
    for w in t.iter('way'):
        tg={x.get('k'):x.get('v') for x in w.findall('tag')}
        pts=[N[r.get('ref')] for r in w.findall('nd') if r.get('ref') in N]
        if len(pts)<2:continue
        if 'building' in tg and len(pts)>=4:
            B.append(dict(p=pts,b=tg['building'],l=tg.get('building:levels'),h=tg.get('height'),n=tg.get('name'),r=tg.get('roof:shape')))
        elif 'highway' in tg:
            R.append(dict(p=pts,k=tg['highway'],n=tg.get('name'),ar=tg.get('area'),tu=tg.get('tunnel')))
        elif tg.get('amenity')=='parking' or tg.get('place')=='square' or tg.get('landuse') in('residential',) or tg.get('natural')=='water' or tg.get('leisure') in('park','pitch'):
            P.append(dict(p=pts,k=tg.get('amenity') or tg.get('place') or tg.get('landuse') or tg.get('natural') or tg.get('leisure'),n=tg.get('name')))
    out[fn.split('/')[-1]]=dict(bounds=[b.get(k) for k in('minlat','minlon','maxlat','maxlon')],B=B,R=R,P=P)
    from collections import Counter
    print(fn.split('/')[-1],out[fn.split('/')[-1]]['bounds'],len(B),'bldg',len(R),'roads',len(P),'areas',Counter(r['k'] for r in R).most_common(8))
json.dump(out,open(RAW/'towns.json','w'))
