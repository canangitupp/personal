document.getElementById("yil").textContent=new Date().getFullYear();

/* e-posta adresini parçalardan birleştir */
(function(){
  var a=document.getElementById("eposta");
  var adres=a.getAttribute("data-kullanici")+"@"+a.getAttribute("data-alan");
  a.href="mailto:"+adres;
  a.textContent=adres;
})();

/* tema */
(function(){
  var root=document.documentElement,btn=document.getElementById("theme");
  var sistemKoyu=window.matchMedia("(prefers-color-scheme: dark)");
  /* kayıtlı tercih <head> içindeki küçük betikte uygulandı;
     tercih yoksa tarayıcının/telefonun ayarı geçerli */
  function etkinTema(){
    return root.getAttribute("data-theme")||(sistemKoyu.matches?"dark":"light");
  }
  /* "Koyu tema" düğmesi koyu tema açıkken basılı (aria-pressed="true") görünür */
  function dugmeyiGuncelle(){
    btn.setAttribute("aria-pressed",etkinTema()==="dark"?"true":"false");
  }
  btn.addEventListener("click",function(){
    var next=etkinTema()==="dark"?"light":"dark";
    root.setAttribute("data-theme",next);
    try{localStorage.setItem("tema",next);}catch(e){}
    dugmeyiGuncelle();
  });
  if(sistemKoyu.addEventListener)sistemKoyu.addEventListener("change",dugmeyiGuncelle);
  dugmeyiGuncelle();
})();

/* telefonda açılır menü */
(function(){
  var btn=document.getElementById("menu-btn"),menu=document.getElementById("menu");
  function ac(acik){
    menu.classList.toggle("open",acik);
    btn.setAttribute("aria-expanded",acik?"true":"false");
    btn.textContent=acik?"Kapat":"Menü";
  }
  btn.addEventListener("click",function(){ac(!menu.classList.contains("open"));});
  /* bir bağlantıya dokununca menü kapanır */
  menu.addEventListener("click",function(e){if(e.target.closest("a"))ac(false);});
  /* Esc tuşu da menüyü kapatır */
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&menu.classList.contains("open")){ac(false);btn.focus();}
  });
})();

/* menüde okunan bölümü vurgula */
(function(){
  if(!("IntersectionObserver" in window))return;
  var links=document.querySelectorAll('#menu a[href^="#"]');
  var bolumler=[document.querySelector(".hero")];
  links.forEach(function(a){
    var b=document.querySelector(a.getAttribute("href"));
    if(b)bolumler.push(b);
  });
  function isaretle(id){
    links.forEach(function(a){
      if(id&&a.getAttribute("href")==="#"+id)a.setAttribute("aria-current","true");
      else a.removeAttribute("aria-current");
    });
  }
  /* Ekranın ortasındaki ince şeritten geçen bölüm "okunan bölüm" sayılır.
     Giriş (.hero) şeritteyken hiçbir bağlantı vurgulanmaz. */
  var gozlemci=new IntersectionObserver(function(kayitlar){
    kayitlar.forEach(function(k){if(k.isIntersecting)isaretle(k.target.id);});
  },{rootMargin:"-45% 0px -50% 0px"});
  bolumler.forEach(function(b){gozlemci.observe(b);});
  /* son bölüm kısa olduğu için sayfanın sonuna gelince onu vurgula */
  window.addEventListener("scroll",function(){
    if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4){
      isaretle(bolumler[bolumler.length-1].id);
    }
  },{passive:true});
})();

