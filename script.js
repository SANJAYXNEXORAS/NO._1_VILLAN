const $=s=>document.querySelector(s);
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
const FIELDS=[['general','GENERAL'],['redDot','RED DOT'],['scope2x','2X SCOPE'],['scope4x','4X SCOPE'],['sniper','SNIPER SCOPE'],['freeLook','FREE LOOK']];
const clean=s=>s.toLowerCase().replace(/\+/g,'plus').replace(/[^a-z0-9]+/g,' ').trim();
const squash=s=>clean(s).replace(/ /g,'');
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function button(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
function toast(t){$('#toast')?.remove();const d=el('div',t);d.id='toast';d.setAttribute('role','status');document.body.append(d);setTimeout(()=>d.remove(),2000)}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied')}catch{toast('Copy failed. Select the value and copy it manually.')}}

if($('#form')){
  const q=$('#q'),out=$('#result'),list=$('#suggest');
  let phones=[],profiles={};
  const keys=p=>[p.name,p.name.slice(p.brand.length),p.name.replace(/galaxy|google|apple|moto /gi,''),...p.alias].map(squash);
  function matches(text){
    const words=clean(text).split(' '),s=squash(text);
    if(!s)return[];
    return phones.filter(p=>p.keys.some(k=>k.includes(s))||words.every(w=>clean(p.name).split(' ').some(n=>n.startsWith(w))));
  }
  function choices(items,box){items.slice(0,6).forEach(p=>{const li=el('li');li.append(button(p.name,()=>show(p),'link'));box.append(li)})}
  function reset(){q.value='';list.replaceChildren();out.replaceChildren();q.focus()}
  function similar(text){
    const w=clean(text).split(' ');
    return phones.map(p=>[w.filter(x=>clean(p.name).split(' ').includes(x)).length,p]).filter(a=>a[0]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
  }
  function show(p){
    q.value=p.name;list.replaceChildren();
    const box=el('div','', 'panel'),data=profiles[p.name]||randomPreset(p.name);
    box.append(el('h3','YOUR SENSITIVITY SETTINGS'),el('p','DEVICE: '+p.name));
    const valid=data&&FIELDS.every(([k])=>Number.isInteger(data[k])&&data[k]>=0&&data[k]<=200);
    if(!valid){box.append(el('p','No tested sensitivity recommendation is available for this device yet.'),button('SEARCH ANOTHER PHONE',reset,'ghost'))}
    else{
      FIELDS.forEach(([k,label])=>{const r=el('div','','row'),bar=el('progress');bar.max=200;bar.value=data[k];bar.setAttribute('aria-label',label);
        r.append(el('span',label),el('b',String(data[k])),button('Copy',()=>copy(String(data[k]))),bar);box.append(r)});
      box.append(el('p',(data.status==='tested'?'Tested starting preset. ':data.status==='random'?'Random starting values, not tested on this phone. ':'Untested starting preset. ')+(data.notes||'')+' Adjust to suit your play style.'));
      const all=`NO.1 VILLAN - ${p.name}${data.status==='random'?' (random, not tested)':''}\n`+FIELDS.map(([k,l])=>`${l}: ${data[k]}`).join('\n');
      const a=el('div','','actions');
      a.append(button('COPY ALL SETTINGS',()=>copy(all),'btn'),button('SHARE SETTINGS',async()=>{
        if(!navigator.share)return copy(all);
        try{await navigator.share({text:all})}catch(e){if(e.name!=='AbortError')copy(all)}},'ghost'),button('SEARCH ANOTHER PHONE',reset,'ghost'));
      box.append(a);
    }
    out.replaceChildren(box);
  }
  q.oninput=()=>{list.replaceChildren();out.replaceChildren();choices(matches(q.value),list)};
  $('#clear').onclick=reset;
  $('#form').onsubmit=e=>{e.preventDefault();
    const s=squash(q.value);
    if(!s){out.textContent='Enter your phone model first.';return}
    const hits=matches(q.value),exact=phones.filter(p=>p.keys.includes(s));
    if(exact.length===1)return show(exact[0]);
    const found=exact.length?exact:hits;
    list.replaceChildren();
    const box=el('div','','panel'),near=found.length?found:similar(q.value),ul=el('ul');
    box.append(el('p',found.length?'Choose your exact model:':near.length?'Model not found. Similar models:':'Model not found. Check the spelling and try again.'));
    choices(near,ul);box.append(ul);out.replaceChildren(box);
  };
  const load=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.json()});
  Promise.all([load('phones.json'),load('sensitivity.json')]).then(([db,s])=>{
    profiles=s;
    for(const[brand,models]of Object.entries(db.brands)){
      models.forEach(name=>{const p={brand,name,alias:db.aliases[name]||[]};p.keys=keys(p);phones.push(p)});
      $('#brands').append(button(brand,()=>{q.value=brand+' ';q.oninput();$('#finder').scrollIntoView();q.focus({preventScroll:true})}));
    }
    q.disabled=false;out.textContent='';
  }).catch(()=>out.textContent='The phone list could not load. Refresh the page, or run the site through a web server.');
}

// Fixed per phone: the same model always gets the same numbers (50-200).
function randomPreset(name){let h=2166136261;const d={status:'random'};
FIELDS.forEach(([k])=>{for(const c of name+k)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;d[k]=50+(h>>>8)%151});return d}
