/* İletişim formu: iletiyi Web3Forms üzerinden e-postaya gönderir.
   ACCESS_KEY tarayıcıda görünür; e-posta adresini içermez, yalnızca form iletmeye yarar. */
(function(){
  var ACCESS_KEY="f2762e49-4578-4d9a-8f34-e1ca1f44927d";
  var form=document.getElementById("contact-form"), status=document.getElementById("form-status"), btn=form.querySelector("button[type=submit]");
  function show(state){
    status.setAttribute("data-state",state);
    var m=status.querySelectorAll("[data-msg]");
    for(var i=0;i<m.length;i++){m[i].hidden=m[i].getAttribute("data-msg")!==state}
  }
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var d=Object.fromEntries(new FormData(form));
    d.access_key=ACCESS_KEY;
    d.subject=(form.getAttribute("data-konu")||"caglar.ca iletişim formu")+": "+d.name;
    btn.disabled=true; show("sending");
    fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(d)})
      .then(function(r){return r.json().then(function(j){if(!r.ok||!j.success){throw new Error(j.message||r.status)}})})
      .then(function(){form.reset(); show("ok")})
      .catch(function(){show("error")})
      .then(function(){btn.disabled=false});
  });
})();
