// Isolated experiment; no extraction or storage of LinkedIn profile data.
const card=document.querySelector('.connect-phone[data-profile="linkedin"]');
if(card){
  const stage=card.querySelector('.linkedin-badge-stage');
  let frame;
  function fit(){if(frame){const r=stage.getBoundingClientRect();frame.style.setProperty('--badge-scale',String(Math.min(r.width/300,r.height/420,1)));}}
  new ResizeObserver(fit).observe(stage);
  function start(){
    if(frame)return;
    stage.hidden=false;
    frame=document.createElement('iframe');
    frame.title='LinkedIn official public profile badge';
    frame.tabIndex=-1;
    frame.setAttribute('aria-hidden','true');
    frame.setAttribute('sandbox','allow-scripts');
    frame.src='/linkedin-badge-experiment.html';
    stage.append(frame);
    fit();
    card.dataset.badgeState='loading';
    setTimeout(()=>{if(!card.classList.contains('linkedin-badge-ready'))card.dataset.badgeState='fallback-timeout';},18000);
  }
  window.addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow||e.data?.kind!=='linkedin-badge-experiment')return;
    const state=e.data.state;
    if(!['avatar-rendered','nested-frame-unverified','script-loaded','script-error','fallback-timeout'].includes(state))return;
    card.dataset.badgeState=state;
    card.classList.toggle('linkedin-badge-ready',state==='avatar-rendered');
  });
  card.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')start();});
  card.querySelector('.phone-trigger').addEventListener('focus',start);
  new MutationObserver(()=>{if(card.classList.contains('is-inline-open'))start();}).observe(card,{attributes:true,attributeFilter:['class']});
}
