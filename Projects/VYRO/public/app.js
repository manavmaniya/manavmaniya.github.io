const isLocal = ['localhost','127.0.0.1'].includes(location.hostname);
const API_BASE = isLocal && location.port !== '3001'
  ? 'http://127.0.0.1:3001'
  : location.origin;
const videoInput=document.querySelector('#video'),info=document.querySelector('#fileinfo'),statusEl=document.querySelector('#status'),clipsEl=document.querySelector('#clips'),splitBtn=document.querySelector('#splitBtn'),zipBtn=document.querySelector('#zipBtn');
let jobId=null;let sourceNameForProject='';
const sessionToken = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,'0')).join('');
function authHeaders(extra={}){return {...extra,'X-VYRO-Session':sessionToken}}
async function readApiResponse(response){
  const ct=response.headers.get('content-type')||'';
  if(ct.includes('application/json')) return response.json();
  const txt=await response.text();
  if(!response.ok) throw new Error(txt.trim().slice(-500)||`Request failed (${response.status})`);
  throw new Error('API server mismatch/offline. VYRO START-VYRO.bat se start karein; port 3001 par purana server auto-stop hoga.');
}
function escapeHtml(s){return String(s||'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]))}
videoInput.addEventListener('change',()=>{const f=videoInput.files[0];sourceNameForProject=f?.name||'';info.textContent=f?`${f.name} · ${(f.size/1024/1024).toFixed(1)} MB`:'';});
splitBtn.addEventListener('click',async()=>{
 const f=videoInput.files[0];if(!f){statusEl.textContent='Please select a video first.';return}
 splitBtn.disabled=true;statusEl.textContent='Uploading and splitting… Long videos can take a while. Keep this page open.';
 clipsEl.innerHTML='';
 const fd=new FormData();fd.append('video',f);fd.append('seconds',document.querySelector('#seconds').value);
 try{const r=await fetch(API_BASE+'/api/split',{method:'POST',headers:authHeaders(),body:fd});const data=await readApiResponse(r);if(!r.ok)throw new Error(data.error||'Processing failed');
 jobId=data.job;statusEl.textContent=`Done! ${data.clips.length} clip(s) created.`;zipBtn.disabled=false;
 renderClips(data.clips);
 }catch(e){statusEl.textContent='Error: '+e.message}finally{splitBtn.disabled=false}
});
function renderClips(clips){clipsEl.innerHTML='';clips.forEach(c=>{const card=document.createElement('div');card.className='clip';card.innerHTML=`<b>Clip ${String(c.index).padStart(2,'0')}</b><small>${escapeHtml(c.name)}</small><button>Export vertical video</button>`;card.querySelector('button').onclick=()=>exportClip(c.name,card.querySelector('button'));clipsEl.appendChild(card)});zipBtn.disabled=!clips.length;}
async function exportClip(name,button){button.disabled=true;button.textContent='Rendering…';try{const r=await fetch(`${API_BASE}/api/export/${encodeURIComponent(jobId)}/${encodeURIComponent(name)}`,{method:'POST',headers:authHeaders({'Content-Type':'application/json'}),body:JSON.stringify({quality:document.querySelector('#quality').value,fps:document.querySelector('#fps').value})});if(!r.ok){const x=await readApiResponse(r);throw new Error(x.error||'Export failed')}const blob=await r.blob();const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='VYRO_'+name;a.click();URL.revokeObjectURL(a.href);button.textContent='Export again'}catch(e){alert(e.message);button.textContent='Retry export'}finally{button.disabled=false}}
const zipStatus = document.createElement('div');
zipStatus.style.cssText = 'margin-top:12px;display:none;font-size:14px;color:inherit;';
zipStatus.setAttribute('role','status');

const zipMessage = document.createElement('div');
const zipProgress = document.createElement('progress');

zipProgress.style.cssText = 'width:100%;height:8px;margin-top:10px;accent-color:currentColor;';

zipStatus.append(zipMessage,zipProgress);
zipBtn.insertAdjacentElement('afterend',zipStatus);

zipBtn.onclick=async()=>{
  if(!jobId)return;

  zipBtn.disabled=true;
  zipBtn.textContent='Preparing ZIP...';
  zipStatus.style.display='block';
  zipMessage.textContent='Compressing your clips. Please wait...';
  zipProgress.style.display='block';
  zipProgress.removeAttribute('value');

  try{
    const r=await fetch(API_BASE+'/api/download-zip/'+encodeURIComponent(jobId),{headers:authHeaders()});

    if(!r.ok){
      const d=await readApiResponse(r);
      throw new Error(d.error||'ZIP download failed');
    }

    zipMessage.textContent='Receiving ZIP file...';

    const blob=await r.blob();
    const a=document.createElement('a');

    a.href=URL.createObjectURL(blob);
    a.download='VYRO-clips.zip';
    a.click();

    setTimeout(()=>URL.revokeObjectURL(a.href),3000);

    zipMessage.textContent='ZIP ready! Download started.';
    zipProgress.style.display='none';

  }catch(e){
    zipMessage.textContent='Download failed: '+e.message;
    zipProgress.style.display='none';
  }finally{
    zipBtn.disabled=false;
    zipBtn.textContent='Download clips ZIP';
  }
};
fetch(API_BASE+'/api/health').then(readApiResponse).catch(e=>{statusEl.textContent='VYRO backend unavailable: '+e.message;});




