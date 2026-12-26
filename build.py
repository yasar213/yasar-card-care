from pathlib import Path
import json,base64,mimetypes
r=Path(__file__).parent
code=(r/'auth.mjs').read_text().replace('export {authorised,b64url,decode64};','')+'\n'+(r/'logic.mjs').read_text().replace('export function','function')+'\n'+(r/'worker.mjs').read_text()
code='\n'.join(x for x in code.splitlines() if not x.startswith('import ')).replace('export default {','const app={')
assets={}
for p in (r/'public').iterdir():
 if p.is_file():assets['/'+p.name]=[base64.b64encode(p.read_bytes()).decode(),mimetypes.guess_type(p.name)[0] or ('application/manifest+json' if p.suffix=='.webmanifest' else 'application/octet-stream')]
code+='\nconst files='+json.dumps(assets)+';\nconst assets={async fetch(req){const p=new URL(req.url).pathname;const f=files[p==="/"?"/index.html":p];if(!f)return new Response("Not found",{status:404});const raw=Uint8Array.from(atob(f[0]),c=>c.charCodeAt(0));return new Response(req.method==="HEAD"?null:raw,{headers:{"Content-Type":f[1]}});}};\nexport default {fetch(req,env){return app.fetch(req,{...env,ASSETS:assets});},scheduled(e,env){return app.scheduled(e,env);}};'
print(json.dumps(code))