/* blog: etiket filtresi ve arama birlikte çalışır */
(function(){
  var box=document.getElementById("filters"),ara=document.getElementById("blog-ara"),
      sonuc=document.getElementById("blog-sonuc"),posts=document.querySelectorAll("details.post");
  var etiket="hepsi";
  /* Türkçeye göre küçük harf: "İ" > "i", "I" > "ı" */
  function kucult(t){return t.toLocaleLowerCase("tr");}
  function guncelle(){
    var kelime=kucult(ara.value.trim()),gorunen=0;
    posts.forEach(function(p){
      var metin=kucult(p.querySelector("summary").textContent+" "+p.querySelector(".post-body").textContent);
      var etiketUyuyor=etiket==="hepsi"||p.getAttribute("data-tag")===etiket;
      var kelimeUyuyor=!kelime||metin.indexOf(kelime)>-1;
      p.hidden=!(etiketUyuyor&&kelimeUyuyor);
      if(!p.hidden)gorunen++;
    });
    if(gorunen===0)sonuc.textContent="Bu aramaya uyan yazı yok.";
    else if(kelime)sonuc.textContent=gorunen+" yazı bulundu.";
    else sonuc.textContent="";
  }
  box.addEventListener("click",function(e){
    var b=e.target.closest("button");if(!b)return;
    etiket=b.getAttribute("data-f");
    box.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
    guncelle();
  });
  ara.addEventListener("input",guncelle);
})();

/* her yazının altına "Bağlantıyı kopyala" düğmesi */
(function(){
  document.querySelectorAll("details.post").forEach(function(p){
    var kutu=document.createElement("div");
    kutu.className="post-actions";
    var btn=document.createElement("button");
    btn.type="button";
    btn.className="link-btn";
    btn.textContent="Bağlantıyı kopyala";
    kutu.appendChild(btn);
    p.appendChild(kutu);
    btn.addEventListener("click",function(){
      var adres=location.origin+location.pathname+"#"+p.id;
      function bildir(yazi){
        btn.textContent=yazi;
        setTimeout(function(){btn.textContent="Bağlantıyı kopyala";},2500);
      }
      /* kopyalama olmazsa adres çubuğuna yazının adresi konur */
      function adresCubugunaYaz(){
        history.replaceState(null,"","#"+p.id);
        bildir("Adres çubuğundan kopyalayabilirsiniz");
      }
      if(navigator.clipboard&&window.isSecureContext){
        navigator.clipboard.writeText(adres).then(function(){bildir("Kopyalandı");},adresCubugunaYaz);
      }else adresCubugunaYaz();
    });
  });
})();

/* Adres #yazi-... ile bitiyorsa o yazıyı aç.
   Örnek: https://canangitupp.github.io/personal/#yazi-anket-hatalari */
(function(){
  function yaziyiAc(){
    var id=decodeURIComponent(location.hash.slice(1));
    var yazi=id&&document.getElementById(id);
    if(!yazi||!yazi.matches("details.post"))return;
    /* arama ya da filtre yazıyı gizliyorsa ikisini de sıfırla */
    if(yazi.hidden){
      document.getElementById("blog-ara").value="";
      document.querySelector('#filters [data-f="hepsi"]').click();
    }
    yazi.open=true;
    yazi.scrollIntoView();
  }
  window.addEventListener("hashchange",yaziyiAc);
  yaziyiAc();
})();

