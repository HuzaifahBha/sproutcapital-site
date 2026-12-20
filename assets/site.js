(function(){
  var $=function(id){return document.getElementById(id)};
  var all=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var views=all('.view'),names=views.map(function(v){return v.dataset.view}),current=null,io=null;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

  /* ---------- one view per page ---------- */
  function route(){
    current=names[0];
    if(!still)all('video').forEach(function(x){var p=x.play();if(p&&p.catch)p.catch(function(){})});
    setup();
  }

  /* ---------- reveal + count-up ---------- */
  function countUp(el){
    var end=+el.dataset.count,start=end>1000?end-40:0,t0=null,d=1100;
    function step(t){if(!t0)t0=t;var k=clamp((t-t0)/d,0,1);k=1-Math.pow(1-k,3);el.textContent=Math.round(start+(end-start)*k);if(k<1)requestAnimationFrame(step)}
    requestAnimationFrame(step);
  }
  function setup(){
    if(io)io.disconnect();
    var v=views[names.indexOf(current)];
    measure();
    if(still||!('IntersectionObserver' in window))return;
    io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(!e.isIntersecting)return;
      var el=e.target;el.classList.remove('pre');
      if(el.dataset.count&&!el.dataset.done){el.dataset.done=1;countUp(el)}
      io.unobserve(el);
    })},{rootMargin:'0px 0px -12% 0px',threshold:.08});
    var vh=window.innerHeight;
    all('[data-r],[data-z]',v).forEach(function(el,i){
      if(el.getBoundingClientRect().top>vh*.9){el.classList.add('pre');el.style.transitionDelay=(i%3)*70+'ms'}
      io.observe(el);
    });
    all('[data-count]',v).forEach(function(el){if(!el.dataset.done)io.observe(el)});
  }

  /* ---------- scroll-driven pieces ---------- */
  var journey=$('journey'),track=$('track'),jfill=$('jfill'),steps=$('steps'),viewer=$('viewer'),travel=0;
  function measure(){
    if(!journey){onScroll();return}
    var flat=still||window.innerWidth<900;
    journey.classList.toggle('flat',flat);
    if(flat){journey.style.height='';track.style.transform='';travel=0}
    else{travel=Math.max(0,track.scrollWidth-window.innerWidth);journey.style.height=(journey.querySelector('.pin').offsetHeight+travel)+'px'}
    onScroll();
  }
  var ticking=false;
  function onScroll(){
    var y=window.scrollY,vh=window.innerHeight,doc=document.documentElement.scrollHeight-vh;
    $('bar').style.transform='scaleX('+(doc>0?clamp(y/doc,0,1):0)+')';
    $('top').classList.toggle('stuck',y>8);
    all('[data-slide]').forEach(function(el){
      if(el.offsetParent===null)return;
      var r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
      el.style.transform='translate3d('+(-(vh-r.top)*(+el.dataset.slide)).toFixed(1)+'px,0,0)';
    });
    if(still)return;
    all('[data-parallax]').forEach(function(el){
      if(el.offsetParent===null)return;
      var r=el.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;
      el.style.transform='translate3d(0,'+(-(r.top-72)*(+el.dataset.parallax)).toFixed(1)+'px,0)';
    });
    if(current==='home'&&travel>0){
      var top=journey.getBoundingClientRect().top-72,p=clamp(-top/travel,0,1);
      track.style.transform='translate3d('+(-p*travel).toFixed(1)+'px,0,0)';
      jfill.style.transform='scaleX('+p+')';
    }
    if(current==='services'){
      var s=steps.getBoundingClientRect();
      steps.style.setProperty('--p',clamp((vh*.85-s.top)/(vh*.55),0,1).toFixed(3));
    }
    if(current==='materials'){
      var best=0,bd=1e9;
      all('#cat .grp').forEach(function(g){var r=g.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-vh*.5);if(d<bd){bd=d;best=+g.dataset.img}});
      if(viewer.dataset.on!=best){
        viewer.dataset.on=best;
        all('img',viewer).forEach(function(im,i){im.classList.toggle('on',i===best)});
        $('vcap').textContent=all('img',viewer)[best].dataset.cap;
        $('vcount').textContent='0'+(best+1);
      }
    }
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){onScroll();ticking=false})}},{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('load',measure);

  /* phone: copy each group's photo into the group */
  var vimgs=viewer?all('img',viewer):[];
  all('#cat .grp').forEach(function(g){
    var src=vimgs[+g.dataset.img];if(!src)return;
    var f=document.createElement('figure');f.className='gimg';
    var im=src.cloneNode();im.className='';im.loading='lazy';
    var cap=document.createElement('figcaption');cap.textContent=src.dataset.cap;
    f.appendChild(im);f.appendChild(cap);g.insertBefore(f,g.firstChild);
  });

  /* ---------- meeting form ---------- */
  (function(){
  var form=$('mform'),TO='huzaifah@sproutcapital.co.za';
  if(!form)return;
  function val(id){return $(id).value.trim()}
  function pick(n){var e=form.querySelector('input[name="'+n+'"]:checked');return e?e.value:''}
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=val('f-name'),co=val('f-co'),mat=val('f-mat'),email=val('f-email');
    if(!name||!co||!mat||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){$('f-err').hidden=false;return}
    $('f-err').hidden=true;$('f-ok').hidden=true;$('out').classList.remove('on');
    var lines=['Hello Sprout Capital,','','I would like to book a meeting.','','Name: '+name,'Company: '+co,'Email: '+email];
    if(val('f-phone'))lines.push('Phone: '+val('f-phone'));
    lines.push('Interest: '+pick('side'),'Material: '+mat);
    if(val('f-ton'))lines.push('Tonnes per month: '+val('f-ton'));
    lines.push('Meeting: '+pick('how'));
    if(val('f-date'))lines.push('Preferred date: '+val('f-date'));
    if(val('f-tz'))lines.push('City or time zone: '+val('f-tz'));
    if(val('f-note'))lines.push('','Notes: '+val('f-note'));
    var body=lines.join('\n'),subject='Meeting request: '+mat+' ('+co+')';
    $('f-out').value='To: '+TO+'\nSubject: '+subject+'\n\n'+body;
    $('f-mailto').href='mailto:'+TO+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    var btn=$('f-send'),fallback=function(){$('out').classList.add('on');btn.disabled=false;btn.textContent='Send request'};
    btn.disabled=true;btn.textContent='Sending';
    try{
      fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({access_key:'a0a3a0a7-15e9-4b02-b823-dd9a8495151f',subject:subject,from_name:'Sprout Capital website',name:name,email:email,replyto:email,message:body,botcheck:$('f-hp').checked})})
      .then(function(r){return r.json()}).then(function(d){
        if(!d||!d.success){fallback();return}
        form.reset();btn.disabled=false;btn.textContent='Send request';$('f-ok').hidden=false;
      }).catch(fallback);
    }catch(err){fallback()}
  });
  var c=$('f-copy');
  c.addEventListener('click',function(){
    var done=function(){c.textContent='Copied';setTimeout(function(){c.textContent='Copy request'},1800)};
    var fail=function(){$('f-out').focus();$('f-out').select();c.textContent='Selected. Press copy.'};
    try{navigator.clipboard.writeText($('f-out').value).then(done,fail)}catch(err){fail()}
  });
  })();

  route();
})();
