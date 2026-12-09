/* Remove authentication fragments before any application or backup code runs. */
(() => {
  'use strict';
  const current=new URL(window.location.href),raw=current.hash.slice(1),params=new URLSearchParams(raw);
  if(!['access_token','refresh_token','error','error_code'].some(key=>params.has(key)))return;
  // A URL fragment is untrusted input. Keep neither the refresh token nor the
  // provider's error description, and never pass the original URL onward.
  let result={kind:'invalid'};
  if(raw.length<=24000){
    if(params.has('error')||params.has('error_code'))result={kind:'error'};
    else{
      const accessToken=params.get('access_token')||'',expires=params.get('expires_in')||'',absolute=params.get('expires_at')||'',type=params.get('type')||'';
      if(['access_token','expires_in','expires_at','token_type','type'].every(key=>params.getAll(key).length<=1)
        && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(accessToken)&&accessToken.length<=16000
        &&params.get('token_type')==='bearer'&&/^\d{1,5}$/.test(expires)&&Number(expires)>0&&Number(expires)<=86400
        &&(!absolute||/^\d{1,13}$/.test(absolute))&&['','magiclink','signup'].includes(type)){
        const capturedAt=Date.now(),expiresAt=Math.min(capturedAt+Number(expires)*1000,absolute?Number(absolute)*1000:Infinity);
        result=expiresAt>capturedAt?{kind:'session',accessToken,expiresAt}:{kind:'expired'};
      }
    }
  }
  current.hash='';
  try{window.history.replaceState(null,'',current.href);}
  catch{
    // Never authenticate while private data remains in the visible URL.
    result=null;
    window.location.replace(current.href);
    return;
  }
  let pending=result;result=null;
  window.ExatasTutorAuthReturn=()=>{const value=pending;pending=null;return value;};
})();
