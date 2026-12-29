const $=id=>document.getElementById(id);
const sections=[...document.querySelectorAll('main section')];
const song=$('song');
const music=$('music');
const mediaStatus=$('media-status');

if(location.protocol==='file:'){
  song.src='https://raw.githubusercontent.com/Jca-080896/invitacion-xv-sofia/main/assets/cancion.mp3';
}

$('open').addEventListener('click',()=>{
  $('cover').classList.add('opening');
  music.hidden=false;
  updateMusicButton();
  playMusic();
  setTimeout(()=>sections[0].classList.add('on'),500);
  setTimeout(()=>{$('cover').remove();watchSections()},1900);
});

function playMusic(){
  if(!song.canPlayType('audio/mpeg')){
    mediaStatus.textContent='Este navegador no admite la reproducción de audio MP3.';
    return;
  }
  song.play().then(()=>{
    if(song.networkState===3||song.error){
      song.pause();
      mediaStatus.textContent='No se pudo cargar assets/cancion.mp3. Verifica el archivo e inténtalo de nuevo.';
      updateMusicButton();
      return;
    }
    mediaStatus.textContent='';
  }).catch(()=>{
    mediaStatus.textContent='No se pudo reproducir assets/cancion.mp3. Verifica que el archivo exista y vuelve a tocar el botón de música.';
  });
}

function updateMusicButton(){
  const playing=!song.paused&&song.readyState>=2;
  music.textContent=playing?'Ⅱ':'♫';
  music.setAttribute('aria-label',playing?'Pausar música':'Reproducir música');
}

music.addEventListener('click',()=>{
  if(song.paused)playMusic();
  else song.pause();
});
song.addEventListener('play',updateMusicButton);
song.addEventListener('playing',updateMusicButton);
song.addEventListener('loadeddata',updateMusicButton);
song.addEventListener('pause',updateMusicButton);
song.addEventListener('error',()=>{
  mediaStatus.textContent='No se encontró assets/cancion.mp3. Agrega el archivo para escuchar la música.';
});

function watchSections(){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.intersectionRatio>.55)entry.target.classList.add('on');
    else if(entry.intersectionRatio<.05)entry.target.classList.remove('on');
  }),{root:$('scroll'),threshold:[0,.05,.55,.8]});
  sections.forEach(section=>observer.observe(section));
}

for(let i=0;i<14;i++){
  const petal=document.createElement('i');
  petal.style.cssText=`left:${Math.random()*100}%;animation-duration:${8+Math.random()*9}s;animation-delay:${-Math.random()*15}s;scale:${.6+Math.random()*.7}`;
  $('petals').append(petal);
}

const eventDate=new Date('2027-04-10T14:30:00-06:00');
function updateCountdown(){
  const totalSeconds=Math.max(0,Math.floor((eventDate-Date.now())/1000));
  $('d').textContent=Math.floor(totalSeconds/86400);
  $('h').textContent=String(Math.floor(totalSeconds/3600)%24).padStart(2,'0');
  $('mi').textContent=String(Math.floor(totalSeconds/60)%60).padStart(2,'0');
  $('s').textContent=String(totalSeconds%60).padStart(2,'0');
}
updateCountdown();
setInterval(updateCountdown,1000);

async function loadGallery(){
  const slides=$('gallery-slides');
  const empty=$('gallery-empty');
  const status=$('gallery-status');
  const previous=$('gallery-prev');
  const next=$('gallery-next');
  const dots=$('gallery-dots');
  const viewport=$('gallery-viewport');
  const lightbox=$('gallery-lightbox');
  const enlargedPhoto=$('gallery-lightbox-image');
  const closeLightbox=$('gallery-lightbox-close');
  let images=[];
  let current=0;
  let autoplay;
  let startX=null;
  let focusAfterLightbox=null;

  try{
    const response=await fetch('assets/galeria/lista.json');
    if(!response.ok)throw new Error(`HTTP ${response.status}`);
    const filenames=await response.json();
    if(!Array.isArray(filenames)||filenames.some(name=>typeof name!=='string'||!name.trim()||name.includes('..')||name.includes('/')||name.includes('\\'))){
      throw new Error('El manifiesto debe contener una lista de nombres de archivo.');
    }
    images=filenames;
  }catch(error){
    empty.textContent='No se pudo cargar assets/galeria/lista.json. Abre la invitación desde un servidor web local.';
    status.textContent=error.message;
    return;
  }

  if(images.length===0){
    empty.textContent='Agrega fotos a assets/galeria y anota sus nombres en lista.json.';
    return;
  }

  empty.hidden=true;

  function stopAutoplay(){
    window.clearInterval(autoplay);
    autoplay=undefined;
  }

  function showImage(index){
    current=(index+images.length)%images.length;
    [...slides.children].forEach((slide,i)=>{
      slide.hidden=i!==current;
      slide.classList.remove('is-active');
    });
    [...dots.children].forEach((dot,i)=>dot.setAttribute('aria-current',String(i===current)));
    window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>slides.children[current].classList.add('is-active')));
  }

  function moveImage(direction){
    stopAutoplay();
    showImage(current+direction);
  }

  function openLightbox(image,button){
    stopAutoplay();
    enlargedPhoto.src=image.currentSrc||image.src;
    enlargedPhoto.alt=image.alt;
    focusAfterLightbox=button;
    lightbox.showModal();
    closeLightbox.focus();
  }

  images.forEach((filename,index)=>{
    const slide=document.createElement('button');
    slide.className='gallery-photo-button';
    slide.type='button';
    slide.setAttribute('aria-label',`Ampliar foto ${index+1}`);
    slide.hidden=true;

    const image=document.createElement('img');
    image.className='gallery-slide';
    image.src=`assets/galeria/${encodeURIComponent(filename)}`;
    image.alt=`Foto ${index+1} de Sofía`;
    image.addEventListener('error',()=>{
      status.textContent=`No se pudo cargar assets/galeria/${filename}.`;
    });
    slide.append(image);
    slide.addEventListener('click',()=>openLightbox(image,slide));
    slides.append(slide);

    const dot=document.createElement('button');
    dot.className='gallery-dot';
    dot.type='button';
    dot.setAttribute('aria-label',`Mostrar foto ${index+1}`);
    dot.setAttribute('aria-current','false');
    dot.addEventListener('click',()=>moveToImage(index));
    dots.append(dot);
  });

  function moveToImage(index){
    stopAutoplay();
    showImage(index);
  }

  showImage(0);
  previous.hidden=images.length<2;
  next.hidden=images.length<2;
  previous.addEventListener('click',()=>moveImage(-1));
  next.addEventListener('click',()=>moveImage(1));
  closeLightbox.addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('close',()=>{
    if(focusAfterLightbox)focusAfterLightbox.focus();
    focusAfterLightbox=null;
  });
  lightbox.addEventListener('click',event=>{
    if(event.target===lightbox)lightbox.close();
  });

  if(images.length>1){
    autoplay=window.setInterval(()=>showImage(current+1),5000);
    viewport.addEventListener('pointerdown',event=>{
      stopAutoplay();
      startX=event.clientX;
    });
    viewport.addEventListener('pointerup',event=>{
      if(startX===null)return;
      const distance=event.clientX-startX;
      startX=null;
      if(Math.abs(distance)>45)showImage(current+(distance<0?1:-1));
    });
    viewport.addEventListener('pointercancel',()=>{startX=null});
  }
}

loadGallery();
