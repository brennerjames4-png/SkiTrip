function route(src,dst,t0,day,modeR,ignoreClose){const n=V.length,cost=new Float64Array(n).fill(Infinity),tim=new Float64Array(n),prev=new Int32Array(n).fill(-1),pe=new Array(n),heap=[];
 const push=(c,i)=>{heap.push([c,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
 cost[src]=0;tim[src]=t0;push(0,src);
 while(heap.length){const [c,i]=pop();if(c>cost[i])continue;if(i===dst)break;
  for(const e of adj[i]){let t=e.t;const now=tim[i];
   if(e.kind==='lift'){const L=liftObjs[e.ref].L,lv=liveLift(e.ref,day);if((lv?!lv.open:!liftOpen(L,day))&&!ignoreClose)continue;const H=liftHM(L,day),open=lv&&lv.from?lv.from:H.os,close=lv&&lv.to?lv.to:H.cs,wait=now<open?open-now:0;if(now+wait>close&&!ignoreClose)continue;t+=wait}
   else if(e.kind==='run'&&!ignoreClose){const lv=liveRun(e.ref,day);if(lv?!lv.open:!runOpen(runs[e.ref],day))continue}   // closed today (live, else outside its area's season): find another way
   let w=t;if(e.kind==='run'){const k=e.k,hard=k==='K'||k==='U';if(modeR==='noblack'&&hard)w*=40;if(modeR==='easy')w*=hard?60:k==='R'?3:k==='G'?.85:1}
   const nc=c+w;if(nc<cost[e.to]){cost[e.to]=nc;tim[e.to]=now+t;prev[e.to]=i;pe[e.to]=e;push(nc,e.to)}}}
 if(cost[dst]===Infinity)return null;const path=[];for(let i=dst;i!==src;i=prev[i])path.push({v:i,e:pe[i],from:prev[i]});path.reverse();return{path,arr:tim[dst]}}

