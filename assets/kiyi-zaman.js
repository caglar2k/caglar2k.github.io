/* Dönem düğmeleri haritayı o tarihe götürür */
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(".yil"); if(!b){return}
  var f=document.getElementById("kh"), w=f.contentWindow;
  if(w&&w.__donem){w.__donem(+b.getAttribute("data-y"));f.scrollIntoView({block:"center"})}
});
