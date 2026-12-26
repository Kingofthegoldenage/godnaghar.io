{
const $=i=>document.getElementById(i),PI=Math.PI,sin=Math.sin,cos=Math.cos;

/* ---------- seeded randomness ---------- */
function rng(str){let h=2166136261;for(const c of str){h^=c.codePointAt(0);h=Math.imul(h,16777619)}
  const f=()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.i=(a,b)=>a+Math.floor(f()*(b-a+1));f.r=(a,b)=>a+f()*(b-a);f.of=a=>a[Math.floor(f()*a.length)];f.is=p=>f()<p;f();return f}

/* ---------- geometry: a shape is {p:points, c:closed, f:fill ink, k:cut out what is behind, w:line width} ---------- */
let S=[];
const add=(p,o)=>S.push({p,...o});
const line=(p,w=1.5)=>add(p,{w});
const shape=(p,o={})=>add(p,{c:1,k:1,w:1.5,...o});
const solid=p=>add(p,{c:1,f:1});
const xf=(p,x=0,y=0,a=0,s=1)=>{const c=cos(a)*s,n=sin(a)*s;return p.map(([u,v])=>[x+u*c-v*n,y+u*n+v*c])};
const flip=p=>p.map(([x,y])=>[-x,y]);
const P=(r,a)=>[r*sin(a),-r*cos(a)];
const circ=(x,y,r,n=Math.max(10,Math.min(72,Math.round(r*2.2)+8)))=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return[x+r*sin(a),y-r*cos(a)]});
const dot=(x,y,r=2)=>solid(circ(x,y,r));
const cub=(a,b,c,d,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k])});
const prof={lotus:t=>sin(PI*t**.75),round:t=>Math.sqrt(Math.max(0,sin(PI*t))),ogee:t=>Math.max(0,sin(PI*t**.62))**1.5,feather:t=>Math.max(0,sin(PI*t**2.6))**.75};
/* petal points up from its base at the origin */
const petal=(len,wid,type='lotus',n=16)=>{const q=[];for(let i=0;i<=n;i++){const t=i/n;q.push([-wid*prof[type](t),-len*t])}for(let i=n-1;i>0;i--){const t=i/n;q.push([wid*prof[type](t),-len*t])}return q};
const ribbon=(sp,w)=>{const L=[],R=[],n=sp.length;sp.forEach(([x,y],i)=>{const a=sp[Math.max(0,i-1)],b=sp[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,h=w(i/(n-1));L.push([x+dy/m*h,y-dx/m*h]);R.push([x-dy/m*h,y+dx/m*h])});return L.concat(R.reverse())};
/* visit evenly spaced places on a closed outline; a turns "up" to face outward */
const along=(p,count,fn)=>{let len=[0],area=0;const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];len.push(len[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));area+=a[0]*b[1]-b[0]*a[1]}
  let j=0;for(let k=0;k<count;k++){const d=len[n]*k/count;while(len[j+1]<d)j++;const a=p[j],b=p[(j+1)%n],m=len[j+1]-len[j]||1,t=(d-len[j])/m,s=area>0?1:-1,nx=s*(b[1]-a[1])/m,ny=-s*(b[0]-a[0])/m;fn(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(nx,-ny),k)}};
/* paisley: k<1 gives a nested copy */
const TB=.32;
const ambi=(r,k=1,curl=4.6)=>{const N=44,L=3.1*r,all=[];let x=0,y=0;for(let i=0;i<=N;i++){const t=i/N,a=curl*Math.max(0,t-.35)**1.5;all.push([x,y]);x+=L/N*sin(a);y-=L/N*cos(a)}
  const b=TB*L,t0=TB*(1-k),t1=TB+(1-TB)*k,sp=[];for(let i=0;i<=N;i++){const t=(t0+(t1-t0)*i/N)*N,j=Math.min(N-1,Math.floor(t)),f=t-j;sp.push([all[j][0]+(all[j+1][0]-all[j][0])*f,all[j][1]+(all[j+1][1]-all[j][1])*f+b])}
  return ribbon(sp,u=>{const t=u<TB?Math.sqrt(Math.max(0,1-((TB-u)/TB)**2)):Math.max(0,cos((u-TB)/(1-TB)*PI/2))**1.25;return r*k*t})};
const flower=(x,y,r,n,type='lotus',a0=0)=>{for(let i=0;i<n;i++)shape(xf(petal(r,r*PI/n*.85,type,10),x,y,a0+i/n*2*PI),{w:1.2});add(circ(x,y,r*.32),{c:1,k:1,w:1.2});dot(x,y,r*.15)};

