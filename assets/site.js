(function(){
  var root=document.documentElement, key="site-lang", lang="";
  try{lang=localStorage.getItem(key)||""}catch(e){}
  if(lang!=="tr"&&lang!=="en"){lang=(navigator.language||"tr").toLowerCase().indexOf("tr")===0?"tr":"en"}
  function apply(l){
    root.setAttribute("data-lang",l); root.setAttribute("lang",l);
    var b=document.querySelectorAll(".lang button");
    for(var i=0;i<b.length;i++){b[i].setAttribute("aria-pressed", b[i].getAttribute("data-set")===l?"true":"false")}
    try{localStorage.setItem(key,l)}catch(e){}
  }
  apply(lang);
  document.addEventListener("click",function(e){
    var el=e.target.closest&&e.target.closest(".lang button");
    if(el){apply(el.getAttribute("data-set"))}
  });

  /* Menü: masaüstünde açılır başlıklar, telefonda "Menü" düğmesi */
  var nav=document.getElementById("menu"), mbtn=document.querySelector(".menu-btn");
  var groups=[].slice.call(document.querySelectorAll(".grp > button"));
  function setGroups(open,except){groups.forEach(function(g){if(g!==except){g.setAttribute("aria-expanded",open?"true":"false")}})}
  function setMenu(open){nav.classList.toggle("open",open); mbtn.setAttribute("aria-expanded",open?"true":"false"); setGroups(open)}
  mbtn.addEventListener("click",function(){setMenu(!nav.classList.contains("open"))});
  groups.forEach(function(g){g.addEventListener("click",function(){
    if(!nav.classList.contains("open")){setGroups(false,g)}
    g.setAttribute("aria-expanded",g.getAttribute("aria-expanded")==="true"?"false":"true");
  })});
  document.addEventListener("pointerdown",function(e){if(!e.target.closest("header.top")){setMenu(false)}else if(!nav.classList.contains("open")&&!e.target.closest(".grp")){setGroups(false)}},true);
  document.addEventListener("keydown",function(e){
    if(e.key!=="Escape"){return}
    var f=document.activeElement, grp=f&&f.closest&&f.closest(".grp"), inMenu=nav.classList.contains("open");
    if(!inMenu&&!nav.querySelector('[aria-expanded="true"]')){return}
    setMenu(false);
    if(inMenu){mbtn.focus()}else if(grp){grp.querySelector("button").focus()}
  });
  window.matchMedia("(max-width:820px)").addEventListener("change",function(){setMenu(false)});
})();
