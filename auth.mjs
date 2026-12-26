const textEncoder=new TextEncoder();let accessKeysCache={at:0,keys:[]};
function b64url(bytes){let b='';for(const x of bytes)b+=String.fromCharCode(x);return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function decode64(s){const value=s.replace(/-/g,'+').replace(/_/g,'/');const raw=atob(value.padEnd(Math.ceil(value.length/4)*4,'='));return Uint8Array.from(raw,c=>c.charCodeAt(0));}
function parse64JSON(s){return JSON.parse(new TextDecoder().decode(decode64(s)));}
async function authorised(request,env){
  const team=String(env.CF_ACCESS_TEAM_DOMAIN||'').trim().replace(/^https?:\/\//,'').replace(/\/$/,'');
  const aud=String(env.CF_ACCESS_AUD||'').trim(), owner=String(env.OWNER_EMAIL||'').trim().toLowerCase();
  if(!team||!aud||!owner)return false;
  const token=request.headers.get('Cf-Access-Jwt-Assertion');
  if(!token)return false;
  try{
    const parts=token.split('.');if(parts.length!==3)return false;
    const header=parse64JSON(parts[0]),body=parse64JSON(parts[1]);
    if(header.alg!=='RS256'||typeof header.kid!=='string')return false;
    const now=Math.floor(Date.now()/1000);
    if(!Number.isFinite(body.exp)||now>=body.exp||!Number.isFinite(body.iat)||body.iat>now+60|| (body.nbf&&body.nbf>now+60))return false;
    if(body.iss!==`https://${team}` ||!(Array.isArray(body.aud)?body.aud.includes(aud):body.aud===aud))return false;
    if(String(body.email||'').toLowerCase()!==owner)return false;
    if(Date.now()-accessKeysCache.at>3600000){const response=await fetch(`https://${team}/cdn-cgi/access/certs`,{headers:{Accept:'application/json'}});if(!response.ok)return false;const data=await response.json();accessKeysCache={at:Date.now(),keys:data.keys||[]};}
    const jwk=accessKeysCache.keys.find(k=>k.kid===header.kid);if(!jwk)return false;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode64(parts[2]),textEncoder.encode(parts[0]+'.'+parts[1]));
  }catch{return false;}
}

export {authorised,b64url,decode64};