/* ---------- the six styles ---------- */
const G={
mandala(R,count,detail){
  const n=4+count*2,rings=3+detail,r0=R.r(20,28),W=[];let sum=0;
  for(let i=0;i<rings;i++){const w=R.r(.7,1.35)*(i===rings-1?1.5:1);W.push(w);sum+=w}
  const rad=[r0];W.forEach((w,i)=>rad.push(rad[i]+w/sum*(196-r0)));
  let last='';
  for(let i=rings-1;i>=0;i--){
    const a=rad[i],b=rad[i+1],h=b-a;
    let kind=i===rings-1?'petal':R.of(['petal','petal','petal','scallop','beads','jali','ambi','temple','leaf'].filter(k=>k!==last&&(k!=='ambi'||h>20)));last=kind;
    const m=a>70&&n<=12&&R.is(.6)?n*2:n,off=R.is(.5)?PI/m:0,ty=R.of(['lotus','ogee','round']);
    if(kind==='petal'){
      const base=a*.8,len=b-base,wd=Math.min(len*.62,b*PI/m*.72),deco=R.of(['nest','vein','solid','dots']);
      if(i===rings-1)for(let j=0;j<m;j++){const t=off+(j+.5)/m*2*PI;shape(xf(petal(len*.88,wd*.9,'ogee'),...P(base,t),t));const q=P(b*.985,t);dot(q[0],q[1],2.4);const q2=P(b*1.03,t);dot(q2[0],q2[1],1.5)}
      for(let j=0;j<m;j++){const t=off+j/m*2*PI,o=P(base,t),put=(p)=>xf(p,o[0],o[1],t);
        shape(put(petal(len,wd,ty)),{w:2});
        const inn=(s)=>put(petal(len*s,wd*s,ty).map(([x,y])=>[x,y-len*(1-s)*.62]));
        if(deco==='nest'){shape(inn(.78),{w:1.1});solid(inn(.42))}
        if(deco==='solid')solid(inn(.7));
        if(deco==='vein'){line(put([[0,-len*.2],[0,-len*.86]]),1.1);for(const s of[-1,1])for(let q=0;q<2+detail;q++){const v=.38+q*.42/(2+detail);line(put([[0,-len*v],[s*wd*prof[ty](v+.1)*.72,-len*(v+.1)]]),1)}}
        if(deco==='dots')for(let q=0;q<4;q++){const v=.42+q*.13,z=put([[0,-len*v]])[0];dot(z[0],z[1],Math.max(.9,wd*(.2-q*.035)))}
        const z=P(b+5,t);if(i===rings-1){dot(z[0],z[1],3);const y=P(b+12,t);dot(y[0],y[1],1.7)}}
    }else{
      shape(circ(0,0,b),{w:1.8});
      const q=Math.max(n*2,Math.round(b*2*PI/Math.max(9,h*.8)/n)*n);
      if(kind==='scallop'){for(let j=0;j<q;j++){const t=j/q*2*PI,w=PI/q,arc=[];for(let e=0;e<=10;e++){const u=e/10;arc.push(P(a+h*.78*Math.sqrt(sin(PI*u)),t+w*(u*2-1)))}line(arc,1.4);const z=P(a+h*.32,t);dot(z[0],z[1],Math.min(3,h*.12))}}
      if(kind==='beads'){const d=Math.min(h*.26,b*PI/q*.7);for(let j=0;j<q;j++){const t=j/q*2*PI,z=P(a+h*.5,t);j%2?dot(z[0],z[1],d):add(circ(z[0],z[1],d*1.15),{c:1,w:1.2})}line([...circ(0,0,a+h*.14),P(a+h*.14,0)],1)}
      if(kind==='jali'){for(let j=0;j<q;j++)for(const s of[-1,1]){const l=[];for(let e=0;e<=6;e++)l.push(P(a+h*e/6,(j+s*e/6*1.5)/q*2*PI));line(l,1)}}
      if(kind==='ambi')for(let j=0;j<n;j++){const t=(j+.5)/n*2*PI,s=Math.min(h*.24,a*PI/n*.42),z=P(a+h*.36,t);shape(xf(ambi(s),z[0],z[1],t),{w:1.3});solid(xf(ambi(s,.5),z[0],z[1],t));const y=P(a+h*.5,t+PI/n);dot(y[0],y[1],Math.min(3,h*.1))}
      if(kind==='temple')for(let j=0;j<q;j++){const w=PI/q,t=j/q*2*PI;solid([P(a,t-w),P(a+h*.72,t),P(a,t+w)]);const z=P(b-h*.18,t+w);dot(z[0],z[1],Math.min(2.4,h*.09))}
      if(kind==='leaf')for(let j=0;j<q;j++){const t=j/q*2*PI,z=P(a+h*.1,t),pl=xf(petal(h*.85,Math.min(h*.24,a*PI/q*.8),'lotus',10),z[0],z[1],t+.35);j%2?solid(pl):shape(pl,{w:1.2})}
    }
  }
  shape(circ(0,0,r0),{w:2});flower(0,0,r0*.86,R.of([6,8,Math.min(n,12)]),R.of(['lotus','ogee','round']));
},
kolam(R,count,detail){
  const m=1+Math.ceil(count/2),form=R.of(['dia','sq','oct']),dots=[],has=(i,j)=>{const a=Math.abs(i),b=Math.abs(j);return a<=m&&b<=m&&(form==='sq'||a+b<=(form==='dia'?m:Math.ceil(m*1.5)))};
  for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++)if(has(i,j))dots.push([i,j]);
  const memo={},open=(x,y)=>{const k=[Math.abs(x),Math.abs(y)].sort((a,b)=>a-b).join();return memo[k]??=R.is(.5+detail*.07)};
  const u=185/(m+.75),dirs=[[0,-1],[1,0],[0,1],[-1,0]],turn=form==='dia'?0:PI/4,q=.7;
  const put=(p)=>xf(p,0,0,turn,u/2);
  if(R.is(.85))for(let k=0;k<4;k++){const tip=form==='dia'?m:form==='sq'?0:0,a=k*PI/2,z=P((form==='dia'?tip:m)*2+1,a);
    for(const s of[-.62,0,.62]){shape(put(xf(petal(s?1.15:1.6,.36,'lotus'),z[0],z[1],a+s)),{w:2})}const y=put([P((form==='dia'?tip:m)*2+3.1,a)])[0];dot(y[0],y[1],3)}
  for(const[i,j]of dots){
    const e=dirs.map(([a,b])=>has(i+a,j+b)&&open(2*i+a,2*j+b));
    for(let k=0;k<4;k++){const d=dirs[k],g=dirs[(k+1)%4],o1=e[k],o2=e[(k+1)%4],A=o1?d:[d[0]*q,d[1]*q],B=o2?g:[g[0]*q,g[1]*q],dg=[(g[0]-d[0])*.707,(g[1]-d[1])*.707],ta=o1?dg:g,tb=o2?dg:[-d[0],-d[1]],h=o1&&o2?.45:.42;
      line(put(cub(A,[A[0]+ta[0]*h,A[1]+ta[1]*h],[B[0]-tb[0]*h,B[1]-tb[1]*h],B,10).map(([x,y])=>[x+2*i,y+2*j])),2.6)}
    const z=put([[2*i,2*j]])[0];dot(z[0],z[1],Math.min(5,u*.085));
    if(detail>3&&(i+j)%2===0&&u>34)line(put([...circ(2*i,2*j,.3),[2*i,2*j-.3]]),1)
  }
},
godna(R,count,detail){
  const rows=2+Math.ceil(count*.6),kinds=['tri','zig','dots','ladder','diamond','comb','plant','eyes'],H=290/rows;let y=-118,prev='';
  const sr=34,k=R.of([12,16,20]);for(let i=0;i<k;i++){const t=i/k*2*PI,a=P(sr+5,t),b=P(sr+(i%2?14:22),t);line([[a[0],a[1]-168],[b[0],b[1]-168]],2.2);if(!(i%2))dot(b[0]*1.12,b[1]*1.12-168,2.2)}
  add(circ(0,-168,sr),{c:1,w:2.4});if(R.is(.5)){for(let i=0;i<8;i++){const p=P(20,i*PI/4);dot(p[0],p[1]-168,2.6)}dot(0,-168,6)}else{line([[-sr,-168],[sr,-168]]);line([[0,-168-sr],[0,-168+sr]]);for(const a of[-1,1])for(const b of[-1,1]){dot(a*13,-168+b*13,3)}}
  for(let r=0;r<rows;r++){
    const w=R.r(62,118),c=y+H/2,h=H*.74,t=c-h/2,b=c+h/2,kind=prev=R.of(kinds.filter(z=>z!==prev)),n=2*Math.round(w/(22-detail*1.6)/1)+1,s=2*w/n;
    if(kind==='tri'){line([[-w,b],[w,b]],2.4);for(let i=0;i<n;i++){const x=-w+s*(i+.5),p=[[x-s/2,b],[x,t+h*.2],[x+s/2,b]];i%2?add(p,{c:1,w:1.6}):solid(p);dot(x,t+h*.02,1.9)}}
    if(kind==='zig')for(let l=0;l<3;l++){const p=[];for(let i=0;i<=n*2;i++)p.push([-w+i*s/2,(i%2?t:t+h*.42)+l*h*.27]);line(p,l===1?1.2:2.4)}
    if(kind==='dots')for(let l=-2;l<=2;l++)for(let i=0;i<n-Math.abs(l);i++)dot((i-(n-Math.abs(l)-1)/2)*s,c+l*h*.2,l?1.9:3);
    if(kind==='ladder'){line([[-w,t],[w,t]],2.4);line([[-w,b],[w,b]],2.4);for(let i=0;i<=n;i++)line([[-w+i*s,t],[-w+i*s,b]],1.4);for(let i=0;i<n;i++)i%2?dot(-w+(i+.5)*s,c,2.2):line([[-w+i*s,b],[-w+(i+1)*s,t]],1.2)}
    if(kind==='diamond'){const N=2*Math.max(1,Math.round(w/h*.8/2))+1,d=w/N;for(let i=0;i<N;i++){const x=-w+d*(2*i+1),dm=z=>[[x,c-h/2*z],[x+d*z,c],[x,c+h/2*z],[x-d*z,c]];add(dm(1),{c:1,w:2.2});if(detail>1)add(dm(.68),{c:1,w:1.2});i%2?dot(x,c,2.6):solid(dm(.34))}}
    if(kind==='comb'){line([[-w,b],[w,b]],2.6);for(let i=0;i<=n;i++){const x=-w+i*s,v=t+h*.35*Math.abs(x)/w;line([[x,b],[x,v]],1.6);dot(x,v-4,2)}}
    if(kind==='plant')for(const x of[-w*.7,0,w*.7]){line([[x,b],[x,t]],2);dot(x,t-3,2.4);for(let i=1;i<=2+detail/2;i++){const v=b-h*i/(3.4+detail/2),l=Math.min(w*.28,h*.36)*(1.1-i*.13);line([[x-l,v-l*.8],[x,v],[x+l,v-l*.8]],1.6);dot(x-l,v-l*.8-2,1.7);dot(x+l,v-l*.8-2,1.7)}}
    if(kind==='eyes'){const N=2*Math.max(1,Math.round(w/h*.9/2))+1,d=w/N;for(let i=0;i<N;i++){const x=-w+d*(2*i+1),z=Math.min(d*.72,h*.36);add(circ(x,c,z),{c:1,w:2});dot(x,c,z*.35);for(let j=0;j<8;j++){const p=P(z+4,j*PI/4);dot(x+p[0],c+p[1],1.4)}}}
    for(const e of[-1,1])for(let l=-1;l<=1;l++)dot(e*(w+10+(l?0:6)),c+l*h*.24,l?1.7:2.4);
    y+=H}
  for(let l=0;l<4;l++)for(let i=0;i<4-l;i++)dot((i-(3-l)/2)*13,y+6+l*10,2.8-l*.3);
},
ambi(R,count,detail){
  const pair=R.is(.4),one=(r,n,x,y,a,mir)=>{const put=p=>xf(mir?flip(p):p,x,y,a),o=ambi(r),mode=R.of(['lotus','round','ogee']);
    along(o,n,(u,v,g,i)=>{shape(put(xf(petal(r*.27,Math.min(r*.12,8.6*r/n*.52),mode,9),u,v,g)),{w:1.3});if(i%2===0||detail>2){const z=put(xf([[0,-r*.34]],u,v,g))[0];dot(z[0],z[1],Math.max(1.2,r*.018))}});
    shape(put(o),{w:2.6});const mid=R.of(['beads','rope','teeth']);
    shape(put(ambi(r,.88)),{w:1.2});
    along(ambi(r,mid==='teeth'?.7:.79),Math.round(n*1.4),(u,v,g)=>{if(mid==='beads'){const z=put([[u,v]])[0];dot(z[0],z[1],r*.026)}
      if(mid==='rope')line(put(xf([[-r*.04,r*.06],[r*.04,-r*.06]],u,v,g)),1.3);if(mid==='teeth')solid(put(xf([[-r*.05,0],[0,-r*.13],[r*.05,0]],u,v,g)))});
    shape(put(ambi(r,.7)),{w:2});if(detail>1)shape(put(ambi(r,.63)),{w:1});
    const tip=ambi(r,.7),c=put([[0,r*.02]])[0],k=R.of([6,8,10]);
    const heart=ambi(r,.63),N=heart.length;for(let i=0;i<4+detail;i++){const j=Math.round(N/2*(.47+i*.4/(4+detail))),A=heart[j],B=heart[N-1-j],m=[(A[0]+B[0])/2,(A[1]+B[1])/2],nx=heart[Math.min(N/2-1,j+3)],ny=heart[N-1-Math.min(N/2-1,j+3)],q=[(nx[0]+ny[0])/2,(nx[1]+ny[1])/2];line(put([A,q,B]),1.3);if(detail>2){const z=put([m])[0];dot(z[0],z[1],r*.016)}}
    if(detail>2)for(let i=0;i<k*2;i++){const p=P(r*.51,i/k*PI);dot(c[0]+p[0],c[1]+p[1],r*.018)}
    for(let i=0;i<k;i++)shape(xf(petal(r*.45,r*.13,'lotus',10),c[0],c[1],i/k*2*PI),{w:1.5});
    for(let i=0;i<k;i++)solid(xf(petal(r*.3,r*.05,'lotus',8),c[0],c[1],i/k*2*PI));
    shape(circ(...c,r*.12),{w:1.4});dot(...c,r*.055)};
  const n=16+count*3;
  if(pair){one(62,n,-66,34,-.12,true);one(62,n,66,34,.12,false);
    for(let i=0;i<3+Math.min(3,detail);i++)shape(xf(petal(64-i*9,15-i*2.2,'ogee'),0,150-i*24,0),{w:1.8});dot(0,166,4);dot(0,177,2.6);dot(0,186,1.6)}
  else{const m=R.is(.5),s=m?-1:1;
    /* trailing vine */
    const v=cub([s*-60,140],[s*-190,120],[s*-175,-60],[s*-70,-150],26);line(v,2);
    for(let i=2;i<v.length;i+=2){const a=v[i-1],b=v[i],g=Math.atan2(b[0]-a[0],-(b[1]-a[1]));for(const e of[-1,1]){const l=xf(petal(20-i*.35,5.2,'lotus',9),b[0],b[1],g+e*.85);(i/2)%2?solid(l):shape(l,{w:1.3})}}
    flower(v[26][0],v[26][1],23,8);one(96,n+6,s*10,44,s*.14,m)}
},
mor(R,count,detail){
  const n=7+count,bx=0,by=62,rows=2+(detail>2?1:0),span=1.72;
  for(let r=0;r<rows;r++){const len=[232,178,126][r],k=n-r,ty=R.of(['ring','drop','sun']);
    for(let i=0;i<k;i++){const j=i%2?k-1-(i>>1):i>>1,a=(j/(k-1)*2-1)*span*(1-r*.05),wd=len*Math.sin(span/(k-1))*.86,put=p=>xf(p,bx,by,a);
      shape(put(petal(len,wd,'feather',22)),{w:1.8});line(put([[0,-len*.3],[0,-len*.66]]),1.4);
      for(let q=0;q<2+detail*2;q++){const v=.42+q*.24/(2+detail*2),l=wd*prof.feather(v+.06)*.8;for(const s of[-1,1])line(put([[0,-len*v],[s*l,-len*(v+.06)]]),.9)}
      const c=[0,-len*.81],e=wd*.68;
      if(ty==='drop'){solid(put(petal(e*2.5,e,'lotus').map(([x,y])=>[x,y-len*.81+e])));const z=put([[0,-len*.8]])[0];add(circ(z[0],z[1],e*.52),{c:1,k:1});dot(z[0],z[1],e*.26)}
      else{const z=put([c])[0];if(ty==='ring'){add(circ(z[0],z[1],e),{c:1,w:1.3});dot(z[0],z[1],e*.72);add(circ(z[0],z[1],e*.4),{c:1,k:1});dot(z[0],z[1],e*.2)}
        else{for(let q=0;q<10;q++){const A=P(e*.62,q*PI/5),B=P(e,q*PI/5);line([[z[0]+A[0],z[1]+A[1]],[z[0]+B[0],z[1]+B[1]]],1.1)}dot(z[0],z[1],e*.45)}}
      if(!r){const z=put([[0,-len-6]])[0];dot(z[0],z[1],2.3)}}}
  /* legs, then body over the fan */
  for(const x of[4,24]){line([[x,100],[x-3,146]],3);for(const t of[-13,-4,9])line([[x-3,146],[x-3+t,154]],2.2)}
  const sp=cub([64,78],[20,124],[-50,86],[-26,26],24).concat(cub([-26,26],[-12,-4],[12,-30],[-10,-54],18).slice(1)),K=[[0,1],[.15,15],[.36,29],[.55,22],[.72,11],[.88,8],[1,8.5]];
  const w=t=>{let i=0;while(i<K.length-2&&K[i+1][0]<t)i++;const[a,b]=K[i],[c,d]=K[i+1],u=(t-a)/(c-a),e=u*u*(3-2*u);return b+(d-b)*e};
  const body=ribbon(sp,w);add(ribbon(sp,t=>w(t)+4),{c:1,k:1});shape(body,{w:2.8});
  const M=sp.length,N=body.length,dark=R.is(.55);
  if(dark)solid(ribbon(sp.slice(24),t=>w(.56+t*.44)));
  for(let i=4;i<(dark?24:M-3);i+=detail>2?2:3){const A=body[i],B=body[N-1-i],q=sp[Math.min(M-1,i+2)],m=sp[i];line(cub(A,[(A[0]+q[0])/2,(A[1]+q[1])/2],[(B[0]+q[0])/2,(B[1]+q[1])/2],B,8),1.3);if(i<26){dot((A[0]+m[0])/2,(A[1]+m[1])/2,1.4);dot((B[0]+m[0])/2,(B[1]+m[1])/2,1.4)}}
  const cr=R.of([3,5]);for(let i=0;i<cr;i++){const a=(i-(cr-1)/2)*.32+.1,A=P(9,a),B=P(30,a);line([[-12+A[0],-60+A[1]],[-12+B[0],-60+B[1]]],1.5);dot(-12+B[0],-60+B[1],3)}
  shape([[-21,-66],[-43,-56],[-21,-53]],{f:1,k:0});shape(circ(-12,-60,11.5),{w:2.6});shape(petal(9,3,'lotus',8).map(([x,y])=>[y-10,x-61]),{w:1});dot(-14.5,-61,2);
},
band(R,count,detail){
  const L=360,n=2*(5+count),u=2*L/n,mid=R.r(34,42)*(1+detail*.03),main=R.of(['ambi','lotus','diamond','round']);
  const X=i=>-L+u*(i+.5);
  for(const y of[-mid,mid])line([[-L,y],[L,y]],2.6);
  for(let i=0;i<n;i++){const x=X(i),h=mid*.86,w=u*.5;
    if(main==='ambi'){const r=Math.min(w*.62,h*.5),f=i%2?1:-1,put=p=>xf(p,x,f*r*.55,f<0?PI:0);shape(put(ambi(r)),{w:2});shape(put(ambi(r,.72)),{w:1.1});solid(put(ambi(r,.42)));dot(x+w,-f*h*.62,2.6);dot(x+w,-f*h*.28,1.8)}
    if(main==='lotus'){for(const a of[-1.15,1.15,-.6,.6,0]){shape(xf(petal(h*(a?1.35:1.6),Math.min(w*.34,h*.32),'lotus'),x,h*.78,a*Math.min(1,w/h)),{w:1.8})}solid(xf(petal(h*.9,w*.14,'lotus'),x,h*.6));line(cub([x-w,h*.95],[x-w*.4,h*.7],[x+w*.4,h*.7],[x+w,h*.95]),1.6);dot(x+w,-h*.62,2.6);dot(x+w,-h*.3,1.7)}
    if(main==='diamond'){const d=z=>[[x,-h*z],[x+w*z,0],[x,h*z],[x-w*z,0]];shape(d(1),{w:2});shape(d(.76),{w:1.1});i%2?solid(d(.46)):flower(x,0,Math.min(w,h)*.46,6);for(const s of[-1,1])solid([[x+w-w*.42,s*mid],[x+w,s*mid*.45],[x+w+w*.42,s*mid]])}
    if(main==='round'){const r=Math.min(w*.92,h);shape(circ(x,0,r),{w:2});flower(x,0,r*.84,R.i(6,6)+(i%2)*2,'lotus');for(const s of[-1,1]){solid(xf(petal(h*.42,3.6,'lotus',8),x+w,s*h*.98,s>0?0:PI))}}
  }
  let y=mid;const kinds=['tri','bead','wave','leaf','rope'];let prev='';
  for(let s=0;s<Math.ceil(detail/2)+0;s++){const h=R.r(12,18),k=prev=R.of(kinds.filter(z=>z!==prev)),m=n*(k==='bead'?4:k==='wave'?1:3),v=2*L/m;
    for(const e of[-1,1]){const Y=t=>e*(y+h*t);
      for(let i=0;i<m;i++){const x=-L+v*(i+.5);
        if(k==='tri')solid([[x-v/2,Y(0)],[x,Y(.82)],[x+v/2,Y(0)]]);
        if(k==='bead')i%2?dot(x,Y(.5),Math.min(v*.42,h*.26)):add(circ(x,Y(.5),Math.min(v*.42,h*.28)),{c:1,w:1.1});
        if(k==='wave'){const p=[];for(let q=0;q<=14;q++)p.push([x-v/2+v*q/14,Y(.5+.3*sin(q/14*2*PI))]);line(p,1.6);dot(x-v/4,Y(.22),1.8);dot(x+v/4,Y(.78),1.8)}
        if(k==='leaf'){const l=xf(petal(v*.9,h*.24,'lotus',9),x-v/2,Y(.5),PI/2+(i%2?.3:-.3));i%2?shape(l,{w:1.1}):solid(l)}
        if(k==='rope')line(cub([x-v/2,Y(.12)],[x,Y(.12)],[x,Y(.88)],[x+v/2,Y(.88)],8),1.8)}
      line([[-L,Y(1)],[L,Y(1)]],2)}
    y+=h}
  const hang=R.is(.6),m=n*2,v=2*L/m;
  for(const e of hang?[1]:[-1,1])for(let i=0;i<m;i++){const x=-L+v*(i+.5),l=i%2?20:12;line([[x,e*y],[x,e*(y+l*.4)]],1.4);const p=petal(l,Math.min(4.6,v*.3),'lotus',10).map(([a,b])=>[x+a,e*(y+l*.3-b)]);i%2?shape(p,{w:1.5}):solid(p);dot(x,e*(y+l*1.3+5),1.8)}
  if(hang)for(let i=0;i<m;i++){const x=-L+v*(i+.5),p=[];for(let q=0;q<=8;q++)p.push([x-v/2+v*q/8,-(y+8*sin(PI*q/8))]);line(p,1.6);dot(x,-(y+13),1.6)}
}};
/* ---------- the six Bengal styles ---------- */
const spiral=(L,turn,p=1.7,N=30)=>{const o=[[0,0]];let x=0,y=0;for(let i=1;i<=N;i++){const t=i/N,a=turn*t**p,d=L/N*(1-.6*t);x+=d*sin(a);y-=d*cos(a);o.push([x,y])}return o};
const keyed=K=>t=>{let i=0;while(i<K.length-2&&K[i+1][0]<t)i++;const[a,b]=K[i],[c,d]=K[i+1],u=Math.max(0,Math.min(1,(t-a)/(c-a))),e=u*u*(3-2*u);return b+(d-b)*e};
const seg=(a,b,n=16)=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);
const box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
/* several parts, one outline: stroke them all, then cut out every inside */
const union=(parts,w=5)=>{for(const p of parts)shape(p,{w});for(const p of parts)add(p,{c:1,k:1})};
Object.assign(G,{
alpona(R,count,detail){
  const n=5+Math.round(count*.5),turn=R.r(4.4,5.4),r=R.r(58,72),tip=R.is(.5);
  for(let j=0;j<n;j++){const t=(j+.5)/n*2*PI,o=P(r+10,t),put=p=>xf(p,o[0],o[1],t),len=112;
    line(put([[0,0],[0,-len*.8]]),2);
    for(let i=0;i<4+detail;i++)for(const s of[-1,1])solid(put(xf(petal(17-i*.8,4,'lotus',9),0,-26-i*(len-40)/(4+detail),s*.62)));
    solid(put(xf(petal(20,4.6,'lotus',9),0,-len*.78)))}
  for(let j=0;j<n;j++)for(const s of[-1,1]){const t=j/n*2*PI,o=P(r+8,t),sp=spiral(Math.min(190,1180/n),s*turn,2.1),put=p=>xf(p,o[0],o[1],t+s*.1);
    solid(put(ribbon(sp,u=>5.4*(1-u*.7))));const e=put([sp[sp.length-1]])[0];dot(e[0],e[1],4);
    for(let i=4;i<17;i+=detail>3?2:3){const a=sp[i-1],b=sp[i+1],g=Math.atan2(b[0]-a[0],-(b[1]-a[1])),d=put([[sp[i][0]-s*8*cos(g),sp[i][1]-s*8*sin(g)]])[0];if(i<11)dot(d[0],d[1],1.9)}}
  for(let j=0;j<n;j++){const t=j/n*2*PI,a=P(r+100,t);tip?flower(a[0],a[1],16,6):(solid(xf(petal(24,7,'ogee'),a[0],a[1],t)));const b=P(r+(tip?122:132),t);dot(b[0],b[1],2.6)}
  shape(circ(0,0,r+12),{w:3.4});const q=n*4;for(let j=0;j<q;j++){const p=P(r+5,j/q*2*PI);dot(p[0],p[1],2.1)}
  shape(circ(0,0,r-2),{w:2});const m=R.of([8,10,12]);
  for(const[k,f]of[[.97,.5],[.72,0]])for(let j=0;j<m;j++){const t=(j+f)/m*2*PI;shape(xf(petal(r*k,r*k*2.3/m,'lotus'),0,0,t),{w:2.2});if(detail>1)line(xf([[0,-r*k*.55],[0,-r*k*.84]],0,0,t),1.5)}
  shape(circ(0,0,r*.24),{w:2.2});for(let j=0;j<6;j++){const p=P(r*.13,j*PI/3);dot(p[0],p[1],1.8)}dot(0,0,2)},
pencha(R,count,detail){
  const w=keyed([[0,54],[.1,74],[.3,80],[.42,72],[.62,86],[.85,66],[1,46]]),at=y=>w((y+140)/290);
  for(const s of[-1,1]){shape(xf(petal(58,17,'lotus'),s*46,-118,s*.42),{w:2.8});solid(xf(petal(34,7,'lotus'),s*49,-126,s*.42));
    for(const a of[-.5,0,.5])shape(xf(petal(24,6,'round'),s*28,146,PI+a),{w:2})}
  shape(ribbon(seg([0,-140],[0,150],40),w),{w:3.4});
  const rows=4+Math.round(count*.6),h=132/rows,mode=R.of(['u','leaf','dot']);
  for(let i=0;i<rows;i++){const y=6+i*h,W=at(y)*.62,n=5-(i%2),d=2*W/n;for(let j=0;j<n;j++){const x=-W+d*(j+.5);
    if(mode==='leaf')shape(xf(petal(h*1.15,d*.4,'lotus',10),x,y,PI),{w:1.6});else line(cub([x-d/2,y],[x-d/2,y+h*1.05],[x+d/2,y+h*1.05],[x+d/2,y],10),1.8);
    dot(x,y+h*.36,mode==='dot'?3.2:1.9)}}
  for(const s of[-1,1]){const pt=p=>xf(p,s*72,-22,PI-s*-.06);shape(pt(petal(164,31,'round',26)),{w:3});
    for(let i=0;i<4+detail;i++){const v=.16+i*.7/(4+detail),W=31*prof.round(v)*.9,y=-164*v;line(pt(cub([-W,y],[-W*.4,y-15],[W*.4,y-15],[W,y],8)),1.7);dot(...pt([[0,y+2]])[0],2.2)}}
  line(cub([-73,-14],[-40,8],[40,8],[73,-14]),2.6);for(let i=-4;i<=4;i++)dot(i*14,-1-Math.abs(i)*1.6-5,2.2);
  const n=R.of([12,14,16]);for(const s of[-1,1]){shape(circ(s*37,-70,37),{w:3});for(let i=0;i<n;i++){const t=i/n*2*PI,p=P(20,t);const q=xf(petal(15,3.9,'lotus',8),s*37+p[0],-70+p[1],t);i%2&&detail>2?shape(q,{w:1.2}):solid(q)}dot(s*37,-70,17);add(circ(s*37,-70,11),{c:1,k:1});dot(s*37,-70,6.5)}
  shape(xf(petal(36,10,'lotus'),0,-70,PI),{w:2.6});solid(xf(petal(22,4.5,'lotus'),0,-66,PI));
  flower(0,-120,15,8);for(const s of[-1,1])for(let i=0;i<3;i++)dot(s*(24+i*11),-124+i*3,2.4)},
machh(R,count,detail){
  const w=keyed([[0,3],[.12,26],[.36,45],[.6,36],[.86,13],[1,10]]),kind=R.of(['u','dia']);
  const fish=put=>{const a=(p,o)=>add(put(p),o),d=(x,y,r)=>dot(...put([[x,y]])[0],r);
    for(const s of[-1,1]){a(xf(petal(72,19,'ogee'),104,0,PI/2+s*.62),{c:1,k:1,w:2.6});for(const v of[.3,.44,.58,.72])a(xf([[0,-72*v],[s*13*(1-Math.abs(v-.5)),-72*v-9]],104,0,PI/2+s*.62),{w:1.4});
      a(xf(petal(48,14,'lotus'),22,s*36,s>0?PI-.75:.75),{c:1,k:1,w:2.2});for(const e of[-.14,0,.14])a(xf([[0,-14],[0,-39]],22,s*36,(s>0?PI-.75:.75)+e),{w:1.2})}
    for(let i=0;i<7;i++)a(xf(petal(17,6,'round',9),-52+i*13,-w((86+i*13)/260)+5,.4),{c:1,k:1,w:1.5});
    a(ribbon(seg([-138,0],[122,0],40),w),{c:1,k:1,w:3.2});
    const s=22-count*.95;let c=0;for(let x=-66;x<108;x+=s*.8,c++){const W=w((x+138)/260)-4;for(let j=-9;j<=9;j++){const y=(j+(c%2)/2)*s;if(Math.abs(y)+s*.46>W)continue;
      if(kind==='u')a(cub([x,y-s*.46],[x+s*.72,y-s*.42],[x+s*.72,y+s*.42],[x,y+s*.46],8),{w:1.5});else a([[x,y-s*.42],[x+s*.5,y],[x,y+s*.42],[x-s*.5,y]],{c:1,w:1.4});if(detail>1)d(x+(kind==='u'?s*.2:0),y,1.5)}}
    a(cub([-78,-39],[-60,-16],[-60,16],[-78,39]),{w:2.6});a(cub([-84,-36],[-68,-15],[-68,15],[-84,36]),{w:1.3});
    a(circ(-102,-9,9.5),{c:1,w:2.2});d(-103,-9,4.6);a(cub([-136,3],[-126,9],[-120,9],[-113,6],6),{w:2});for(const q of[0,1,2])d(-88+q*2,10+q*7-4,1.9)};
  if(R.is(.5)){for(const s of[-1,1])fish(p=>xf(p,0,s*62,s>0?PI-.12:-.12));for(const s of[-1,1])flower(s*176,s*-6,14,8);dot(0,0,4);for(const s of[-1,1])dot(s*13,0,2.6)}
  else{fish(p=>xf(p,0,-26,-.1));const L=150;for(let r=0;r<2+(detail>2);r++){const q=[];for(let i=0;i<=80;i++)q.push([-L+r*18+i/80*(2*L-r*36),62+r*15+5*sin(i/80*PI*2*(8-r))]);line(q,2.4-r*.5)}
    for(const a of[-1.05,1.05,-.55,.55,0])shape(xf(petal(a?46:54,12,'lotus'),0,124+0,a),{w:2.2});for(const s of[-1,1]){const sp=spiral(74,s*-5);solid(xf(ribbon(sp,u=>3.2*(1-u*.7)),s*16,122,s*1.75))}
    for(let i=0;i<5;i++)dot(-148-(i%2)*9,-60+i*9,2.6-i*.3)}},
ghora(R,count,detail){
  const N=keyed([[0,37],[.5,25],[1,20]]),nk=cub([-52,34],[-62,-10],[-70,-56],[-70,-112],24),leg=x=>ribbon(seg([x,40],[x+(x<0?-3:3),172],14),keyed([[0,17],[.55,12.5],[.86,12],[1,17]]));
  const tail=cub([88,8],[126,-6],[126,54],[108,98],18);shape(ribbon(tail,u=>9*(1-u*.35)),{w:2.6});for(let i=3;i<18;i+=3)line([[tail[i][0]-8,tail[i][1]-1],[tail[i][0]+8,tail[i][1]+3]],1.6);
  union([leg(-30),leg(52)],5);
  union([leg(-66),leg(86),ribbon(seg([-90,30],[104,30],30),keyed([[0,8],[.12,35],[.5,33],[.88,37],[1,8]])),ribbon(nk,N),ribbon(cub([-60,-122],[-84,-126],[-108,-104],[-138,-82],16),keyed([[0,18],[.35,20],[.8,12],[1,8]])),xf(petal(62,10,'lotus'),-70,-128,-.1),xf(petal(62,10,'lotus'),-52,-124,.16)],6);
  solid(xf(petal(42,4.4,'lotus'),-70,-138,-.1));solid(xf(petal(42,4.4,'lotus'),-52,-134,.16));
  const rings=3+Math.round(count*.7);for(let i=0;i<rings;i++){const j=3+i*17/rings,k=Math.floor(j),c=nk[k],h=N(k/24)-2;line(cub([c[0]-h,c[1]-2],[c[0]-h*.5,c[1]+9],[c[0]+h*.5,c[1]+9],[c[0]+h,c[1]-2],10),i%2?1.4:2.8);if(i%2)for(let q=-2;q<=2;q++)dot(c[0]+q*h*.34,c[1]+11-Math.abs(q)*2,1.9)}
  for(let i=5;i<23;i+=2){const c=nk[i],h=N(i/24);shape(xf(petal(15,5,'round',8),c[0]+h-1,c[1],1.15),{w:1.6})}
  add(circ(-92,-112,6.4),{c:1,w:2});dot(-92,-112,3);line([[-137,-77],[-120,-86]],1.8);dot(-133,-89,1.7);line(cub([-109,-122],[-101,-108],[-100,-98],[-106,-88]),2);line(cub([-117,-116],[-110,-104],[-109,-96],[-114,-86]),1.2);
  const sh=[[-14,-4],[54,-4],[54,40],[20,60],[-14,40]];shape(sh,{w:2.6});shape(xf(sh,4,4.6,0,.8),{w:1.2});flower(20,22,17,R.of([6,8]));for(let i=0;i<=6;i++){const x=-14+i*68/6,y=i<3?40+i*6.7:60-(i-3)*6.7;line([[x,y+2],[x,y+7]],1.4);dot(x,y+9,2)}
  flower(-60,26,17,8);if(detail>1)flower(80,28,14,8);
  for(const x of[-69,-33,55,89])for(let i=0;i<1+detail/2;i++){const y=94+i*20;line([[x-11,y],[x+11,y]],2.2);line([[x-11,y+7],[x+11,y+7]],1.2);dot(x-5,y+3.5,1.3);dot(x+5,y+3.5,1.3)}
  line([[-104,180],[122,180]],3);for(let i=0;i<=12;i++)i%2?dot(-104+i*226/12,188,2.4):solid([[-110+i*226/12,184],[-104+i*226/12,194],[-98+i*226/12,184]]);
  if(R.is(.5))for(const s of S)s.p=flip(s.p)},
mandir(R,count,detail){
  const arch=(x,y,w,h,f)=>{const o=[[x-w,y]];const c=5;for(let i=0;i<c;i++)for(let e=0;e<=6;e++){const t=(i+e/6)/c,a=-PI/2+PI*t,r=1-.16*(1-sin(PI*e/6));o.push([x+w*sin(a)*r,y-h+w*1.15-w*1.15*cos(a)*r])}o.push([x+w,y]);f?solid(o):shape(o,{w:2})};
  const eave=(x,y,w,s,h)=>{const top=cub([x-w*.86,y-h+s*.8],[x-w*.4,y-h-s*.5],[x+w*.4,y-h-s*.5],[x+w*.86,y-h+s*.8],18),bot=cub([x+w,y+s],[x+w*.45,y-s*.5],[x-w*.45,y-s*.5],[x-w,y+s],18);shape([...top,...bot],{w:2.8});const z=cub([x-w*.94,y+s-5],[x-w*.45,y-s*.5-5],[x+w*.45,y-s*.5-5],[x+w*.94,y+s-5],14);line(z,1.2);return z};
  const tower=(x,y,w,h)=>{shape(box(x-w,y-h*.4,x+w,y),{w:2.4});arch(x,y,w*.45,h*.32,1);const p=petal(h*.62,w*1.02,'round',20).slice(3,-2).map(([a,b])=>[x+a,y-h*.36+b]);shape(p,{w:2.6});for(let i=1;i<4+detail;i++){const v=.12+i*.76/(4+detail),W=w*prof.round(v);line(cub([x-W,y-h*.36-h*.62*v],[x-W*.4,y-h*.36-h*.62*v-4],[x+W*.4,y-h*.36-h*.62*v-4],[x+W,y-h*.36-h*.62*v],8),1.4)}
    eave(x,y-h*.4,w*1.25,5,6);const t=y-h*.98;line([[x,t+2],[x,t-20]],2);add(circ(x,t-3,w*.2),{c:1,k:1,w:1.8});dot(x,t-11,3);solid([[x,t-21],[x+13,t-17],[x,t-13]])};
  const five=count>3||R.is(.4);if(five)for(const s of[-1,1])tower(s*82,-6,19,70);tower(0,-22,31,124);
  shape(box(-104,8,104,142),{w:3});
  const cols=6+count,d=196/cols,tile=(x,y,s,k)=>{add(box(x-s,y-s,x+s,y+s),{c:1,w:1.1});if(k===0)flower(x,y,s*.86,6);if(k===1)solid([[x,y-s*.7],[x+s*.7,y],[x,y+s*.7],[x-s*.7,y]]);if(k===2){add(circ(x,y,s*.62),{c:1,w:1.2});dot(x,y,s*.28)}};
  const k=R.i(0,2);for(let i=0;i<cols;i++)tile(-98+d*(i+.5),44,Math.min(9,d*.44),(i+k)%3);
  line([[-104,56],[104,56]],2);
  for(const x of[-58,0,58]){arch(x,142,22,74);arch(x,142,17,62,1);for(let i=0;i<5;i++){const a=-1.1+i*.55;dot(x+27*sin(a),93-27*cos(a),1.8)}}
  for(const x of[-93,-29,29,93]){shape(box(x-6,72,x+6,142),{w:2});for(let i=0;i<2+detail;i++)line([[x-6,80+i*56/(2+detail)],[x+6,80+i*56/(2+detail)]],1.2)}
  eave(0,12,124,17,24);for(let i=0;i<13;i++){const t=i/12*2-1;dot(t*104,-8+t*t*14-1,2)}
  shape(box(-118,142,118,154),{w:2.6});for(let i=0;i<20;i++)dot(-112+i*224/19,148,2);shape(box(-130,154,130,168),{w:2.6});for(let i=0;i<24;i++){const x=-124+i*248/23;solid([[x-4,166],[x,157],[x+4,166]])}},
pala(R,count,detail){
  const L=cub([-88,104],[-158,-50],[-84,-122],[0,-172],26),A=L.concat(flip(L).reverse().slice(1)),mid=k=>xf(A,0,-20*(1-k),0,k),n=24+count*3,hook=R.of([.9,.5,1.2]);
  along(A,n,(x,y,a)=>{const s=x<-2?1:x>2?-1:0,f=spiral(27,s*hook,1.6,10);solid(xf(ribbon(f,u=>5.6*Math.sin(PI*Math.min(1,.28+u*.72))),x,y,a))});
  const top=xf(petal(34,10,'ogee'),0,-170);shape(top,{w:2.2});dot(0,-210,2.6);
  shape(A,{w:3});const m=mid(.92),q=mid(.84);along(m,n*2,(x,y)=>dot(x,y,2.3));shape(q,{w:2.2});
  if(detail>2)shape(mid(.8),{w:1.1});
  /* scrolling vine on both sides */
  for(const s of[-1,1]){const v=cub([s*8,86],[s*92,70],[s*78,-34],[s*34,-78],24);line(v,2.2);for(let i=4;i<24;i+=4){const a=v[i-1],b=v[i+1],g=Math.atan2(b[0]-a[0],-(b[1]-a[1])),e=(i/4)%2?1:-1,sp=spiral(30,e*5,1.4,18);solid(xf(ribbon(sp,u=>2.3*(1-u*.6)),v[i][0],v[i][1],g+e*.6));if(detail>1)solid(xf(petal(13,3.6,'lotus',8),v[i][0],v[i][1],g-e*.9))}flower(v[24][0]-s*4,v[24][1]-8,13,8)}
  /* lotus in the middle */
  line([[-2,86],[-2,30]],2.4);line([[2,86],[2,30]],2.4);const z=R.r(1.15,1.35);
  for(const a of[-z,z,-z*.68,z*.68,-z*.34,z*.34,0]){const l=a?66-Math.abs(a)*9:76;shape(xf(petal(l,14,'lotus'),0,34,a),{w:2.3});for(let i=0;i<detail;i++)line(xf([[0,-l*.35],[(i-(detail-1)/2)*3.4,-l*.72]],0,34,a),1)}
  shape(cub([-25,30],[-16,48],[16,48],[25,30]),{w:2.2});
  /* double-lotus pedestal */
  add(box(-128,84,128,176),{c:1,k:1});const p=9+2*Math.round(count/4),d=236/p;
  for(let i=0;i<p;i++){const x=-118+d*(i+.5),t=(x/118)*.24;for(const s of[-1,1]){const o=y=>s<0?y:260-y,pl=f=>xf(petal(37*f,d*.56*f,'lotus',12),x*.93,s<0?127:133,s<0?t:PI-t);shape(pl(1),{w:2.2});solid(pl(.6))}}
  shape(box(-114,123,114,137),{w:2.4});for(let i=0;i<22;i++)dot(-108+i*216/21,130,2.6);
  line([[-104,86],[104,86]],2.6);line([[-122,174],[122,174]],3);line([[-122,180],[122,180]],1.4)}
});
const STY=[
 {id:'mandala',n:'Mandala',c:'Petals',w:'sitara',d:'Rings of petals, beads and lattice turning around one centre, the shape at the heart of many mehndi palms. Suits the back of the hand, shoulder or upper back.'},
 {id:'kolam',n:'Kolam',c:'Dots across',w:'pongal',d:'In Tamil Nadu, kolams are drawn at the doorstep in rice flour. In the sikku kind, lines loop around a grid of dots, or pulli, without touching one.'},
 {id:'godna',n:'Godna',c:'Rows',w:'mitti',d:'Godna is Hindi for tattooing, a practice long carried by women of the Baiga, Gond and other communities. This style borrows its dots, combs and hand-poked straight lines.'},
 {id:'ambi',n:'Ambi',c:'Fringe',w:'keri',d:'The curled mango shape on Kashmiri shawls and Banarasi saris, known in English as paisley. It bends well around a forearm or collarbone.'},
 {id:'mor',n:'Mor',c:'Feathers',w:'saawan',d:'The peacock, India’s national bird and the one that dances for the monsoon. It needs space, so give the feather eyes room to breathe.'},
 {id:'band',n:'Bajuband',c:'Repeats',w:'jhumka',d:'Named for the armlet worn above the elbow. Border strips like those on a sari’s edge stack into a cuff that wraps all the way round.'}];
