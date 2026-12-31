// Draws the scenes used by the home-screen widgets: each one twice, as a line drawing and colored in,
// with the same outlines, so the widget can uncover the color stroke by stroke.
// Run in an empty folder with Playwright available: mkdir assets && node widgets.js
// Then convert to webp and copy into assets/crayon/. The brushes come from scenes.js.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const src=fs.readFileSync(path.join(__dirname,'scenes.js'),'utf8');
const brushes=src.slice(src.indexOf('const defs='),src.indexOf('const S={};'));
const l2=src.match(/const L2='.*';/)[0];
const {defs,area,ln,C,star,bloom,cotton,tuft,sky,cz,cloud,L2}=new Function(`${brushes}\n${l2}\nreturn {defs,area,ln,C,star,bloom,cotton,tuft,sky,cz,cloud,L2};`)();

const THEMES={
day:{sky:[[-10,.42,'#BFE3FF',['#D8EFFF','#A4D3FC','#EAF7FF']],[.36,.8,'#D6EEFF',['#EAF7FF','#BFE3FF']]],far:['#8CC7A0',['#A6D8B2','#74B48C']],near:['#8CC152',['#A9D672','#74AC42']],cloud:['#FFFFFF',['#F1F8FF']],plant:(x,y,s,i)=>bloom(x,y,s,['#FF7FAE','#FFFFFF','#FFD84D','#FF7FAE'][i%4],i%4===2?'#FF7A4A':'#FFD23F'),tuft:'#3E7D3A'},
evening:{sky:[[-10,.4,'#B7A2F6',['#CDBDFF','#A48DEC','#DDD0FF']],[.34,.62,'#E3B4E4',['#F2CBEA','#CFA0DE','#FFD6E8']],[.52,.85,'#FFC0B4',['#FFD6C4','#F8A6A2','#FFE2C8']]],far:['#9A7BD0',['#B296E0','#8466BE']],near:['#7E6AD0',['#9A88E2','#6C58BE']],cloud:['#FFE3EE',['#FFFFFF','#F6C6DC']],plant:(x,y,s)=>cotton(x,y-14*s,s*.72,'#FFE4F0','#5A48A8'),tuft:'#5A48A8'},
night:{sky:[[-10,.4,'#241F57',['#332C74','#1B1747','#3D3590']],[.34,.85,'#3A3182',['#4A3F9C','#2E276E','#5A4AB0']]],far:['#2B3A7A',['#3B4C96','#233068']],near:['#1C2452',['#2C376F','#161C44']],cloud:['#5E4FA8',['#7A6AC4','#50429A']],plant:(x,y,s)=>cotton(x,y-14*s,s*.72,'#C9B0EA','#4C58A0'),tuft:'#3E4C8E'}};
const SIZES={
sq:{W:390,H:390,sun:[336,60,25],far:h=>`M-10,262 C60,216 146,220 214,250 C284,208 344,212 400,236 V${h} H-10Z`,near:h=>`M-10,308 C90,270 250,264 400,296 V${h} H-10Z`,plants:[[36,322,.9],[66,344,.7],[352,318,.8],[22,364,.7]],tufts:[[100,350],[130,376],[356,372]],clouds:[[48,196,.42],[150,178,.3]],stars:[[372,176,5],[30,162,4],[236,190,4],[300,150,4],[98,212,4],[374,18,4],[276,18,4]]},
wide:{W:390,H:190,sun:[344,38,20],far:h=>`M-10,136 C70,120 150,120 226,128 C280,88 340,82 400,98 V${h} H-10Z`,near:h=>`M-10,152 C90,126 250,122 400,142 V${h} H-10Z`,plants:[[210,146,.56],[232,156,.46],[374,146,.56]],tufts:[[196,178],[250,184]],clouds:[[268,42,.32]],stars:[[250,16,3.4],[300,18,3],[306,72,3.4],[374,80,3],[246,76,3]]}};

