
(()=>{"use strict";
const header=document.querySelector(".site-header");
const updateHeader=()=>header?.classList.toggle("oe-scrolled",window.scrollY>40);
window.addEventListener("scroll",updateHeader,{passive:true});updateHeader();
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-gallery]").forEach(box=>{
 const track=box.querySelector(".oe-gallery-track"),items=[...track.children],prev=box.querySelector("[data-gallery-prev]"),next=box.querySelector("[data-gallery-next]"),count=box.querySelector("[data-gallery-count]");

 // Training pages use one real visible frame; no scrollWidth/offsetLeft assumptions.
 if(box.closest(".ocean-training")){
   if(!track||!items.length||!prev||!next||!count)return;
   let current=0,gesture=null,wheelTime=0;
   const show=index=>{
     current=Math.max(0,Math.min(items.length-1,index));
     items.forEach((item,i)=>{item.hidden=i!==current;item.setAttribute("aria-hidden",String(i!==current));});
     track.classList.add("oe-single-ready");
     count.textContent=(current+1)+" / "+items.length;
     prev.disabled=current===0;next.disabled=current===items.length-1;
   };
   const step=direction=>show(current+direction);
   prev.addEventListener("click",()=>step(-1));next.addEventListener("click",()=>step(1));
   track.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowRight"?1:-1)}});
   track.addEventListener("pointerdown",e=>{
     if(!e.isPrimary||e.button!==0)return;
     gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
     if(e.pointerType==="mouse"){track.setPointerCapture(e.pointerId);track.classList.add("is-dragging");}
   });
   track.addEventListener("pointerup",e=>{
     if(!gesture||gesture.id!==e.pointerId)return;
     const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
     gesture=null;track.classList.remove("is-dragging");
     if(Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.25)step(dx<0?1:-1);
   });
   const cancel=()=>{gesture=null;track.classList.remove("is-dragging")};
   track.addEventListener("pointercancel",cancel);track.addEventListener("lostpointercapture",cancel);
   track.addEventListener("wheel",e=>{
     if(Math.abs(e.deltaX)<Math.abs(e.deltaY)||Math.abs(e.deltaX)<12)return;
     e.preventDefault();const now=Date.now();if(now-wheelTime<350)return;wheelTime=now;step(e.deltaX>0?1:-1);
   },{passive:false});
   show(0);return;
 }
 let active=0;const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const offsets=()=>items.map(item=>Math.max(0,Math.min(item.offsetLeft-items[0].offsetLeft,track.scrollWidth-track.clientWidth)));
 const refresh=()=>{const o=offsets();active=o.reduce((best,x,i)=>Math.abs(x-track.scrollLeft)<Math.abs(o[best]-track.scrollLeft)?i:best,0);if(track.scrollLeft>=track.scrollWidth-track.clientWidth-3)active=items.length-1;count.textContent=(active+1)+" / "+items.length;prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=track.scrollWidth-track.clientWidth-3};
 const move=dir=>{const o=offsets();let target=dir>0?o.find(x=>x>track.scrollLeft+3):[...o].reverse().find(x=>x<track.scrollLeft-3);track.scrollTo({left:target??(dir>0?track.scrollWidth:0),behavior:reduced()?"auto":"smooth"})};
 prev.addEventListener("click",()=>move(-1));next.addEventListener("click",()=>move(1));track.addEventListener("scroll",refresh,{passive:true});window.addEventListener("resize",refresh,{passive:true});
 track.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();move(e.key==="ArrowRight"?1:-1)}});
 let start=null,left=0,drag=false;
 track.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0)return;start=e.clientX;left=track.scrollLeft;drag=false;track.setPointerCapture(e.pointerId)});
 track.addEventListener("pointermove",e=>{if(start===null)return;const d=e.clientX-start;if(Math.abs(d)>5)drag=true;if(drag){track.classList.add("is-dragging");track.scrollLeft=left-d}});
 const end=()=>{if(start===null)return;start=null;track.classList.remove("is-dragging");refresh()};track.addEventListener("pointerup",end);track.addEventListener("pointercancel",end);refresh();
});
document.querySelectorAll("[data-reviews]").forEach(box=>{const items=[...box.querySelectorAll("blockquote")],count=box.querySelector("[data-review-count]");let i=0,x=null;const show=n=>{i=(n+items.length)%items.length;items.forEach((el,j)=>el.hidden=j!==i);count.textContent=(i+1)+" / "+items.length};box.querySelector("[data-review-prev]").addEventListener("click",()=>show(i-1));box.querySelector("[data-review-next]").addEventListener("click",()=>show(i+1));box.addEventListener("touchstart",e=>{x=e.touches[0].clientX},{passive:true});box.addEventListener("touchend",e=>{if(x!==null&&Math.abs(e.changedTouches[0].clientX-x)>45)show(i+(e.changedTouches[0].clientX<x?1:-1));x=null},{passive:true});show(0)});
})();