for(const s of STY)s.r='india';
STY.push(
 {id:'alpona',r:'bengal',n:'Alpona',c:'Curls',w:'lokkhi',d:'Floor art painted freehand in white rice paste for Lakshmi Puja and other household festivals. A lotus sits in the middle, with curling vines and ears of paddy around it.'},
 {id:'pencha',r:'bengal',n:'Pencha',c:'Feather rows',w:'natungram',d:'The painted wooden owl carved in Natungram, Bardhaman. The owl carries the goddess Lakshmi, so it stands for good fortune in the home.'},
 {id:'machh',r:'bengal',n:'Machh',c:'Scales',w:'ilish',d:'Fish mean plenty in Bengal and are part of its wedding gifts. The bold outline and big round eye nod to Kalighat paintings.'},
 {id:'ghora',r:'bengal',n:'Bankura horse',c:'Neck rings',w:'panchmura',d:'The long-necked terracotta horse made by the potters of Panchmura, Bankura, and left as an offering at village shrines.'},
 {id:'mandir',r:'bengal',n:'Bishnupur',c:'Tiles',w:'bishnupur',d:'The terracotta temples of the Malla kings, mostly from the 1600s and 1700s, with curved roofs shaped like a thatched Bengal hut and walls of carved tiles.'},
 {id:'pala',r:'bengal',n:'Pala lotus',c:'Flames',w:'pala',d:'The oldest source here. It borrows the flame-edged halo, vine scrolls and double-lotus base of stone sculpture from Pala-era Bengal, about the 8th to 12th centuries.'});
