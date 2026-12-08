const nav=document.getElementById("nav");
document.getElementById("mobileMenu").addEventListener("click",()=>nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
const modal=document.getElementById("modal");
function openModal(e){if(e)e.preventDefault();modal.classList.add("show");}
document.querySelectorAll('a[href="#login"]').forEach(a=>a.addEventListener("click",openModal));
document.getElementById("closeModal").addEventListener("click",()=>modal.classList.remove("show"));
document.getElementById("understand").addEventListener("click",()=>modal.classList.remove("show"));
modal.addEventListener("click",e=>{if(e.target===modal)modal.classList.remove("show");});
document.getElementById("year").textContent=new Date().getFullYear();
