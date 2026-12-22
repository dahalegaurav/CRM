
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const bookElement = $('#book');
  if (!bookElement) return;

  // Replace this with the business WhatsApp number (country code + number, digits only).
  const WHATSAPP_NUMBER = '918888015803';
  const STORAGE = { favourites: 'cmg_favourites_v1', analytics: 'cmg_analytics_v1' };
  const products = [
    { id:'baby', name:'Baby hand & feet casting', category:'Baby collection', page:4, image:'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=1000&q=85', description:'Tiny hands and little feet, preserved as a keepsake.' },
    { id:'baby-details', name:'Baby keepsake frame', category:'Baby collection', page:5, image:'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1000&q=85', description:'A personalised memory with name and date details.' },
    { id:'family', name:'Family concept casting', category:'Family collection', page:6, image:'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=85', description:'A shared keepsake celebrating family connection.' },
    { id:'parent', name:'Parent hand casting', category:'Parent collection', page:8, image:'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1000&q=85', description:'A symbol of care and togetherness.' },
    { id:'ashirwad', name:'Ashirwad casting', category:'Special collection', page:9, image:'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=85', description:'A heartfelt keepsake celebrating blessings and generations.' },
    { id:'premium', name:'Premium frame collection', category:'Frame collection', page:10, image:'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1000&q=85', description:'Elegant finishes for a memory that belongs in your home.' },
    { id:'led', name:'LED frame collection', category:'Frame collection', page:12, image:'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1000&q=85', description:'A softly illuminated presentation.' },
    { id:'luxury', name:'Luxury personalised frame', category:'Frame collection', page:13, image:'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1000&q=85', description:'Personalised details and an elevated finish.' }
  ];
  const pageTitles = ['The collection cover','Welcome','Our philosophy','Why handcasting','Baby hand & feet','Baby keepsake','Family concept','Family collection','Parent hand casting','Ashirwad casting','Frame collection','Frame options','LED frames','Luxury frames','Personalisation','Home visit & delivery','Booking process','Thank you'];
  const safeRead = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
  let analytics = safeRead(STORAGE.analytics, { visits:0, pageViews:{}, enquiries:0, shares:0, lastVisit:null });
  analytics.visits += 1; analytics.lastVisit = new Date().toISOString(); save(STORAGE.analytics, analytics);
  let favourites = safeRead(STORAGE.favourites, []);
  let pageFlip;

  const waUrl = (message) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  const openWhatsApp = (message) => {
    analytics.enquiries += 1; save(STORAGE.analytics, analytics);
    window.open(waUrl(message), '_blank', 'noopener,noreferrer');
  };

  // Share the selected catalogue frame image and its enquiry text together.
  // On supported phones, the customer chooses WhatsApp from the native share sheet.
  async function enquireWithFrameImage(product, extraMessage = '') {
    const message = `Hello Creative Marathi Girl!\n\nI am interested in this frame: ${product.name}.\nCategory: ${product.category}.\n${extraMessage ? `${extraMessage}\n` : ''}Please share details, customisation options and booking availability.`;
    analytics.enquiries += 1;
    save(STORAGE.analytics, analytics);

    try {
      const response = await fetch(product.image, { mode: 'cors' });
      if (!response.ok) throw new Error(`Image request failed: ${response.status}`);
      const blob = await response.blob();
      const mimeType = blob.type || 'image/jpeg';
      const extension = mimeType.includes('png') ? 'png' : mimeType.includes('webp') ? 'webp' : 'jpg';
      const file = new File([blob], `${product.id}-frame.${extension}`, { type: mimeType });

      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], title: product.name, text: message });
        return;
      }

      // Fallback for browsers that cannot share files: download the image,
      // then open WhatsApp with the identifying message ready to send.
      const objectUrl = URL.createObjectURL(blob);
      const download = document.createElement('a');
      download.href = objectUrl;
      download.download = `${product.id}-frame.${extension}`;
      document.body.appendChild(download);
      download.click();
      download.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      window.open(waUrl(`${message}\nI have also downloaded the selected frame image.`), '_blank', 'noopener,noreferrer');
      alert('The selected frame image has been downloaded. Attach it in the WhatsApp chat before sending.');
    } catch (error) {
      if (error?.name === 'AbortError') return;
      console.warn('Could not share the frame image:', error);
      // If image sharing is blocked (for example by image-host CORS), still let
      // the customer contact the business and identify the selected frame.
      window.open(waUrl(`${message}\nSelected frame image: ${product.image}`), '_blank', 'noopener,noreferrer');
      alert('WhatsApp opened with the selected frame details. The image could not be attached automatically in this browser.');
    }
  }
  const currentPage = () => pageFlip ? pageFlip.getCurrentPageIndex() : 0;
  const recordPage = (index) => { analytics.pageViews[index] = (analytics.pageViews[index] || 0) + 1; save(STORAGE.analytics, analytics); };
  const showPanel = (id) => { $$('.tool-panel').forEach(p => { if (p.id !== id) p.hidden = true; }); const panel = document.getElementById(id); panel.hidden = !panel.hidden; };
  const closeLayer = (id) => { const el = document.getElementById(id); if (el) el.hidden = true; };
  const showLibraryError = () => bookElement.insertAdjacentHTML('beforebegin','<p class="flipbook-error">The 3D book engine could not load. Check your internet connection and refresh.</p>');

  function updateStatus(index = currentPage()) {
    const total = pageFlip ? pageFlip.getPageCount() : 18;
    $('#pageCurrent').textContent = String(index + 1).padStart(2, '0');
    $('#prevBtn').disabled = index <= 0; $('#nextBtn').disabled = index >= total - 1;
    const stage = $('.book-stage'); if (stage) stage.classList.toggle('is-book-open', index > 0 && index < total - 1);
    recordPage(index);
  }
  function goToPage(index) { if (pageFlip) { pageFlip.turnToPage(Math.max(0, Math.min(17, Number(index)))); closeLayer('thumbnailPanel'); closeLayer('favouritesPanel'); } }
  function productCard(product, withActions = true) {
    const fav = favourites.includes(product.id);
    return `<article class="product-result"><img src="${product.image}" alt="${product.name}" loading="lazy"><div class="product-result-copy"><small>${product.category}</small><strong>${product.name}</strong><p>${product.description}</p><div class="result-actions"><button type="button" data-goto="${product.page}">View page</button>${withActions ? `<button type="button" data-fav="${product.id}" aria-pressed="${fav}">${fav ? '♥ Saved' : '♡ Save'}</button><button type="button" data-enquire="${product.id}">Enquire</button>` : ''}</div></div></article>`;
  }
  function renderThumbnails() {
    $('#thumbnailList').innerHTML = pageTitles.map((title, i) => { const p=products.find(x=>x.page===i); const preview=p ? ` style=\"background-image:url('${p.image}')\"` : ''; return `<button class=\"thumbnail-item\" type=\"button\" data-goto=\"${i}\" aria-label=\"Go to page ${i+1}: ${title}\"><span class=\"thumbnail-preview\"${preview}></span><span class=\"thumbnail-number\">${String(i+1).padStart(2,'0')}</span><span>${title}</span></button>`; }).join('');
  }
  function renderFavourites() {
    $('#favouriteCount').textContent = favourites.length;
    const chosen = products.filter(p => favourites.includes(p.id));
    $('#favouritesList').innerHTML = chosen.length ? chosen.map(p => productCard(p)).join('') : '<p class="empty-state">Your saved frames will appear here. Tap ♡ Save on a product to keep it close.</p>';
  }
  function renderAnalytics() {
    const pages = Object.entries(analytics.pageViews || {}).sort((a,b) => b[1]-a[1]).slice(0,3);
    $('#analyticsContent').innerHTML = `<div class="metric"><strong>${analytics.visits}</strong><span>Visits on this device</span></div><div class="metric"><strong>${analytics.enquiries}</strong><span>WhatsApp enquiry clicks</span></div><div class="metric"><strong>${analytics.shares}</strong><span>Page shares</span></div><div class="metric"><strong>${Object.keys(analytics.pageViews||{}).length}</strong><span>Pages explored</span></div><div class="top-pages"><b>Most viewed pages</b>${pages.length ? pages.map(([i,n])=>`<p>${pageTitles[Number(i)] || 'Page'} <span>${n} views</span></p>`).join('') : '<p>No page activity yet.</p>'}</div>`;
  }
  function renderSearch(query) {
    const panel = $('#searchResults'); const q = query.trim().toLowerCase();
    if (!q) { panel.hidden = true; panel.innerHTML = ''; return; }
    const matches = products.filter(p => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q));
    panel.innerHTML = matches.length ? matches.map(p=>productCard(p)).join('') : '<p class="empty-state">No matching frames found. Try “baby”, “family” or “LED”.</p>';
    panel.hidden = false;
  }
  function openZoom(img) { $('#zoomImage').src = img.currentSrc || img.src; $('#zoomImage').alt = img.alt || 'Catalogue image'; $('#zoomCaption').textContent = img.alt || 'Creative Marathi Girl collection'; $('#imageModal').hidden = false; }
  function toggleFavourite(id) { favourites = favourites.includes(id) ? favourites.filter(x=>x!==id) : [...favourites,id]; save(STORAGE.favourites, favourites); renderFavourites(); renderSearch($('#productSearch').value); }

  function bindFeatures() {
    renderThumbnails(); renderFavourites();
    $('#productSearch').addEventListener('input', e => renderSearch(e.target.value));
    $('#clearSearch').addEventListener('click', () => { $('#productSearch').value=''; renderSearch(''); $('#productSearch').focus(); });
    $('#thumbnailsBtn').addEventListener('click', () => { renderThumbnails(); showPanel('thumbnailPanel'); });
    $('#favouritesBtn').addEventListener('click', () => { renderFavourites(); showPanel('favouritesPanel'); });
    $('#analyticsBtn').addEventListener('click', () => { renderAnalytics(); showPanel('analyticsPanel'); });
    $('#customiseBtn').addEventListener('click', () => { $('#customiseModal').hidden=false; });
    $('#shareBtn').addEventListener('click', async () => {
      const index = currentPage(); const url = new URL(location.href); url.searchParams.set('page', String(index+1));
      const shareData = { title:'Creative Marathi Girl Catalogue', text:`Explore ${pageTitles[index]} — Creative Marathi Girl`, url:url.href };
      try { if (navigator.share) await navigator.share(shareData); else { await navigator.clipboard.writeText(url.href); alert('Page link copied.'); } analytics.shares++; save(STORAGE.analytics, analytics); }
      catch (err) { if (err.name !== 'AbortError') { try { await navigator.clipboard.writeText(url.href); alert('Page link copied.'); analytics.shares++; save(STORAGE.analytics, analytics); } catch { prompt('Copy this page link:', url.href); } } }
    });
    $('#resetAnalytics').addEventListener('click', () => { if (confirm('Reset analytics stored on this device?')) { analytics={visits:1,pageViews:{},enquiries:0,shares:0,lastVisit:new Date().toISOString()}; save(STORAGE.analytics,analytics); renderAnalytics(); } });
    $('#customName').addEventListener('input', e => $('#previewName').textContent = e.target.value.trim() || "Baby's Name");
    $('#customDate').addEventListener('change', e => { const d=e.target.value; $('#previewDate').textContent=d ? new Date(`${d}T00:00:00`).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}) : 'Date of birth'; });
    $('#customFinish').addEventListener('change', e => $('#framePreview').dataset.finish=e.target.value);
    $('#customEnquiry').addEventListener('click', () => openWhatsApp(`Hello Creative Marathi Girl! I would like to enquire about a customised hand & feet casting frame. Name: ${$('#customName').value || 'Not added'}. Date of birth: ${$('#customDate').value || 'Not added'}. Preferred finish: ${$('#customFinish').selectedOptions[0].text}. Please share details.`));
    document.addEventListener('click', e => {
      const close = e.target.closest('[data-close]'); if (close) { closeLayer(close.dataset.close); return; }
      const goto = e.target.closest('[data-goto]'); if (goto) { goToPage(goto.dataset.goto); return; }
      const fav = e.target.closest('[data-fav]'); if (fav) { toggleFavourite(fav.dataset.fav); return; }
      const enquire = e.target.closest('[data-enquire]'); if (enquire) { const p=products.find(x=>x.id===enquire.dataset.enquire); if (p) enquireWithFrameImage(p); return; }
      const image = e.target.closest('#book .page img'); if (image) openZoom(image);
    });
    $$('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.hidden=true; }));
    document.addEventListener('keydown', e => { if (e.key==='Escape') { $$('.modal-backdrop').forEach(x=>x.hidden=true); $$('.tool-panel').forEach(x=>x.hidden=true); } });
    // Product-specific WhatsApp actions are also attached to the relevant catalogue pages.
    products.forEach(p => {
      const page = bookElement.querySelectorAll('.page')[p.page]; if (!page) return;
      page.dataset.productId = p.id;
      const actions = document.createElement('div'); actions.className='page-product-actions';
      const favourite = document.createElement('button'); favourite.type='button'; favourite.className='page-favourite'; favourite.textContent=favourites.includes(p.id) ? '♥ SAVED' : '♡ SAVE'; favourite.setAttribute('aria-pressed',String(favourites.includes(p.id)));
      favourite.addEventListener('click', e => { e.stopPropagation(); toggleFavourite(p.id); favourite.textContent=favourites.includes(p.id) ? '♥ SAVED' : '♡ SAVE'; favourite.setAttribute('aria-pressed',String(favourites.includes(p.id))); });
      const action = document.createElement('button'); action.type='button'; action.className='page-enquire'; action.textContent='ENQUIRE ABOUT THIS FRAME ↗';
      action.addEventListener('click', e => { e.stopPropagation(); enquireWithFrameImage(p); });
      actions.append(favourite,action); page.appendChild(actions);
    });
  }

  function start() {
    if (!window.St || !window.St.PageFlip) { showLibraryError(); return; }
    const pages = $$('.page', bookElement);
    pageFlip = new St.PageFlip(bookElement, { width:460,height:640,size:'stretch',minWidth:280,maxWidth:560,minHeight:390,maxHeight:780,drawShadow:true,flippingTime:1100,usePortrait:true,startPage:0,autoSize:true,maxShadowOpacity:.58,showCover:true,mobileScrollSupport:false,swipeDistance:24,clickEventForward:true,useMouseEvents:true,startZIndex:10,disableFlipByClick:false,showPageCorners:true });
    pageFlip.loadFromHTML(pages);
    pageFlip.on('flip', event => updateStatus(typeof event?.data==='number' ? event.data : currentPage()));
    pageFlip.on('init', () => updateStatus());
    pageFlip.on('changeOrientation', event => $('.book-stage')?.classList.toggle('is-portrait',event.data==='portrait'));
    $('#prevBtn').addEventListener('click', () => pageFlip.flipPrev('top'));
    $('#nextBtn').addEventListener('click', () => pageFlip.flipNext('top'));
    $('#fullscreenBtn').addEventListener('click', async () => { try { if (!document.fullscreenElement) await $('.reader').requestFullscreen(); else await document.exitFullscreen(); } catch (e) { console.warn('Fullscreen unavailable',e); } });
    document.addEventListener('keydown', e => { if (e.target.matches('input,select,textarea')) return; if (e.key==='ArrowRight') pageFlip.flipNext('top'); if (e.key==='ArrowLeft') pageFlip.flipPrev('top'); });
    const requestedPage = Number(new URLSearchParams(location.search).get('page'));
    if (Number.isInteger(requestedPage) && requestedPage>1 && requestedPage<=pages.length) pageFlip.turnToPage(requestedPage-1);
    updateStatus(); window.creativeMarathiFlipbook=pageFlip;
  }
  bindFeatures();
  if (window.St?.PageFlip) start(); else { let attempts=0; const wait=setInterval(()=>{ attempts++; if(window.St?.PageFlip){clearInterval(wait);start();} else if(attempts>=40){clearInterval(wait);showLibraryError();}},100); }
})();