const cache=new Map();
function make(d){const k=[d.style,d.word,d.count,d.detail].join('|');if(cache.has(k))return cache.get(k);
  S=[];G[d.style](rng(d.style+':'+d.word.trim().toLowerCase()),+d.count,+d.detail);
  let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const s of S)for(const[x,y]of s.p){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);e=Math.max(e,y)}
  const out={s:S,b:[a-4,b-4,c+4,e+4]};if(cache.size>90)cache.clear();cache.set(k,out);return out}

/* ---------- drawing ---------- */
function paint(x,art,map,col,lw,from=0,to=art.s.length){x.lineJoin=x.lineCap='round';x.fillStyle=x.strokeStyle=col;
  for(let i=from;i<to;i++){const s=art.s[i],q=map(s.p,s.c);x.beginPath();for(const[u,v,up]of q)up?x.moveTo(u,v):x.lineTo(u,v);
    if(s.k){x.globalCompositeOperation='destination-out';x.fill();x.globalCompositeOperation='source-over'}
    if(s.f)x.fill();if(s.w){x.lineWidth=Math.max(.35,s.w*lw);x.stroke()}}}
function thumb(cv,d,col){const r=Math.min(2,devicePixelRatio||1),W=cv.clientWidth*r,H=cv.clientHeight*r;if(!W)return;cv.width=W;cv.height=H;const a=make(d),isB=d.style==='band',b=isB?[-150,a.b[1],150,a.b[3]]:a.b,k=Math.min(W/(b[2]-b[0]),H/(b[3]-b[1]))*.95,cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
  paint(cv.getContext('2d'),a,(p,c)=>{const q=p.map(([x,y],i)=>[W/2+(x-cx)*k,H/2+(y-cy)*k,!i]);if(c)q.push([q[0][0],q[0][1]]);return q},col,k*(d.weight/10||1))}

