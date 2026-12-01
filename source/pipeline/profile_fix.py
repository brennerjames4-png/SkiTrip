import json,base64,numpy as np,sys
import pathlib; R=pathlib.Path(__file__).resolve().parent.parent; DATA=R/'regions/campiglio-dolomiti'; RAW=DATA/'raw'  # Campiglio's region folder (Phase 1 makes the slug an argument)
D=json.load(open(DATA/'data.json'));G=D['grid'];NX,NY=G['nx'],G['ny'];x0,y1=G['x0'],G['y1'];ST=(G['x1']-G['x0'])/(NX-1)
HB=json.load(open(DATA/'region.json'))['hBase']   # heightmap base (region.json), as the app decodes it
H=np.frombuffer(base64.b64decode(open(DATA/'hm.txt').read()),dtype='<u2').reshape(NY,NX).astype(float)/10+HB
def samp(H,P):
    gx=(P[:,0]-x0)/ST; gy=(y1+P[:,1])/ST
    i=np.clip(gx.astype(int),0,NX-2); j=np.clip(gy.astype(int),0,NY-2); fx=gx-i; fy=gy-j
    return H[j,i]*(1-fx)*(1-fy)+H[j,i+1]*fx*(1-fy)+H[j+1,i]*(1-fx)*fy+H[j+1,i+1]*fx*fy,gx,gy
CAP={'B':.27,'S':.16,'R':.42,'K':.72,'P':.30}
runs=[(r,np.array(r['p'],float).reshape(-1,2)) for r in D['runs'] if r['L']>=60]
def stats(H):
    out={}
    for r,P in runs:
        h,_,_=samp(H,P);d=np.hypot(*(P[3:]-P[:-3]).T)
        if len(h)<4: continue
        g=(h[:-3]-h[3:])/np.maximum(d,30);out.setdefault(r['k'],[]).append(g.max())
    return {k:(round(float(np.median(v)),2),round(float(np.percentile(v,95)),2),round(float(max(v)),2)) for k,v in out.items()}
print('before (median/p95/max of each run\'s steepest 60 m):',stats(H))
lift_ctrl=[]
for L in D['lifts']:
    p=np.array(L['p'],float).reshape(-1,2);lift_ctrl+= [(p[0],L['zb']),(p[-1],L['zt'])]
from scipy.ndimage import gaussian_filter1d
for it in range(8):
    num=np.zeros_like(H);den=np.zeros_like(H)
    def splat(px,pz,res,w0):
        gx=(px-x0)/ST;gy=(y1+pz)/ST
        for di in (-1,0,1,2):
            for dj in (-1,0,1,2):
                i=np.floor(gx).astype(int)+di;j=np.floor(gy).astype(int)+dj
                ok=(i>=0)&(j>=0)&(i<NX)&(j<NY)
                w=w0*np.exp(-((gx-i)**2+(gy-j)**2)/(2*.7**2))
                np.add.at(num,(j[ok],i[ok]),(w*res)[ok]);np.add.at(den,(j[ok],i[ok]),w[ok] if np.ndim(w) else w)
    for r,P in runs:
        h,_,_=samp(H,P)
        if len(h)<3: continue
        d=np.maximum(np.hypot(*(P[1:]-P[:-1]).T),1)
        t=gaussian_filter1d(h,1.5,mode='nearest');t[0]=h[0];t[-1]=h[-1]
        dl=t[:-1]-t[1:];cap=CAP[r['k']]*d;lo=-0.3*np.ones_like(d)
        tot=h[0]-h[-1]
        for _ in range(30):
            dl=np.clip(dl,lo,cap);ex=tot-dl.sum()
            if abs(ex)<.05: break
            sl=(cap-dl) if ex>0 else (dl-lo)
            if sl.sum()<=1e-6: break
            dl=dl+ex*sl/sl.sum()
        t=h[0]-np.concatenate([[0],np.cumsum(dl)])
        splat(P[:,0],P[:,1],t-h,np.ones(len(h)))
    for p,z in lift_ctrl:
        h,_,_=samp(H,p[None]);splat(np.array([p[0]]),np.array([p[1]]),z-h,np.array([6.0]))
    H=H+num/(den+.35)
print('after:',stats(H))
err=[abs(samp(H,p[None])[0][0]-z) for p,z in lift_ctrl];print('lift station error median %.1f max %.1f'%(np.median(err),max(err)))
if '--write' in sys.argv:
    open(DATA/'hm.txt','w').write(base64.b64encode(np.round((np.clip(H,HB,HB+6500)-HB)*10).astype('<u2').tobytes()).decode());print('written')
if '--diag' in sys.argv:
    bad=[]
    for r,P in runs:
        h,_,_=samp(H,P);d=np.hypot(*(P[3:]-P[:-3]).T)
        if len(h)<4: continue
        g=(h[:-3]-h[3:])/np.maximum(d,30);k=g.argmax()
        if g[k]>CAP[r['k']]*1.4: bad.append((round(g[k],2),r['k'],r['n'],r['L'],int(P[k,0]),int(P[k,1]),round(d[k])))
    bad.sort(reverse=True);print(len(bad));[print(b) for b in bad[:25]]
    for p,z in lift_ctrl:
        e=samp(H,p[None])[0][0]-z
        if abs(e)>10: print('lift err',round(e),p)
