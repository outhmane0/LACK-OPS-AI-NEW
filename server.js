import express from 'express';
import cors from 'cors';
import path from 'path';
import {fileURLToPath} from 'url';
const app=express();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
app.use(cors());app.use(express.json({limit:'1mb'}));
const getJson=async(url)=>{const r=await fetch(url,{headers:{'User-Agent':'BLACK-SECURITY-AI/2.0'}});if(!r.ok)throw new Error(`Upstream ${r.status}`);return r.json()};
const getText=async(url)=>{const r=await fetch(url,{headers:{'User-Agent':'BLACK-SECURITY-AI/2.0'}});if(!r.ok)throw new Error(`Upstream ${r.status}`);return r.text()};

app.post('/api/chat',async(req,res)=>{
 const key=process.env.OPENAI_API_KEY;
 if(!key)return res.status(503).json({error:'OPENAI_API_KEY is not configured on the server'});
 const message=String(req.body?.message||'').trim();
 if(!message||message.length>6000)return res.status(400).json({error:'A message of 1–6000 characters is required'});
 const history=Array.isArray(req.body?.history)?req.body.history.slice(-10).map(m=>({role:m.role==='assistant'?'assistant':'user',content:String(m.content||'').slice(0,6000)})):[];
 try{
  const upstream=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Authorization':`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',messages:[{role:'system',content:'You are NOT NORMAL, the multilingual assistant inside BLACK SECURITY AI. Reply naturally in the language the user uses, including Moroccan Darija, Arabic, Spanish, and English. Help interpret public information feeds and navigate the app. Be clear about uncertainty and never claim access to private cameras, private accounts, restricted systems, or live data not actually supplied. For cyber topics, focus on defensive work on systems the user owns or is authorized to assess.'},...history,{role:'user',content:message}],temperature:0.5})});
  const data=await upstream.json();
  if(!upstream.ok)return res.status(502).json({error:data?.error?.message||'AI provider request failed'});
  res.json({reply:data.choices?.[0]?.message?.content||'No response received'});
 }catch(e){res.status(502).json({error:'Could not reach the AI provider'});}
});

app.get('/api/health',(_req,res)=>res.json({ok:true,service:'BLACK SECURITY AI',version:'2.0',time:new Date().toISOString()}));
app.get('/api/earthquakes',async(_req,res)=>{try{res.json(await getJson('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson'))}catch(e){res.status(502).json({error:'USGS feed unavailable'})}});
app.get('/api/disasters',async(_req,res)=>{try{const xml=await getText('https://www.gdacs.org/xml/rss.xml');const items=[...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m=>{const s=m[1],v=t=>s.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)<\\/${t}>`,'i'))?.[1]?.replace(/<!\[CDATA\[|\]\]>/g,'').trim()||'';return{title:v('title'),description:v('description'),link:v('link'),pubDate:v('pubDate')}}).filter(x=>x.title).slice(0,100);res.json({items,source:'GDACS'})}catch(e){res.status(502).json({error:'GDACS feed unavailable'})}});
app.get('/api/weather',async(req,res)=>{const lat=Number(req.query.lat),lon=Number(req.query.lon);if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return res.status(400).json({error:'Valid lat and lon required'});try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,wind_direction_10m&timezone=auto`;res.json(await getJson(u))}catch(e){res.status(502).json({error:'Weather service unavailable'})}});
app.get('/api/fires',async(req,res)=>{const key=process.env.NASA_FIRMS_MAP_KEY;if(!key)return res.status(503).json({error:'NASA FIRMS key not configured'});const day=Math.min(10,Math.max(1,Number(req.query.day)||1));try{res.type('text/csv').send(await getText(`https://firms.modaps.eosdis.nasa.gov/api/area/csv/${encodeURIComponent(key)}/VIIRS_NOAA20_NRT/world/${day}`))}catch(e){res.status(502).json({error:'NASA FIRMS unavailable'})}});
app.get('/api/satellites',async(_req,res)=>{try{res.json(await getJson('https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=json'))}catch(e){res.status(502).json({error:'CelesTrak unavailable'})}});
app.get('/api/news',async(_req,res)=>{try{res.json(await getJson('https://api.gdeltproject.org/api/v2/doc/doc?query=world%20security%20OR%20disaster&mode=ArtList&format=json&maxrecords=30&sort=HybridRel'))}catch(e){res.status(502).json({error:'GDELT unavailable'})}});
app.use(express.static(path.join(__dirname,'../dist')));
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'../dist/index.html')));
const port=process.env.PORT||3000;app.listen(port,'0.0.0.0',()=>console.log(`BLACK OPS AI listening on ${port}`));