/* ---------- bodies ---------- */
const INK=[['Black','#14141a'],['Indigo','#1d2a6b'],['Godna green','#0d4038'],['Mehndi','#6d2010'],['Alta red','#b3112b']];
const SKIN=[['Light','#e6b88f','#c98f66','#f5d2ae'],['Wheat','#cf976a','#ab7147','#e6b58b'],['Tan','#b0764a','#8a5531','#cb946a'],['Brown','#875433','#653a20','#a87350'],['Deep','#613a26','#452514','#815239']];
const PL=[['arm','Forearm'],['hand','Hand'],['back','Back'],['paper','Stencil']];
const armR=y=>{const t=Math.max(0,Math.min(1,y/600)),e=t*t*(3-2*t);return 168-74*e+10*sin(PI*Math.min(1,t*1.5))-(y>600?0:0)+(y>640?(y-640)*.22:0)};
function bangles(y,w,n){const C=['#ffb81c','#d1126a','#ffb81c','#0f8a86','#0f8a86','#ffb81c'];let o='';for(let i=0;i<n;i++){const Y=y+i*17,c=C[i%6],R=w+7;o+=`<path d="M${300-R} ${Y}Q300 ${Y+44} ${300+R} ${Y}" fill="none" stroke="#0005" stroke-width="16" stroke-linecap="round" transform="translate(0 5)"/><path d="M${300-R} ${Y}Q300 ${Y+44} ${300+R} ${Y}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><path d="M${300-R*.7} ${Y+9}Q${300-R*.35} ${Y+20} ${300-R*.1} ${Y+20}" fill="none" stroke="#fff9" stroke-width="3" stroke-linecap="round"/>`}return o}
function scene(p,k){const[,b,sh,li]=SKIN[k];
  if(p==='paper')return`<rect width="600" height="720" fill="#fff"/>`;
  const bg=`<rect width="600" height="720" fill="#06393d"/><circle cx="300" cy="300" r="262" fill="#0a5558"/><circle cx="300" cy="300" r="205" fill="#0d6c6d"/>`;
  if(p==='arm'){const L=[],R=[],mid=[];for(let y=0;y<=720;y+=12){const r=armR(y);L.push(`${300-r} ${y}`);R.unshift(`${300+r} ${y}`);mid.push(`${300+r*.52} ${y}`)}
    const d=`M${L.join('L')}L${R.join('L')}Z`;
    return`${bg}<defs><linearGradient id="g"><stop offset=".2" stop-color="${li}"/><stop offset=".48" stop-color="${b}"/><stop offset=".8" stop-color="${sh}"/></linearGradient></defs><path d="${d}" fill="#0003" transform="translate(26 0)"/><path d="${d}" fill="url(#g)"/><path d="M262 0Q300 26 344 0" fill="none" stroke="${sh}" stroke-width="5" stroke-linecap="round"/>${bangles(598,96,5)}`}
  if(p==='hand'){const F=[[196,380,142,196,55],[258,350,240,112,59],[322,350,334,92,60],[384,376,424,146,54]],th=[[190,560,92,430,62]];
    const cap=(q,c,e=0)=>q.map(([a,y,x,z,w])=>`<path d="M${a} ${y}L${x} ${z}" stroke="${c}" stroke-width="${w+e}" stroke-linecap="round"/>`).join('');
    const palm='M166 380Q176 326 240 332L350 332Q410 334 414 392Q422 500 388 580Q374 640 374 720L222 720Q224 640 198 584Q160 520 166 380Z';
    const nail=([a,y,x,z,w])=>{const g=Math.atan2(x-a,y-z)*180/PI;return`<g transform="translate(${x} ${z}) rotate(${g})"><rect x="${-w*.29}" y="${-w*.4}" width="${w*.58}" height="${w*.72}" rx="${w*.27}" fill="#d1126a"/><path d="M${-w*.15} ${-w*.2}V${w*.1}" stroke="#fff8" stroke-width="4" stroke-linecap="round"/><path d="M${-w*.24} ${w*1.02}Q0 ${w*.9} ${w*.24} ${w*1.02}M${-w*.2} ${w*1.14}Q0 ${w*1.04} ${w*.2} ${w*1.14}" stroke="${sh}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`};
    return`${bg}<g transform="translate(16 10)" opacity=".25">${cap([...F,...th],'#000')}<path d="${palm}"/></g><g fill="none">${cap(th,b)}${cap(F,b)}</g><path d="${palm}" fill="${b}"/><path d="M414 392Q422 500 388 580Q374 640 374 720L330 720Q336 620 356 560Q388 470 372 350Q412 344 414 392Z" fill="${sh}" opacity=".45"/><path d="M227 372Q230 352 226 336M290 360Q292 344 289 326M353 366Q356 350 356 332" fill="none" stroke="${sh}" stroke-width="5" stroke-linecap="round"/>${[...F,...th].map(nail).join('')}${bangles(628,80,5)}`}
  const back='M246 40L354 40Q352 126 372 152Q400 176 474 190Q548 206 566 300L590 720L10 720L34 300Q52 206 126 190Q200 176 228 152Q248 126 246 40Z';
  return`${bg}<path d="${back}" fill="${b}"/><path d="M354 40Q352 126 372 152Q400 176 474 190Q548 206 566 300L590 720L500 720Q512 420 470 300Q430 220 350 190Q320 150 318 40Z" fill="${sh}" opacity=".42"/><path d="M34 300Q52 206 126 190Q200 176 228 152" fill="none" stroke="${li}" stroke-width="9" stroke-linecap="round" transform="translate(9 9)"/><path d="M300 210Q296 400 300 600" fill="none" stroke="${sh}" stroke-width="7" stroke-linecap="round" opacity=".65"/><path d="M176 330Q214 420 176 486M424 330Q386 420 424 486" fill="none" stroke="${sh}" stroke-width="6" stroke-linecap="round" opacity=".55"/><path d="M92 420Q98 560 84 720M508 420Q502 560 516 720" fill="none" stroke="${sh}" stroke-width="8" stroke-linecap="round"/>
  <path d="M96 560Q200 600 300 604Q400 600 504 560L516 720L84 720Z" fill="#d1126a"/><path d="M96 560Q200 600 300 604Q400 600 504 560" fill="none" stroke="#ffb81c" stroke-width="13"/><path d="M94 588Q200 626 300 630Q400 626 506 588" fill="none" stroke="#ffb81c" stroke-width="3" stroke-dasharray="1 11" stroke-linecap="round"/>
  <path d="M224 0H376Q384 74 344 100Q300 118 256 100Q216 74 224 0Z" fill="#1d0f14"/><circle cx="300" cy="62" r="52" fill="#2b171e"/><path d="M262 48Q300 18 338 48M258 70Q300 40 342 70M268 92Q300 66 332 92" fill="none" stroke="#51303c" stroke-width="4" stroke-linecap="round"/>${Array.from({length:13},(_,i)=>{const a=(i/12*2-1)*1.9+PI;return`<circle cx="${300+58*sin(a)}" cy="${62-58*cos(a)}" r="9" fill="${i%2?'#fff':'#ffb81c'}"/>`}).join('')}`}
