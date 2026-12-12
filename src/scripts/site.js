(function(){
  var dlg=document.getElementById("bio");
  if(dlg){
  document.querySelectorAll(".abre-bio").forEach(function(b){b.addEventListener("click",function(){
    var t=document.getElementById(b.dataset.bio);var c=dlg.querySelector(".bio-cuerpo");
    c.innerHTML="";c.appendChild(t.content.cloneNode(true));dlg.showModal();
  })});
  dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
  }



  document.getElementById("hamb").addEventListener("click",function(){
    var m=document.getElementById("menu");var ab=m.classList.toggle("abierto");this.setAttribute("aria-expanded",ab?"true":"false");
  });

  // Precios: mensual / anual (anual = 10 meses, se muestra el equivalente mensual)
  function clp(n){return "$"+Math.round(n).toLocaleString("es-CL")}
  var sw=document.getElementById("anual");
  function precios(){
    var anual=sw.getAttribute("aria-checked")==="true";
    document.querySelectorAll(".monto[data-mensual]").forEach(function(m){
      var v=+m.dataset.mensual;
      m.innerHTML=(anual?clp(v*10/12):clp(v))+" <small>/mes</small>";
      m.nextElementSibling.textContent=anual?("Pagas "+clp(v*10)+" al año"):"";
    });
  }
  if(sw){
    sw.addEventListener("click",function(){sw.setAttribute("aria-checked",sw.getAttribute("aria-checked")!=="true");precios()});
    precios();
  }

  // Copiar contacto
  document.querySelectorAll(".copiar").forEach(function(btn){
    btn.addEventListener("click",function(){
      function ok(){btn.textContent="Copiado";setTimeout(function(){btn.textContent="Copiar"},1600)}
      function sel(){var r=document.createRange();r.selectNodeContents(btn.previousElementSibling);var s=getSelection();s.removeAllRanges();s.addRange(r);btn.textContent="Seleccionado"}
      try{navigator.clipboard.writeText(btn.dataset.copiar).then(ok,sel)}catch(e){sel()}
    });
  });

  function marca(el,ok){el.classList.toggle("invalido",!ok);return ok}
  var reMail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

  // Cotizar (4 pasos)
  var fc=document.getElementById("f-cotizar"),paso=1;
  if(fc){
  var atras=document.getElementById("c-atras"),sig=document.getElementById("c-sig");
  function v(n){return (fc.querySelector('input[name="'+n+'"]:checked')||{}).value||""}
  function render(){
    fc.querySelectorAll(".paso").forEach(function(p){p.classList.toggle("activo",+p.dataset.paso===paso)});
    fc.querySelectorAll(".progreso i").forEach(function(b,i){b.classList.toggle("hecho",i<paso)});
    atras.hidden=paso===1||paso>4;sig.hidden=paso>4;
    sig.textContent=paso===4?"Enviar solicitud":"Siguiente";
    if(paso===4){
      var f=[["Tipo",v("tipo")],["Objetivo",document.getElementById("objetivo").value.trim()],["Público",document.getElementById("publico").value.trim()||"Sin indicar"],["Plazo",document.getElementById("plazo").value||"Sin indicar"],["Licitación",document.getElementById("licitacion").value]];
      document.getElementById("resumen").innerHTML='<b>Tu solicitud</b>'+f.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join("");
    }
  }
  function valida(){
    if(paso===1) return marca(document.getElementById("b-tipo"),!!v("tipo"));
    if(paso===2) return marca(document.getElementById("c-obj"),document.getElementById("objetivo").value.trim().length>=10);
    if(paso===4){
      var a=marca(document.getElementById("c-nom"),document.getElementById("nombre").value.trim().length>1);
      var b=marca(document.getElementById("c-mail"),reMail.test(document.getElementById("correo").value.trim()));
      var c=marca(document.getElementById("b-ok"),document.getElementById("consent").checked);
      return a&&b&&c}
    return true;
  }
  sig.addEventListener("click",function(){
    if(!valida()) return;
    if(paso===4) document.getElementById("listo-c").textContent="Gracias, "+document.getElementById("nombre").value.trim().split(" ")[0]+". Te enviamos una cotización en 24 horas, o te escribimos antes si necesitamos aclarar algo.";
    paso++;render();fc.scrollIntoView({block:"start"});
  });
  atras.addEventListener("click",function(){paso--;render()});
  fc.addEventListener("change",function(e){if(e.target.closest(".invalido")) valida()});
  fc.addEventListener("submit",function(e){e.preventDefault()});
  render();
  }

  // Demo
  var fd=document.getElementById("f-demo");
  if(fd){
  var sug={"1":"Para 1 estudio al mes te sirve el plan Inicial.","2 a 4":"Para 2 a 4 estudios al mes mira los planes Equipo o Profesional.","5 a 10":"Para 5 a 10 estudios al mes mira los planes Profesional o Agencia.","Más de 10":"Con más de 10 estudios al mes conversemos un plan Enterprise."};
  fd.addEventListener("change",function(e){
    if(e.target.name==="vol") document.getElementById("sugerencia").textContent=sug[e.target.value];
    if(e.target.closest(".invalido")) vd();
  });
  function vd(){
    var a=marca(document.getElementById("d-nom"),document.getElementById("d-nombre").value.trim().length>1);
    var b=marca(document.getElementById("d-emp"),document.getElementById("d-empresa").value.trim().length>1);
    var c=marca(document.getElementById("d-mail"),reMail.test(document.getElementById("d-correo").value.trim()));
    var d=marca(document.getElementById("d-ok"),document.getElementById("d-consent").checked);
    return a&&b&&c&&d;
  }
  document.getElementById("d-enviar").addEventListener("click",function(){
    if(!vd()) return;
    document.getElementById("listo-d").textContent="Gracias, "+document.getElementById("d-nombre").value.trim().split(" ")[0]+". Te escribimos dentro de 1 día hábil para fijar la hora.";
    fd.querySelectorAll(".paso").forEach(function(p){p.classList.toggle("activo",p.dataset.paso==="2")});
    this.hidden=true;
  });
  fd.addEventListener("submit",function(e){e.preventDefault()});
  }

  // Banner tipo Criteria: deslizamiento horizontal, flechas a los lados, gesto de deslizar en pantallas táctiles
  (function(){
    var ban=document.getElementById("banner"); if(!ban) return;
    var pista=document.getElementById("pista");
    var lams=[].slice.call(pista.querySelectorAll(".lamina"));
    var n=0,timer=null,sobre=false;
    var quieto=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function ir(k){
      n=(k+lams.length)%lams.length;
      pista.style.transform="translateX("+(-100*n)+"%)";
      lams.forEach(function(l,i){l.classList.toggle("activa",i===n);l.setAttribute("aria-hidden",i===n?"false":"true");
        l.querySelectorAll("a").forEach(function(a){a.tabIndex=i===n?0:-1})});
    }
    function tic(){clearInterval(timer);if(quieto) return;timer=setInterval(function(){if(!sobre) ir(n+1)},7000)}
    document.getElementById("ban-ant").addEventListener("click",function(){ir(n-1);tic()});
    document.getElementById("ban-sig").addEventListener("click",function(){ir(n+1);tic()});
    ban.addEventListener("mouseenter",function(){sobre=true});
    ban.addEventListener("mouseleave",function(){sobre=false});
    ban.addEventListener("focusin",function(){sobre=true});
    ban.addEventListener("focusout",function(){sobre=false});
    var x0=null;
    ban.addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});
    ban.addEventListener("touchend",function(e){if(x0===null) return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50){ir(dx<0?n+1:n-1);tic()}x0=null});
    ir(0);tic();
  })();

  // Qué estudios hacemos: selector de necesidades
  (function(){
    var tabs=[].slice.call(document.querySelectorAll('.decidir-lista [role="tab"]')); if(!tabs.length) return;
    function elegir(t,foco){
      tabs.forEach(function(x){var on=x===t;x.setAttribute("aria-selected",on?"true":"false");x.tabIndex=on?0:-1;document.getElementById(x.getAttribute("aria-controls")).hidden=!on});
      if(foco) t.focus();
    }
    tabs.forEach(function(t,i){
      t.addEventListener("click",function(){elegir(t)});
      t.addEventListener("keydown",function(e){
        var k=e.key==="ArrowDown"||e.key==="ArrowRight"?1:e.key==="ArrowUp"||e.key==="ArrowLeft"?-1:0;
        if(k){e.preventDefault();elegir(tabs[(i+k+tabs.length)%tabs.length],true)}
      });
    });
  })();

  // Noticias: buscador y categorías
  (function(){
    var input=document.getElementById("buscar-nota"); if(!input) return;
    var cat="";
    var items=[].slice.call(document.querySelectorAll('[data-ruta="noticias"] [data-titulo]'));
    function filtrar(){
      var q=input.value.trim().toLowerCase(),vis=0;
      items.forEach(function(it){var ok=(!cat||it.dataset.cat===cat)&&(!q||it.dataset.titulo.indexOf(q)>=0);it.hidden=!ok;if(ok)vis++});
      document.getElementById("sin-notas").hidden=vis>0;
    }
    input.addEventListener("input",filtrar);
    document.querySelectorAll("#categorias button").forEach(function(b){
      b.addEventListener("click",function(){
        cat=b.dataset.cat;
        document.querySelectorAll("#categorias button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
        filtrar();
      });
    });
  })();

})();
