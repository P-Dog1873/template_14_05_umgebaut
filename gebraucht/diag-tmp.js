const L=require('./lib.js');const s=require('./data/state.json');
(async()=>{
 const v=Object.values(s.listings);const t={};let shown={};
 for(const x of v){const r=await L.get('https://www.kleinanzeigen.de'+x.href);const h=r.html||'';
  const d=parse(h,x.id);
  const h1=(h.match(/<h1[^>]*id="viewad-title"[\s\S]*?<\/h1>/)||[''])[0];
  const lab=[...h1.matchAll(/<span([^>]*)>([^<]*)/g)].map(m=>(/is-hidden|hidden/.test(m[1])?'-':'+')+m[2].trim()).join(',');
  const own=(r.url||'').includes(x.id);
  const w=['Gelöscht','nicht mehr verfügbar','adExpired','is-sold','pvap-ad-status','pvap-reserved'].filter(k=>h.includes(k)).join('/');
  const contact=/id="viewad-contact-button|viewad-contact-form|contact-form/i.test(h);
  const k=[r.status,own?'eigeneURL':'umgeleitet',d&&d.gone?'gone':'',d&&d.title?'titel':'keinTitel',lab,w,contact?'kontakt':'keinKontakt'].join(' | ');
  (t[k]=t[k]||[]).push(x);
  if(!shown[k]){shown[k]=1;console.log('BEISPIEL',k,'\n ',x.href,'->',r.url,'\n  h1:',h1.replace(/\s+/g,' ').slice(0,700),'\n  title:',(h.match(/<title>[\s\S]*?<\/title>/)||[''])[0].replace(/\s+/g,' ').slice(0,200));}
  await L.sleep(300);}
 for(const k in t)console.log('ANZAHL',t[k].length,k,'| in Liste gewesen zuletzt:',t[k].slice(0,3).map(x=>x.id).join(','));
 const {ads,roh}=await L.crawlLists(3,()=>{});console.log('CRAWL',roh,ads.length);
 const ids=new Set(ads.map(a=>a.id));for(const k in t)console.log('imCrawl',t[k].filter(x=>ids.has(x.id)).length,'von',t[k].length,k);
 const alle=await L.get('https://www.kleinanzeigen.de/s-bambu-lab-h2d/k0');const m=alle.html.match(/[\d.\s-]+von\s+[\d.]+\s+Ergebnis[^<]*/);console.log('Trefferzahl laut Seite:',m&&m[0]);
 const a2=await L.get('https://www.kleinanzeigen.de/s-anzeige:angebote/preis:500:/h2d/k0');const m2=a2.html.match(/[\d.\s-]+von\s+[\d.]+[^<]{0,80}/);console.log('Trefferzahl h2d ab 500:',m2&&m2[0]);
})();
function parse(h,id){return L.parseDetail(h,id)}