const cusp='M40 720V292A62 62 0 0 1 72 188A62 62 0 0 1 138 110A62 62 0 0 1 218 58A60 60 0 0 1 300 14A60 60 0 0 1 382 58A62 62 0 0 1 462 110A62 62 0 0 1 528 188A62 62 0 0 1 560 292V720';
$('arch').innerHTML=`<path fill-rule="evenodd" d="M-2 -2H602V722H-2Z${cusp}Z" style="fill:var(--pink)"/><path d="${cusp}" fill="none" style="stroke:var(--gold)" stroke-width="9"/><path d="${cusp}" fill="none" style="stroke:var(--deep)" stroke-width="3" transform="translate(300 380) scale(1.052) translate(-300 -380)"/><path d="M0 716H600" style="stroke:var(--gold)" stroke-width="9"/>${[[44,62],[556,62]].map(([x,y])=>Array.from({length:8},(_,i)=>`<path d="M0 0Q-9 -16 0 -34Q9 -16 0 0Z" style="fill:var(--gold)" transform="translate(${x} ${y}) rotate(${i*45})"/>`).join('')+`<circle cx="${x}" cy="${y}" r="6" style="fill:var(--pink)"/>`).join('')}`;

/* ---------- state ---------- */
const HOME={arm:[300,315],hand:[292,464],back:[300,370],paper:[300,395]},FIT={arm:[232,390],hand:[205,215],back:[300,330],paper:[410,480]};
const WORDS='chandni monsoon gulmohar jugnu masala dilbar kesar saawan chameli mehfil jhumka tara baarish koyal sitara rangoli khushboo genda pankh aangan surma ghungroo raat dhoop leher nazar bela mitti chai ishq neem patang shiuli kash padma dhunuchi alta shankha bishnupur ganga joba nodi'.split(' ');
const DEF={style:'alpona',word:'lokkhi',count:5,detail:3,weight:11,size:100,rot:0,dx:0,dy:0,ink:0,skin:2,place:'arm'};
const KEY='godna-ghar-v1',get=k=>{try{return JSON.parse(localStorage.getItem(KEY+k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(KEY+k,JSON.stringify(v))}catch{}};
const okD=d=>d&&G[d.style]&&typeof d.word==='string'&&HOME[d.place]&&INK[d.ink]&&SKIN[d.skin];
let D={...DEF},hist=[],kept=[],sheet=[],raf=0,timer=0;
const still=matchMedia('(prefers-reduced-motion:reduce)');
function mapper(d,W){const a=make(d),band=d.style==='band',f=FIT[d.place],bw=band&&d.place==='arm'?0:a.b[2]-a.b[0],bh=a.b[3]-a.b[1];
  const k=(band&&d.place==='arm'?1:Math.min(f[0]/bw*(band&&d.place!=='hand'?1.2:1),f[1]/bh))*d.size/100,cy=(a.b[1]+a.b[3])/2,ox=HOME[d.place][0]+d.dx,oy=HOME[d.place][1]+d.dy,r=d.rot*PI/180,co=cos(r)*k,si=sin(r)*k,z=W/600,wrap=d.place==='arm';
  return{k:k*z,map:(p,c)=>{const pts=c?[...p,p[0]]:p,out=[];let px,py,ph;
    pts.forEach(([x,y],i)=>{y-=cy;const X=ox+x*co-y*si,Y=oy+x*si+y*co;
      if(!wrap){out.push([X*z,Y*z,!i]);return}
      const n=i?Math.max(1,Math.ceil(Math.hypot(X-px,Y-py)/14)):1;
      for(let j=1;j<=n;j++){const u=i?px+(X-px)*j/n:X,v=i?py+(Y-py)*j/n:Y,R=armR(v),t=(u-300)/R,hid=Math.abs(t)>1.52,th=Math.max(-1.52,Math.min(1.52,t));
        out.push([(300+R*sin(th))*z,(v+R*.2*(cos(th)-.8))*z,!out.length||(hid&&ph&&!c)]);ph=hid}
      px=X;py=Y});return out}}}
function draw(anim){cancelAnimationFrame(raf);const cv=$('ink'),W=Math.round($('stage').clientWidth*Math.min(2.5,devicePixelRatio||1));if(!W)return;cv.width=W;cv.height=Math.round(W*1.2);
  const x=cv.getContext('2d'),a=make(D),m=mapper(D,W),n=a.s.length,col=INK[D.ink][1];cv.style.opacity=D.place==='paper'?1:.9;
  if(D.place==='arm'){const p=new Path2D();for(let y=0;y<=720;y+=12)p.lineTo((300-armR(y))*W/600,y*W/600);for(let y=720;y>=0;y-=12)p.lineTo((300+armR(y))*W/600,y*W/600);x.clip(p);const q=new Path2D();q.rect(0,0,W,600*W/600);x.clip(q)}
  if(!anim||still.matches||document.hidden){paint(x,a,m.map,col,m.k*D.weight/10);return}
  let i=0;const t0=performance.now(),step=t=>{const j=Math.min(n,Math.max(i,Math.ceil(n*(t-t0)/1100)));paint(x,a,m.map,col,m.k*D.weight/10,i,j);i=j;if(i<n)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
const mark=(id,v)=>{for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.v===String(v))};
const regOf=()=>STY.find(s=>s.id===D.style).r;
let bodyKey='',thumbKey='';
function sync(anim){
  const bk=D.place+D.skin;if(bk!==bodyKey){$('body').innerHTML=scene(D.place,D.skin);bodyKey=bk}
  if(document.activeElement!==$('word'))$('word').value=D.word;
  for(const k of['count','detail','weight','size','rot'])$(k).value=D[k];
  $('countL').textContent=STY.find(s=>s.id===D.style).c;
  mark('styles',D.style);mark('regions',regOf());for(const b of $('styles').children)b.hidden=STY.find(s=>s.id===b.dataset.v).r!==regOf();mark('places',D.place);mark('inks',D.ink);mark('skins',D.skin);$('undo').disabled=!hist.length;
  const tk=D.word+D.style;if(tk!==thumbKey){thumbKey=tk;clearTimeout(timer);if(document.activeElement===$('word'))timer=setTimeout(minis,120);else minis()}
  draw(anim);put('',D)}
const minis=()=>{for(const b of $('styles').children)thumb(b.firstChild,{...D,style:b.dataset.v,count:4,detail:1,weight:20},b.dataset.v===D.style?'#7e0b43':'#fff')};
let lastTag='',lastT=0;
/* tag groups quick repeats (typing, one slider) into one undo step */
function set(ch,tag='',anim=false){const now=Date.now();if(!tag||tag!==lastTag||now-lastT>1200){hist.push(D);if(hist.length>80)hist.shift()}lastTag=tag;lastT=now;D={...D,...ch};sync(anim)}
const say=t=>{$('msg').textContent=t};

$('styles').innerHTML=STY.map(s=>`<button data-v="${s.id}"><canvas aria-hidden="true"></canvas>${s.n}</button>`).join('');
$('places').innerHTML=PL.map(p=>`<button data-v="${p[0]}">${p[1]}</button>`).join('');
$('inks').innerHTML=INK.map((p,i)=>`<button class="sw" data-v="${i}" style="background-color:${p[1]}" aria-label="${p[0]}" title="${p[0]}"></button>`).join('');
$('skins').innerHTML=SKIN.map((p,i)=>`<button class="sw" data-v="${i}" style="background-color:${p[1]}" aria-label="${p[0]}" title="${p[0]}"></button>`).join('');
const pick=(id,fn)=>$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)fn(b.dataset.v)});
pick('regions',v=>{if(v!==regOf())set({style:STY.find(s=>s.r===v).id},'',true)});pick('styles',v=>set({style:v},'',true));pick('places',v=>set({place:v,dx:0,dy:0}));pick('inks',v=>set({ink:+v}));pick('skins',v=>set({skin:+v,place:D.place==='paper'?'arm':D.place}));
$('word').addEventListener('input',e=>set({word:e.target.value},'word'));
for(const k of['count','detail','weight','size','rot'])$(k).addEventListener('input',e=>set({[k]:+e.target.value},k));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),any=a=>a[rnd(0,a.length-1)];
const wild=()=>({word:any(WORDS)+' '+any(WORDS),count:rnd(2,8),detail:rnd(2,4)});
$('shuffle').onclick=()=>{$('word').blur();set({...wild(),style:any(STY.filter(s=>s.r===regOf()&&s.id!==D.style)).id},'',true)};
$('undo').onclick=()=>{if(hist.length){D=hist.pop();lastTag='';$('word').blur();sync()}};

