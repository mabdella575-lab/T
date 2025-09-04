// ===== Helper =====
    const $ = (sel, root=document) => root.querySelector(sel);
    const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

    // ===== 2.1 Perfume Advisor =====
    const moodOptions = [
      {id:'هادئ', sub:'مطمئن ومريح'},
      {id:'مرح', sub:'طاقة وإشراقة'},
      {id:'جريء', sub:'قوي ولافت'},
    ];
    const toneOptions = [
      {id:'زهور', sub:'ياسمين، ورد، زهر البرتقال'},
      {id:'فواكه', sub:'تفاح، توت، خوخ'},
      {id:'أخشاب', sub:'أرز، صندل، عود'},
      {id:'عنبر', sub:'لمسة دافئة رزينة'},
    ];
    const timeOptions = [
      {id:'نهار', sub:'خفيف ومنعش'},
      {id:'ليل', sub:'أكثر عمقًا وغموضًا'},
      {id:'مناسبة خاصة', sub:'فخم وأثري'},
    ];

    const advisor = {
      mood:null, tone:null, time:null
    }

    function mountChoices(el, options, onPick){
      el.innerHTML = options.map(o => `
        <button class="choice" data-id="${o.id}"><strong>${o.id}</strong><small>${o.sub}</small></button>
      `).join('');
      el.addEventListener('click', e=>{
        const btn = e.target.closest('.choice'); if(!btn) return;
        onPick(btn.dataset.id)
      }, {once:true});
    }

    // Step 1
    mountChoices($('#moodChoices'), moodOptions, (id)=>{
      advisor.mood = id; advance(2);
    });
    // Step 2
    mountChoices($('#toneChoices'), toneOptions, (id)=>{
      advisor.tone = id; $('#advisorBg').setAttribute('data-tone', id); advance(3);
    });
    // Step 3
    mountChoices($('#timeChoices'), timeOptions, (id)=>{
      advisor.time = id; showResults();
    });

    function advance(step){
      $$('.step').forEach(s=> s.classList.remove('active'));
      $(`.step[data-step="${step}"]`).classList.add('active');
    }

    function showResults(){
      $$('.step').forEach(s=> s.classList.remove('active'));
      const box = $('#advisorResults');
      box.classList.remove('show');
      // Simple recommendation engine
      const base = [
        {name:'Abeer Elite', tag:'Signature', notes:'عنبر | ياسمين | عود', price:'2,490 EGP'},
        {name:'Noor Rouge', tag:'Evening', notes:'ورد | فانيلا | صندل', price:'2,350 EGP'},
        {name:'Sahar Bloom', tag:'Daylight', notes:'برغموت | توت | مسك', price:'1,980 EGP'},
        {name:'Rawan Oud', tag:'Royal', notes:'عود | ورد طائفي | عنبر', price:'3,150 EGP'},
        {name:'Layali Peach', tag:'Playful', notes:'خوخ | فانيلا | مسك', price:'2,050 EGP'}
      ];
      // filter by tone/time heuristics
      let picks = base.filter(p=>{
        if(advisor.tone === 'أخشاب' || advisor.tone === 'عنبر') return /عود|عنبر|صندل/.test(p.notes)
        if(advisor.tone === 'زهور') return /ورد|ياسمين/.test(p.notes)
        if(advisor.tone === 'فواكه') return /توت|خوخ/.test(p.notes)
        return true
      });
      if(advisor.time === 'نهار') picks = picks.filter(p=> /Daylight|Bloom|Playful/.test(p.tag) || /برغموت|توت|مسك/.test(p.notes));
      if(advisor.time === 'ليل' || advisor.time === 'مناسبة خاصة') picks = picks.filter(p=> /Royal|Evening|Elite/.test(p.tag) || /عود|عنبر/.test(p.notes));
      // ensure 3 items
      picks = [...new Set(picks)].slice(0,3);

      box.innerHTML = picks.map(p=>`
        <div class="perfume-card">
          <span class="badge">${p.tag}</span>
          <div style="height:140px; border-radius:14px; border:1px solid rgba(212,175,55,.18); background:radial-gradient(40% 60% at 50% 20%, rgba(212,175,55,.15), transparent 60%);"></div>
          <h4>${p.name}</h4>
          <div class="muted">${p.notes}</div>
          <div class="price-row" style="justify-content:space-between; align-items:center; margin-top:8px">
            <div class="price" style="font-size:18px">${p.price}</div>
            <button class="btn" onclick="scrollToProduct()">تعرّف أكثر</button>
          </div>
        </div>
      `).join('');
      requestAnimationFrame(()=> box.classList.add('show'))
    }

    window.scrollToProduct = () => {
      document.getElementById('product').scrollIntoView({behavior:'smooth'})
    }

    // ===== 2.2 360° Viewer =====
    const viewer = $('#viewer');
    const obj = $('#obj');
    let dragging = false, lastX = 0, rot = 0;

    const start = e=>{ dragging = true; lastX = (e.touches? e.touches[0].clientX : e.clientX) }
    const move = e=>{
      if(!dragging) return; const x = (e.touches? e.touches[0].clientX : e.clientX);
      const dx = x - lastX; lastX = x; rot += dx * 0.6; obj.style.transform = `rotateY(${rot}deg)`
    }
    const end = ()=> dragging = false

    viewer.addEventListener('mousedown', start); viewer.addEventListener('mousemove', move); window.addEventListener('mouseup', end)
    viewer.addEventListener('touchstart', start, {passive:true}); viewer.addEventListener('touchmove', move, {passive:true}); viewer.addEventListener('touchend', end)

    // Background pulse on note hover
    $$('.note').forEach(n=>{
      n.addEventListener('mouseenter', ()=> viewer.style.boxShadow = '0 0 0 2px rgba(212,175,55,.25), 0 30px 100px rgba(212,175,55,.18)')
      n.addEventListener('mouseleave', ()=> viewer.style.boxShadow = '')
    })

    // ===== Add to Cart with Fly Animation =====
    const addBtn = $('#addToCart');
    const cartIcon = $('#cartIcon');
    const cartCount = $('#cartCount');
    let count = 0;

    addBtn.addEventListener('click', (e)=>{
      // create ghost bottle
      const rect = e.currentTarget.closest('#product').querySelector('.viewer').getBoundingClientRect();
      const ghost = document.createElement('div'); ghost.className = 'fly';
      ghost.style.left = rect.left + 'px'; ghost.style.top = rect.top + 'px';
      document.body.appendChild(ghost);
      const cartRect = cartIcon.getBoundingClientRect();
      const dx = cartRect.left - rect.left; const dy = cartRect.top - rect.top;
      ghost.animate([
        {transform: 'translate(0,0) scale(1)', opacity: .95},
        {transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: .2}
      ], {duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)'}).onfinish = ()=> ghost.remove();
      // update count
      cartCount.textContent = (++count).toString();
    })

    // ===== 2.3 Royal Checkout =====
    const email = $('#email'); const emailOk = $('#emailState'); const emailX = $('#emailStateX');
    const phone = $('#phone'); const phoneOk = $('#phoneState'); const phoneX = $('#phoneStateX');
    const card = $('#card'); const brand = $('#brand');
    const exp = $('#exp'); const cvv = $('#cvv');

    function toggle(el, ok){ el.style.display = ok ? 'inline' : 'none' }
    function emailValid(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) }
    function egPhoneValid(v){ return /^(?:\+?20)?01[0-2,5]\d{8}$/.test(v.replace(/\s|-/g,'')) }

    email.addEventListener('input', ()=>{ const ok = emailValid(email.value); toggle(emailOk, ok); toggle(emailX, !ok) })
    phone.addEventListener('input', ()=>{ const ok = egPhoneValid(phone.value); toggle(phoneOk, ok); toggle(phoneX, !ok) })

    // Card formatting #### #### #### #### + brand detect
    function detectBrand(num){
      const n = num.replace(/\s/g,'');
      if(/^4\d{12}(?:\d{3})?$/.test(n)) return 'visa';
      if(/^(5[1-5]\d{14}|2(2[2-9]\d{12}|[3-6]\d{13}|7[01]\d{12}|720\d{12}))$/.test(n)) return 'mc';
      return ''
    }
    function brandSVG(type){
      if(type==='visa') return `<svg viewBox="0 0 512 160" width="36"><rect width="100%" height="100%" rx="8" fill="#0f0f13"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="ui-sans-serif" font-size="48" fill="#d4af37">VISA</text></svg>`
      if(type==='mc') return `<svg viewBox="0 0 200 120" width="36"><rect width="100%" height="100%" rx="8" fill="#0f0f13"/><circle cx="85" cy="60" r="28" fill="#d4af37"/><circle cx="115" cy="60" r="28" fill="#7a6427"/><text x="50%" y="94" text-anchor="middle" font-family="ui-sans-serif" font-size="18" fill="#d4af37">Mastercard</text></svg>`
      return ''
    }
    card.addEventListener('input', ()=>{
      let v = card.value.replace(/\D/g,'').slice(0,16);
      v = v.replace(/(.{4})/g,'$1 ').trim();
      const caret = card.selectionStart; card.value = v; card.setSelectionRange(caret, caret);
      const type = detectBrand(v.replace(/\s/g,'')); brand.innerHTML = brandSVG(type);
    })
    exp.addEventListener('input', ()=>{
      let v = exp.value.replace(/\D/g,'').slice(0,4);
      if(v.length>2) v = v.slice(0,2) + '/' + v.slice(2);
      exp.value = v
    })

    $('#payForm').addEventListener('submit', (e)=>{
      e.preventDefault();
      // quick checks
      const ok = emailValid(email.value) && egPhoneValid(phone.value) && card.value.replace(/\s/g,'').length>=16 && /\d{2}\/\d{2}/.test(exp.value) && /\d{3,4}/.test(cvv.value);
      if(!ok){ alert('يرجى استكمال البيانات بشكل صحيح.'); return }
      // hide form, show thank you
      $('#payForm').style.display='none';
      $('#thankyou').classList.add('show');
    })

    // Nav shortcut
    $('#toCheckout').addEventListener('click', ()=> document.getElementById('checkout').scrollIntoView({behavior:'smooth'}))