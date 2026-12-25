const L=require('./lib.js');const s=require('./data/state.json');
(async()=>{
 const {ads}=await L.crawlLists(3,()=>{});const ids=new Set(ads.map(a=>a.id));
 const g={live:[],alt:[]};
 for(const x of Object.values(s.listings)){const r=await L.get('https://www.kleinanzeigen.de'+x.href);const h=r.html||'';if(!h.includes('viewad-title'))continue;
  const ctx=[...h.matchAll(/adExpired/g)].map(m=>h.slice(Math.max(0,m.index-60),m.index+60).replace(/\s+/g,' '));
  const toks=new Set((h.match(/[A-Za-z_][\w-]{3,40}["']?\s*[:=]\s*["']?(?:true|false|[A-Z_]{4,20}|\d{1,2})\b/g)||[]).map(t=>t.replace(/["'\s]/g,'')));
  for(const c of h.match(/class="[^"]*"/g)||[])for(const k of c.slice(7,-1).split(/\s+/))toks.add('.'+k);
  for(const c of h.match(/id="[a-z-]+"/g)||[])toks.add(c);
  const e=h.replace(/<script[\s\S]*?<\/script>/g,' ').replace(/<[^>]+>/g,'\n').split('\n').map(z=>z.trim()).filter(z=>z&&z.length<120);for(const z of e)toks.add('T:'+z);
  g[ids.has(x.id)?'live':'alt'].push({x,ctx,toks,p:L.parseDetail(h,x.id)});await L.sleep(300);}
 console.log('LIVE',g.live.length,'ALT',g.alt.length);
 for(const k of ['live','alt']){const c={};for(const e of g[k]){const q=e.ctx.join(' ## ');c[q]=(c[q]||0)+1}console.log('CTX',k,JSON.stringify(c).slice(0,1500));}
 const f=(a,t)=>a.filter(e=>e.toks.has(t)).length/a.length;const all=new Set();for(const e of [...g.live,...g.alt])for(const t of e.toks)all.add(t);
 console.log('UNTERSCHIEDE');[...all].map(t=>[t,f(g.live,t),f(g.alt,t)]).filter(q=>Math.abs(q[1]-q[2])>.55).sort((a,b)=>Math.abs(b[1]-b[2])-Math.abs(a[1]-a[2])).slice(0,60).forEach(q=>console.log('DIFF',q[0],q[1].toFixed(2),q[2].toFixed(2)));
 for(const k of ['live','alt'])for(const e of g[k].slice(0,11))console.log('BSP',k,e.x.id,e.x.erstGesehen,e.x.inseratDatum,e.p.datum,e.p.preis,e.p.title);
})();
