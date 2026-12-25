const L=require('./lib.js');const s=require('./data/state.json');
(async()=>{
 const t0=Date.now();const {ads}=await L.crawlLists(2,()=>{});const ids=new Set(ads.map(a=>a.id));
 const v=Object.values(s.listings);const live=v.filter(x=>ids.has(x.id)).slice(0,10);const alt=v.filter(x=>!ids.has(x.id)&&!x.weg);
 const g={live:[],alt:[]};
 for(const [k,xs] of [['live',live],['alt',alt.filter((_,i)=>i%8==0)]])for(const x of xs){const r=await L.get('https://www.kleinanzeigen.de'+x.href);const h=r.html||'';if(!h.includes('viewad-title'))continue;
  const ctx=[];let i=-1;while((i=h.indexOf('adExpired',i+1))>=0&&ctx.length<4)ctx.push(h.slice(Math.max(0,i-60),i+60).replace(/\s+/g,' '));
  const toks=new Set();for(const c of h.match(/class="[^"]{1,300}"/g)||[])for(const q of c.slice(7,-1).split(/\s+/))toks.add('.'+q);
  for(const z of h.split('<')){const q=z.slice(z.indexOf('>')+1).trim();if(q&&q.length<100)toks.add('T:'+q);}
  for(const z of h.split(/[\n,;{}]/)){const q=z.trim();if(q.length>3&&q.length<70&&/[:=]/.test(q))toks.add('K:'+q);}
  g[k].push({x,ctx,toks,p:L.parseDetail(h,x.id)});await L.sleep(300);}
 console.log('LIVE',g.live.length,'ALT',g.alt.length,'von',alt.length,(Date.now()-t0)/1000|0,'s');
 for(const k of ['live','alt'])console.log('CTX',k,g[k].slice(0,2).map(e=>e.ctx.join(' ## ')).join(' @@ '));
 const f=(a,t)=>a.filter(e=>e.toks.has(t)).length/a.length;const all=new Set();for(const e of [...g.live,...g.alt])for(const t of e.toks)all.add(t);
 [...all].map(t=>[t,f(g.live,t),f(g.alt,t)]).filter(q=>Math.abs(q[1]-q[2])>.5).sort((a,b)=>Math.abs(b[1]-b[2])-Math.abs(a[1]-a[2])).slice(0,70).forEach(q=>console.log('DIFF',q[0],q[1].toFixed(2),q[2].toFixed(2)));
 for(const k of ['live','alt'])for(const e of g[k])console.log('BSP',k,e.x.id,e.x.erstGesehen,e.x.inseratDatum,e.p.datum,e.p.preis,e.p.title);
 console.log('NICHT IN STATE',ads.filter(a=>!s.listings[a.id]).length);
})();
