(()=>{
const tips={
 obsah:'Vyberte formát a podívejte se, jak se rozhovor promění v obsah.',
 leady:'Vyberte firmu a upravte návrh oslovení.',
 dashboard:'Zvolte období a porovnejte návštěvnost s registracemi.',
 faktury:'Vyberte fakturu a klikněte na „Vytěžit a zkontrolovat“.',
 platby:'Spárujte platby a zkontrolujte nejasné shody.',
 doklady:'Roztřiďte schránku a zjistěte, kam jednotlivé doklady patří.'
};
function apply(frame){
 const d=frame.contentDocument;
 if(!d||d.querySelector('#aj-ux'))return;
 const key=d.location.pathname.split('/').pop().split('.')[0];
 if(!Object.hasOwn(tips,key))return;
 const head=d.querySelector('header.band .wrap'),main=d.querySelector('main.band');
 if(!head||!main)return;
 const style=d.createElement('style');style.id='aj-ux';
 style.textContent=`
 body>header.band{padding:18px 0 10px}
 body>main.band{padding:8px 0 24px}
 .band>.wrap{width:93%;max-width:1280px;margin-inline:auto;box-sizing:border-box}
 .band .aj-intro{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px}
 .aj-intro strong{font-size:clamp(16px,1.8vw,20px);line-height:1.35;color:#faf9ff}
 .aj-intro small{font-size:12px;color:#b9b6c8}
 .band .aj-toggle{appearance:none;display:block;background:none;border:0;padding:6px 0;margin:0 0 5px;color:#ff5996;line-height:1.45;font-family:inherit;font-size:14px;font-weight:600;cursor:pointer;text-align:left;box-shadow:none}
 .band .aj-toggle:before{content:"+  "}
 .band .aj-toggle[aria-expanded=true]:before{content:"−  "}
 .band .aj-toggle[hidden],.band .aj-hidden{display:none!important}
 .band .aj-limit:not(.aj-full){max-height:230px;overflow:auto;scrollbar-width:thin}
 header.band .wrap h1{font-size:21px;line-height:1.25;margin:12px 0}
 .band p.lead,.band p.note{font-size:15px;line-height:1.55}
 main.band h2{font-size:19px;line-height:1.3;margin:0 0 12px}
 main.band .card{padding:18px;border:1px solid #2d2b3c;background:#11101b;box-shadow:none;border-radius:16px;min-width:0}
 main.band .grid2{gap:16px}
 main.band .wrap+.wrap{margin-top:20px!important}
 .band #src{height:150px;min-height:110px}
 .band .seg{flex-wrap:wrap}
 .band .aj-report{display:block;cursor:pointer;margin:14px 0;padding:14px;border:1px solid #2b2939;border-radius:12px;background:#100f19}
 .band .aj-report summary{font-weight:600;color:#f6f5fc}
 .band .aj-report[open] summary{margin-bottom:16px}
 .band .aj-report .sec{margin:0;padding-top:0;cursor:auto}
 main.band>.aj-toggle{width:93%;max-width:1280px;margin:0 auto 5px}
 .band .aj-toggle:hover{background:none;box-shadow:none;text-decoration:underline}
 .band :is(button,.btn):not(.aj-toggle):not(:has(*)){min-height:38px;padding:0 16px;font-size:14px}
 .band .seg button{font-size:14px}
 .band :is(input:not([type=range]),select){font-size:15px;padding:8px 11px}
 .band textarea{font-size:13px}
 .band .steps span{padding:4px 10px;font-size:12px}
 .band .sum{font-size:16px;padding:12px 16px}
 @media(max-width:740px){main.band .grid2{display:grid;grid-template-columns:1fr}.band .aj-intro{gap:5px}.band .aj-limit:not(.aj-full){max-height:170px}.band .wrap{min-width:0}.band .grid2>*{min-width:0}}
 `;
 d.head.append(style);
 const intro=d.createElement('div');intro.className='aj-intro';
 intro.innerHTML='<strong>'+tips[key]+'</strong><small>Modelová data</small>';
 head.prepend(intro);
 function toggle(label,els,limit=false){
  const list=Array.from(els);if(!list.length)return;
  const btn=d.createElement('button');btn.className='aj-toggle';btn.type='button';
  list[0].before(btn);
  function set(open){
   btn.textContent=open?(limit?'Zkrátit':'Skrýt • '+label):label;
   btn.setAttribute('aria-expanded',String(open));
   list.forEach(el=>{if(limit){el.classList.add('aj-limit');el.classList.toggle('aj-full',open)}else el.classList.toggle('aj-hidden',!open)});
  }
  set(false);
  if(limit){
   const el=list[0];
   const refresh=()=>{btn.hidden=!el.classList.contains('aj-full')&&el.scrollHeight<=el.clientHeight+1};
   refresh();
   new ResizeObserver(refresh).observe(el);
   new MutationObserver(refresh).observe(el,{childList:true,subtree:true,characterData:true});
  }
  btn.onclick=()=>set(btn.getAttribute('aria-expanded')!=='true');
 }
 toggle('Podrobnosti k ukázce',head.querySelectorAll(':scope > .tag,:scope > h1:not(#headline),:scope > .lead,:scope > .conn'));
 main.querySelectorAll('p.note').forEach(el=>toggle('Jak to funguje v praxi',[el]));
 if(key==='obsah'){
  toggle('Celý rozhovor',main.querySelectorAll('#tr'),true);
  toggle('Celý výstup',main.querySelectorAll('#ot'),true);
  toggle('Podklady k rozhovoru',main.querySelectorAll('.card:has(#tr) > p.small'));
 }
 if(key==='leady')toggle('Upravit váhy pro výběr firem',main.querySelectorAll(':scope > .wrap:first-child:has(#weights)'));
 if(key==='doklady')toggle('Všechny zprávy',main.querySelectorAll('.mails'),true);
 if(key==='dashboard'){
  const groups=[];
  main.querySelectorAll('.sec:not(#prehled)').forEach(el=>{
   const title=el.querySelector('h2');if(!title)return;
   const box=d.createElement('details'),summary=d.createElement('summary');
   box.className='aj-report';summary.textContent=title.textContent;
   el.before(box);box.append(summary,el);title.classList.add('aj-hidden');
   groups.push([el,box]);
   box.addEventListener('toggle',()=>{if(box.open)d.defaultView.dispatchEvent(new Event('resize'))});
  });
  const reveal=hash=>{for(const [el,box] of groups)if('#'+el.id===hash)box.open=true};
  head.querySelectorAll('.toc a').forEach(a=>a.addEventListener('click',()=>reveal(a.hash),true));
  reveal(d.location.hash);
  d.defaultView.addEventListener('hashchange',()=>reveal(d.location.hash));
 }
}
document.addEventListener('load',e=>{if(e.target instanceof HTMLIFrameElement)apply(e.target)},true);
document.querySelectorAll('iframe').forEach(apply);
})();