/* APA 7 kaynakça oluşturucu */
(function(){
  var form=document.getElementById("apa-form"),sonuc=document.getElementById("apa-sonuc"),
      atif=document.getElementById("apa-atif"),kopyalaBtn=document.getElementById("apa-kopyala");

  /* HTML'e yazarken < > & işaretlerini zararsız hale getir */
  function kacis(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
  /* nokta, soru ya da ünlemle bitmiyorsa sonuna nokta koy */
  function nokta(t){return /[.?!]$/.test(t)?t:t+".";}

  /* "Yılmaz, Ayşe Nur" > soyad: "Yılmaz", kisa: "Yılmaz, A. N."
     Virgül yoksa kurum adı sayılır ve olduğu gibi kalır. */
  function yazarCoz(satir){
    var i=satir.indexOf(",");
    if(i<0)return {soyad:satir,kisa:satir};
    var soyad=satir.slice(0,i).trim();
    var harfler=satir.slice(i+1).trim().split(/\s+/).filter(Boolean).map(function(ad){
      /* "Ayşe-Nur" > "A.-N." */
      return ad.split("-").map(function(p){return p.charAt(0).toLocaleUpperCase("tr")+".";}).join("-");
    });
    return {soyad:soyad,kisa:harfler.length?soyad+", "+harfler.join(" "):soyad};
  }

  /* APA 7: en çok 20 yazar yazılır; 21 ve fazlasında ilk 19, ". . ." ve son yazar */
  function yazarListesi(liste,baglac){
    var k=liste.map(function(a){return a.kisa;});
    if(k.length===1)return k[0];
    var son=baglac==="ve"?" ve ":", & ";
    if(k.length<=20)return k.slice(0,-1).join(", ")+son+k[k.length-1];
    return k.slice(0,19).join(", ")+", . . . "+k[k.length-1];
  }

  /* "10.1234/abcd" ya da "doi:10.1234/abcd" > "https://doi.org/10.1234/abcd" */
  function doiYaz(d){
    d=d.replace(/^doi:\s*/i,"");
    return /^10\./.test(d)?"https://doi.org/"+d:d;
  }

  function olustur(){
    function v(ad){return form.elements[ad].value.trim();}
    var tur=form.elements["tur"].value;

    /* seçilen kaynak türüne ait alanları göster, ötekileri gizle */
    form.querySelectorAll("[data-tur]").forEach(function(el){
      el.hidden=el.getAttribute("data-tur")!==tur;
    });

    var yazarlar=v("yazarlar").split("\n").map(function(s){return s.trim();}).filter(Boolean).map(yazarCoz);
    var baslik=v("baslik");
    if(!yazarlar.length&&!baslik){
      sonuc.innerHTML='<span class="hint">Bilgileri girdikçe kaynakça satırı burada oluşur.</span>';
      atif.textContent="";
      kopyalaBtn.hidden=true;
      return;
    }
    var yil=v("yil")||"t.y.";
    var tarih=(tur==="web"&&v("yil")&&v("gunay"))?yil+", "+v("gunay"):yil;

    /* Satır parçalardan kurulur. Her parça: metin, italik mi, öncekine bitişik mi. */
    var parcalar=[];
    function ekle(metin,italik,bitisik){if(metin)parcalar.push({m:metin,i:italik,b:bitisik});}

    function baslikEkle(){
      if(!baslik)return;
      if(tur==="makale"){ekle(nokta(baslik),false);return;}
      ekle(baslik,true);
      if(tur==="kitap"&&v("baski"))ekle(" ("+v("baski")+". bs.).",false,true);
      else if(!/[.?!]$/.test(baslik))ekle(".",false,true);
    }
    if(yazarlar.length){
      ekle(nokta(yazarListesi(yazarlar,v("baglac"))),false);
      ekle("("+tarih+").",false);
      baslikEkle();
    }else{
      /* yazar yoksa başlık yazarın yerine geçer */
      baslikEkle();
      ekle("("+tarih+").",false);
    }

    if(tur==="kitap"){
      if(v("yayinevi"))ekle(nokta(v("yayinevi")),false);
    }else if(tur==="makale"){
      if(v("dergi")){
        /* dergi adı ve cilt italik; sayı ve sayfalar düz */
        ekle(v("dergi")+(v("cilt")?", "+v("cilt"):""),true);
        var sayfa=v("sayfalar").replace(/\s*-\s*/,"–");
        ekle((v("sayi")?"("+v("sayi")+")":"")+(sayfa?", "+sayfa:"")+".",false,true);
      }
    }else{
      if(v("site"))ekle(nokta(v("site")),false);
    }
    if(v("doi"))ekle(doiYaz(v("doi")),false);

    var html="";
    parcalar.forEach(function(p,n){
      if(n>0&&!p.b)html+=" ";
      html+=p.i?"<i>"+kacis(p.m)+"</i>":kacis(p.m);
    });
    sonuc.innerHTML=html;
    kopyalaBtn.hidden=false;

    /* metin içi atıf: 1 yazar (Soyad, Yıl), 2 yazar (Soyad & Soyad, Yıl), 3+ yazar (Soyad vd., Yıl) */
    var kim;
    if(yazarlar.length===1)kim=kacis(yazarlar[0].soyad);
    else if(yazarlar.length===2)kim=kacis(yazarlar[0].soyad+(v("baglac")==="ve"?" ve ":" & ")+yazarlar[1].soyad);
    else if(yazarlar.length>2)kim=kacis(yazarlar[0].soyad)+" vd.";
    else kim=tur==="makale"?"“"+kacis(baslik)+"”":"<i>"+kacis(baslik)+"</i>";
    atif.innerHTML="("+kim+", "+kacis(yil)+")";
  }

  form.addEventListener("input",olustur);
  form.addEventListener("change",olustur);
  form.addEventListener("submit",function(e){e.preventDefault();});
  olustur();

  /* Kopyalarken hem biçimli (italikli) hem düz metin panoya konur. */
  kopyalaBtn.addEventListener("click",function(){
    var html=sonuc.innerHTML,duz=sonuc.textContent;
    function bildir(t){
      kopyalaBtn.textContent=t;
      setTimeout(function(){kopyalaBtn.textContent="Kaynakça satırını kopyala";},2500);
    }
    function sec(){
      /* kopyalama olmazsa satırı seç; ziyaretçi kendisi kopyalasın */
      var r=document.createRange();r.selectNodeContents(sonuc);
      var se=window.getSelection();se.removeAllRanges();se.addRange(r);
      bildir("Satır seçildi, kopyalayabilirsiniz");
    }
    function duzKopyala(){
      navigator.clipboard.writeText(duz).then(function(){bildir("Kopyalandı");},sec);
    }
    if(!navigator.clipboard){sec();return;}
    if(window.ClipboardItem&&navigator.clipboard.write){
      navigator.clipboard.write([new ClipboardItem({
        "text/html":new Blob([html],{type:"text/html"}),
        "text/plain":new Blob([duz],{type:"text/plain"})
      })]).then(function(){bildir("Kopyalandı");},duzKopyala);
    }else duzKopyala();
  });
})();

/* anket öz denetim listesi: işaretler bu tarayıcıda (localStorage) saklanır */
(function(){
  var liste=document.getElementById("anket-maddeler"),kutular=liste.querySelectorAll("input"),
      durum=document.getElementById("anket-durum"),cubuk=document.getElementById("anket-cubuk"),
      ANAHTAR="anket-listesi";
  var kayitli=[];
  try{kayitli=JSON.parse(localStorage.getItem(ANAHTAR))||[];}catch(e){}
  kutular.forEach(function(k){k.checked=kayitli.indexOf(k.value)>-1;});

  function guncelle(){
    var secili=[];
    kutular.forEach(function(k){if(k.checked)secili.push(k.value);});
    durum.textContent=secili.length===kutular.length
      ?"Hepsi tamam. Anketiniz uygulamaya hazır görünüyor."
      :secili.length+" / "+kutular.length+" madde tamam";
    cubuk.max=kutular.length;
    cubuk.value=secili.length;
    try{localStorage.setItem(ANAHTAR,JSON.stringify(secili));}catch(e){}
  }
  liste.addEventListener("change",guncelle);
  document.getElementById("anket-sifirla").addEventListener("click",function(){
    kutular.forEach(function(k){k.checked=false;});
    guncelle();
  });
  guncelle();
})();

/* terimler sözlüğünde arama */
(function(){
  var ara=document.getElementById("sozluk-ara"),sonuc=document.getElementById("sozluk-sonuc"),
      terimler=document.querySelectorAll("#sozluk-liste > div");
  function kucult(t){return t.toLocaleLowerCase("tr");}
  ara.addEventListener("input",function(){
    var kelime=kucult(ara.value.trim()),bulunan=0;
    terimler.forEach(function(t){
      var uyuyor=!kelime||kucult(t.textContent).indexOf(kelime)>-1;
      t.hidden=!uyuyor;
      if(uyuyor)bulunan++;
    });
    if(!kelime)sonuc.textContent="";
    else if(bulunan)sonuc.textContent=bulunan+" terim bulundu.";
    else sonuc.textContent="Bu kelimeyle eşleşen terim yok.";
  });
})();
