import json
import pathlib; R=pathlib.Path(__file__).resolve().parent.parent; DATA=R/'regions/campiglio-dolomiti'; RAW=DATA/'raw'  # Campiglio's region folder (Phase 1 makes the slug an argument)
T=json.load(open(RAW/'towns.json'))
LL=lambda la,lo:(round((lo-10.8262)*77030,1),round(-(la-46.2297)*111190,1))
RC={'primary':0,'secondary':1,'tertiary':2,'unclassified':3,'residential':3,'living_street':3,'service':4,'pedestrian':5,'footway':6,'steps':6,'cycleway':6}
AC={'parking':0,'square':1,'water':2,'pitch':3,'park':3}
names=[];ni=lambda n:(names.index(n) if n in names else (names.append(n) or len(names)-1)) if n else -1
B=[];R=[];A=[];boxes=[]
for k,t in T.items():
    a,b,c,d=map(float,t['bounds']);x0,z1=LL(a,b);x1,z0=LL(c,d);boxes.append([x0,z0,x1,z1])
    for o in t['B']:
        p=o['p'][:-1] if o['p'][0]==o['p'][-1] else o['p']
        if len(p)<3:continue
        try: lv=float((o['l'] or '0').split(';')[0])
        except: lv=0
        try: hh=float((o['h'] or '0').split()[0])
        except: hh=0
        ty={'church':1,'hotel':2,'apartments':2,'commercial':2,'retail':2,'garage':3,'garages':3,'shed':3,'roof':4,'hut':3,'cabin':3}.get(o['b'],0)
        B.append([lv,hh,ty]+[v for q in p for v in LL(*q)])
    for o in t['R']:
        if o['k'] not in RC or (o.get('tu') and o['tu']!='no'):continue
        if o['ar']=='yes': A.append([1]+[v for q in o['p'] for v in LL(*q)]);continue
        R.append([RC[o['k']],ni(o['n'])]+[v for q in o['p'] for v in LL(*q)])
    for o in t['P']:
        if o['k'] in AC and len(o['p'])>=4: A.append([AC[o['k']]]+[v for q in o['p'] for v in LL(*q)])
J=dict(boxes=boxes,names=names,B=B,R=R,A=A)
s=json.dumps(J,separators=(',',':'));open(DATA/'osm_towns.json','w').write(s)
print(len(B),len(R),len(A),len(names),len(s)//1024,'KB');print(names[:40])
