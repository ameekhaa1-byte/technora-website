const menuBtn=document.querySelector('#menuBtn');const nav=document.querySelector('#nav');menuBtn.addEventListener('click',()=>nav.classList.toggle('open'));document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
// Subtle pointer lighting on desktop; no effect on touch devices.
if(matchMedia('(pointer:fine)').matches){document.addEventListener('pointermove',e=>{document.documentElement.style.setProperty('--mx',e.clientX+'px');document.documentElement.style.setProperty('--my',e.clientY+'px')})}