/* dragging */
const st=$('stage');let drag=null;
const at=e=>{const r=st.getBoundingClientRect();return[(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.width]};
const near=e=>{const[x,y]=at(e),h=HOME[D.place];return Math.hypot(x-h[0]-D.dx,y-h[1]-D.dy)<150*Math.max(.6,D.size/100)};
st.addEventListener('touchstart',e=>{if(e.touches.length===1&&near(e.touches[0]))e.preventDefault()},{passive:false});
st.addEventListener('pointerdown',e=>{if(e.button||!near(e))return;drag={p:at(e),dx:D.dx,dy:D.dy,tag:'drag'+Date.now()};st.setPointerCapture(e.pointerId)});
const lim=(v,m)=>Math.round(Math.max(-m,Math.min(m,v)));
st.addEventListener('pointermove',e=>{if(!drag)return;const[x,y]=at(e);lastT=Date.now();set({dx:lim(drag.dx+x-drag.p[0],220),dy:lim(drag.dy+y-drag.p[1],280)},drag.tag)});
for(const t of['pointerup','pointercancel'])st.addEventListener(t,()=>{drag=null});
st.addEventListener('keydown',e=>{const m={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];if(m){e.preventDefault();set({dx:lim(D.dx+m[0],220),dy:lim(D.dy+m[1],280)},'nudge')}});

/* sheets */
function fill(el,list,rm){el.replaceChildren(...list.map((d,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span');s.textContent=d.word||'untitled';b.append(c,s);b.setAttribute('aria-label',`Try ${STY.find(q=>q.id===d.style).n}, ${d.word}`);b.onclick=()=>{set({style:d.style,word:d.word,count:d.count,detail:d.detail,...(rm?{weight:d.weight,ink:d.ink}:{})},'',true);$('studio').scrollIntoView()};
  if(!rm)return b;const w=document.createElement('div'),x=document.createElement('button');x.textContent='Remove';x.onclick=()=>{kept.splice(i,1);put('k',kept);showKept()};w.append(b,x);b.style.width='100%';x.style.width='100%';return w}));
  [...el.querySelectorAll('canvas')].forEach((c,i)=>thumb(c,{...list[i],weight:rm?list[i].weight:12},rm?INK[list[i].ink][1]:'#160a12'))}
const newSheet=()=>{sheet=Array.from({length:12},(_,i)=>({...wild(),style:STY[i].id}));fill($('sheet'),sheet)};
const showKept=()=>{$('kept').hidden=!kept.length;fill($('keptS'),kept,true)};
$('fresh').onclick=newSheet;
$('keep').onclick=()=>{const same=k=>['style','word','count','detail','weight','ink'].every(q=>k[q]===D[q]);if(kept.some(same))return say('You already kept this one. It is under the flash sheet.');kept.unshift({...D});kept=kept.slice(0,24);put('k',kept);showKept();say('Kept under the flash sheet, in this browser only.')};

/* the styles guide */
for(const[id,r]of[['trad','india'],['tradB','bengal']]){$(id).innerHTML=STY.filter(s=>s.r===r).map(s=>`<div><canvas aria-hidden="true"></canvas><h3>${s.n}</h3><p>${s.d}</p><button data-v="${s.id}" data-w="${s.w}">Try ${s.n}</button></div>`).join('');
$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b){set({style:b.dataset.v,word:b.dataset.w,count:5,detail:3},'',true);$('studio').scrollIntoView()}})}
const guide=()=>{for(const b of document.querySelectorAll('.trad button'))thumb(b.parentNode.firstChild,{...DEF,style:b.dataset.v,word:b.dataset.w,weight:12},b.closest('.lal')?'#c20f22':'#ffe3ee')};

