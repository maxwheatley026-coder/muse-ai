import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 3000);
const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || 'gpt-6-luna';

const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.webmanifest':'application/manifest+json', '.png':'image/png', '.svg':'image/svg+xml' };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.method === 'GET' && url.pathname === '/api/health') {
    res.writeHead(200, {'Content-Type':'application/json'}); res.end(JSON.stringify({ok:true, aiReady:Boolean(apiKey)})); return;
  }
  if (req.method === 'POST' && url.pathname === '/api/chat') {
    if (!apiKey) { res.writeHead(503, {'Content-Type':'application/json'}); res.end(JSON.stringify({error:'AI is not configured yet. An adult project owner needs to add an API key to the server environment.'})); return; }
    let body=''; for await (const chunk of req) { body += chunk; if (body.length > 100_000) { res.writeHead(413); res.end(); return; } }
    try {
      const data=JSON.parse(body);
      if (!Array.isArray(data.messages) || !data.messages.length || data.messages.length>30 || data.messages.some(m=>!['user','assistant'].includes(m.role)||typeof m.content!=='string')) throw new Error('Please send a valid chat message.');
      const messages=data.messages.map(m=>({role:m.role,content:m.content.slice(0,8000)}));
      const upstream=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model,instructions:String(data.persona||'You are Muse, a friendly and helpful AI.').slice(0,4000),input:messages,max_output_tokens:700})});
      const result=await upstream.json();
      if(!upstream.ok){const message=result?.error?.message||'AI provider request failed.';res.writeHead(upstream.status>=500?502:400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:message}));return;}
      const reply=(result.output||[]).flatMap(item=>item.content||[]).filter(part=>part.type==='output_text').map(part=>part.text).join('\n').trim();
      res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({reply:reply||'I didn’t get a text reply that time. Try again.'}));
    } catch(error) {res.writeHead(400,{'Content-Type':'application/json'});res.end(JSON.stringify({error:error.message||'Invalid request.'}));}
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {res.writeHead(405);res.end('Method not allowed');return;}
  let pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
  const file=normalize(join(root,pathname));
  if(!file.startsWith(root)){res.writeHead(403);res.end('Forbidden');return;}
  try {const content=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:content);} catch {res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
});
server.listen(port,'0.0.0.0',()=>console.log(`Muse is running at http://localhost:${port}`));