const moon=(x,y,r)=>{const k=r/30;return `M${x+8*k},${y-32*k} C${x-22*k},${y-26*k} ${x-34*k},${y+2*k} ${x-20*k},${y+22*k} C${x-6*k},${y+40*k} ${x+24*k},${y+36*k} ${x+36*k},${y+16*k} C${x+12*k},${y+18*k} ${x-4*k},${y+4*k} ${x-2*k},${y-14*k} C${x-2*k},${y-22*k} ${x+2*k},${y-28*k} ${x+8*k},${y-32*k}Z`};
const rays=(x,y,r)=>[...Array(12)].map((_,i)=>{const a=i/12*6.283+.1,q=r*1.32,e=q+r*.34;return `M${(x+Math.cos(a)*q).toFixed(1)},${(y+Math.sin(a)*q).toFixed(1)} L${(x+Math.cos(a)*e).toFixed(1)},${(y+Math.sin(a)*e).toFixed(1)}`}).join(' ');

function full(k,z){
  const t=THEMES[k],[x,y,r]=z.sun,h=z.H+10;
  let s=sky(z.H,t.sky.map(([a,b,c,d])=>[a<0?a:a*z.H,b*z.H,c,d]));
  if(k==='night')s+=area(moon(x,y,r),'#FFE388',['#FFD04A','#FFF1BE'],50,{den:40,len:14,w:3})+z.stars.map(a=>star(...a,'#FFF3CC')).join('');
  else s+=area(C(x,y,r),k==='day'?'#FFD23F':'#FFE08A',k==='day'?['#FFE27A','#FFC02A']:['#FFF0B8','#FFCF6A'],-30,{den:40,len:16})+ln(rays(x,y,r),k==='day'?'#FFC02A':'#FFE08A',r*.14);
  return s+z.clouds.map(a=>cz(...a,...t.cloud)).join('')+area(z.far(h),...t.far,-14)+area(z.near(h),...t.near,8)+z.plants.map((a,i)=>t.plant(...a,i)).join('')+z.tufts.map(a=>tuft(...a,t.tuft)).join('');
}
function line(k,z){
  const [x,y,r]=z.sun,h=z.H+30,w=z.H>300?2.7:2.2,p=d=>ln(d,'#26222B',w);
  return p(k==='night'?moon(x,y,r):C(x,y,r))
    +(k==='night'?z.stars.map(([a,b,c])=>p(`M${a-c},${b} H${a+c} M${a},${b-c} V${b+c}`)).join(''):p(rays(x,y,r)))
    +z.clouds.map(a=>p(cloud(...a))).join('')
    // the near hill hides the far one, so the far outline stops where the near hill starts
    +`<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${z.W}" height="${z.H}"><rect width="${z.W}" height="${z.H}" fill="#fff"/><path d="${z.near(h)}" fill="#000"/></mask><g mask="url(#m)">${p(z.far(h))}</g>`
    +p(z.near(h))+z.tufts.map(([a,b])=>p(`M${a},${b} l-4,-11 M${a+4},${b} l1,-14 M${a+8},${b} l6,-10`)).join('');
}

const jobs=[];
for(const s in SIZES){const z=SIZES[s];for(const k in THEMES)jobs.push([`wd_${k}_${s}`,z,full(k,z),1]);for(const k of ['day','night'])jobs.push([`wl_${k}_${s}`,z,line(k,z),0])}
(async()=>{
  const b=await chromium.launch(),c=await b.newContext({viewport:{width:420,height:420},deviceScaleFactor:3}),g=await c.newPage();
  for(const [n,z,s,f] of jobs){
    const d=(f?defs(1).replace('slope=".5"','slope=".24"').replace('slope=".2"','slope=".12"'):defs(.6)).replace('</defs>',L2+'</defs>');
    await g.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${z.W}" height="${z.H}" viewBox="0 0 ${z.W} ${z.H}" style="display:block;overflow:hidden">${d}${s}</svg>`);
    await g.screenshot({path:`assets/${n}.png`,omitBackground:true,clip:{x:0,y:0,width:z.W,height:z.H},timeout:90000});
  }
  await b.close();
})();