/* export */
function svgText(){const a=make(D),r=D.rot*PI/180,p=a.s.map(s=>xf(s.p,0,0,r));let q=[1e9,1e9,-1e9,-1e9];for(const s of p)for(const[x,y]of s)q=[Math.min(q[0],x),Math.min(q[1],y),Math.max(q[2],x),Math.max(q[3],y)];const w=q[2]-q[0]+24,h=q[3]-q[1]+24,c=INK[D.ink][1];
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(q[0]-12).toFixed(1)} ${(q[1]-12).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"><rect x="${(q[0]-12).toFixed(1)}" y="${(q[1]-12).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="#fff"/>\n`+a.s.map((s,i)=>`<path d="M${p[i].map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')}${s.c?'Z':''}" fill="${s.f?c:s.k?'#fff':'none'}"${s.w?` stroke="${c}" stroke-width="${(s.w*D.weight/10).toFixed(2)}"`:''}/>`).join('\n')+'\n</svg>'}
function pngBlob(){const a=make(D),r=D.rot*PI/180;let q=[1e9,1e9,-1e9,-1e9];for(const s of a.s)for(const[x,y]of xf(s.p,0,0,r))q=[Math.min(q[0],x),Math.min(q[1],y),Math.max(q[2],x),Math.max(q[3],y)];const w=q[2]-q[0]+24,h=q[3]-q[1]+24,k=2400/Math.max(w,h),c=document.createElement('canvas');c.width=w*k;c.height=h*k;
  paint(c.getContext('2d'),a,(p,cl)=>{const o=xf(p,(12-q[0])*k,(12-q[1])*k,r,k).map(([x,y],i)=>[x,y,!i]);if(cl)o.push([o[0][0],o[0][1]]);return o},INK[D.ink][1],k*D.weight/10);return new Promise(f=>c.toBlob(f,'image/png'))}
const fname=e=>`${D.style}-${D.word.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'design'}.${e}`;
let saver=null;
async function save(ext){try{const data=ext==='svg'?new Blob([svgText()],{type:'image/svg+xml'}):await pngBlob();await saver({filename:fname(ext),data});say('')}catch(e){say('That was not saved. Try again, or use Copy SVG.')}}
$('png').onclick=()=>save('png');$('svg').onclick=()=>save('svg');
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(svgText());say('SVG copied. Paste it into a text file ending in .svg, or into Figma.')}catch{say('This browser blocked copying.')}};
const canSave=f=>{saver=f;$('png').hidden=$('svg').hidden=false};
if(window.claude?.use)window.claude.use('downloads').then(d=>{if(d)canSave(o=>d.save(o))}).catch(()=>{});
else canSave(async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)});

/* start */
let begun=false;
function start(h={}){if(begun)return;begun=true;const s=h.D||get('');if(okD(s))D={...DEF,...s};const k=get('k');if(Array.isArray(k))kept=k.filter(okD);if(Array.isArray(h.hist))hist=h.hist.filter(okD);
  sync(true);minis();newSheet();showKept();guide();
  let w=innerWidth;const ro=new ResizeObserver(()=>draw());ro.observe(st);
  addEventListener('resize',()=>{if(innerWidth===w)return;w=innerWidth;clearTimeout(timer);timer=setTimeout(()=>{minis();fill($('sheet'),sheet);showKept();guide()},200)})}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({D,hist:hist.slice(-20)}));
if(hot?.ready){hot.ready(d=>start(d||{}));setTimeout(start,1500)}else start(hot?.data??{});
}
