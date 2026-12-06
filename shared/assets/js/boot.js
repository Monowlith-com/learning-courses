"use strict";
/* Central offline entry: loads only the selected course. Classic scripts work on file://. */
(function(){
const root=document.getElementById('lc-root');
const catalog=window.LC_CATALOG||[];
const params=new URLSearchParams(location.search);
const site=window.LC_SITE_CONFIG||{};
const tr=(key,args)=>window.LC_I18N.t(key,args);
function langInit(){window.LC_I18N.install(root);}
// Use only an original, bundled local brand file. Never generate a substitute owl.
function installBrandImage(scope){
 const file=site.brand_logo;
 if(!file)return;
 for(const host of scope.querySelectorAll('[data-lc-brand-icon]')){
  const image=document.createElement('img');image.src=file;image.alt='';image.className='lc-brand-image';
  image.decoding='async';host.replaceChildren(image);
 }
}
function installOverviewTheme(scope){
 const button=scope.querySelector('#theme');if(!button)return;
 const reflect=()=>{const light=window.LernkursTheme.current!=='dark';
  button.textContent=light?'☾':'☀';button.title=tr(light?'header.theme_dark':'header.theme_light');
  button.setAttribute('aria-label',button.title);
 };
 button.addEventListener('click',()=>{window.LernkursTheme.set(window.LernkursTheme.current==='dark'?'light':'dark');reflect()});
 reflect();
}
function projectFooter(target){
 const markup=window.LC_GLOBAL_FOOTER_HTML?.[window.LC_I18N.locale];
 if(!markup)return;
 const holder=document.createElement('div');holder.innerHTML=markup;
 const footer=holder.firstElementChild;if(footer){
  target.replaceChildren(footer);
  footer.querySelectorAll('nav a[href]').forEach(a=>a.addEventListener('click',()=>{
   // Only same-site info links; the navigation context remains in the URL.
   const u=new URL(a.href,location.href);
   u.searchParams.set('back',location.search+location.hash);
   u.searchParams.set('y',String(Math.max(0,Math.round(window.scrollY))));
   u.searchParams.set('syslang',window.LC_I18N.locale);u.searchParams.set('doclang',preferences.doclang);u.searchParams.set('theme',window.LernkursTheme.current);
   a.href=u.href;
  }));
 }
}
const requestedCourse=params.get('course');
const preferences=window.LC_URL.preferences(params);
const courseId=window.LC_URL.internalCourse(requestedCourse,preferences.doclang);
function status(message){root.innerHTML='';const main=document.createElement('main');main.className='lc-status';main.textContent=message;root.append(main)}
// Missing translation: keep the requested location in the available German dataset.
function fallbackRoute(){
 const germanId=window.LC_URL.internalCourse(requestedCourse,'de');
 const available=catalog.some(c=>c.id===germanId&&c.language==='de');
 const lang=window.LC_I18N.locale, theme=window.LernkursTheme.current;
 if(!available)return window.LC_URL.toURL('',null,theme,lang,'de');
 const mod=params.get('module'),lesson=params.get('lesson'),page=params.get('page');
 let target=germanId;
 if(/^M[1-9]\d*$/.test(mod||'')&&/^L[1-9]\d*$/.test(lesson||'')&&!page)target+=':'+mod+'-'+lesson;
 else if(page&&/^[a-z0-9][a-z0-9-]*$/.test(page)&&!mod&&!lesson)target+=':'+({glossary:'glossar',path:'pfad','study-path':'studienweg',sources:'quellenverzeichnis'}[page]||page);
 const section=target!==germanId&&/^S[1-9]\d*$/.test(params.get('section')||'')?params.get('section'):null;
 return window.LC_URL.toURL(target,section,theme,lang,'de');
}
function returnLink(href){const a=document.createElement('a');a.href='index.html'+href;a.textContent=tr('status.return');root.firstChild.append(a);}

function load(path){return new Promise((resolve,reject)=>{
 const script=document.createElement('script');script.src=path;script.onload=resolve;
 script.onerror=()=>reject(new Error('Datei konnte nicht geladen werden: '+path));
 document.head.append(script);
})}
async function home(){
 root.replaceChildren();const locale=window.LC_I18N.locale, de=locale==='de';
 const t=(a,b)=>de?a:b, local=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname);
 const subjectMap={"school_computer_science":"school","school_mathematics":"school","school_physics":"school","university_aerospace_engineering":"engineering","university_architecture_and_building_information_modeling":"engineering","university_biology":"science","university_business_information_systems":"business","university_business_administration":"business","university_chemistry":"science","university_civil_engineering":"engineering","university_computer_science":"computing","university_data_science_and_artificial_intelligence":"computing","university_electrical_engineering_core":"engineering","university_electrical_engineering":"engineering","university_embedded_systems":"engineering","university_energy_systems_and_grid_engineering":"engineering","university_general_engineering":"engineering","university_mathematics":"science","university_mechanical_engineering":"engineering","university_physics":"science","university_robotics_and_autonomous_systems":"engineering","university_satellite_technology_and_space_systems_engineering":"engineering","school_chemistry":"school","school_geography":"school","school_history":"school","university_astronomy":"science","university_mechatronics":"engineering","university_industrial_engineering":"engineering","school_biology":"school","university_artificial_intelligence":"computing","university_library_and_information_science":"humanities","university_linguistics":"humanities","university_archaeology":"humanities","university_art_history":"humanities","university_microsystems_technology":"engineering","university_astrophysics":"science","university_ethnology":"humanities","university_communication_and_media_studies":"humanities","university_control_and_automation_engineering":"engineering","university_economics":"business","university_geology":"science","university_scientific_computing":"computing","university_materials_science":"engineering","university_geography":"science","university_geophysics":"science","university_history":"humanities","university_theoretical_computer_science":"computing","university_computational_linguistics":"computing","university_computer_graphics":"computing","university_cultural_studies":"humanities","university_education_and_educational_science":"humanities","university_german_studies":"humanities","university_musicology":"humanities","university_operations_research":"science","university_optics_and_photonics":"science","university_paleontology":"science","university_philosophy":"humanities","university_political_science":"humanities","university_production_engineering":"engineering","university_sociology":"humanities","university_geodesy":"science","university_meteorology":"science","university_oceanography":"science","university_statistics":"science","university_biochemistry":"science","university_biotechnology":"science","university_marine_biology":"science","university_microbiology":"science","university_ecology_and_conservation":"science","university_bioinformatics":"computing","university_audio_engineering_and_production":"engineering","university_cinematography":"humanities","university_environmental_science":"science","university_film_directing":"humanities","university_genetics_and_molecular_biology":"science","university_landscape_architecture":"engineering"};
 const subjectGroup=c=>c.id.startsWith("school_")?"school":subjectMap[c.id.replace(/_(de|en)$/," ").trim().replace(/-/g,"_")]||"other";
 const groups=[["science", "Naturwissenschaften & Mathematik", "Natural sciences & mathematics"], ["computing", "Informatik & KI", "Computer science & AI"], ["engineering", "Ingenieurwissenschaften & Architektur", "Engineering & architecture"], ["business", "Wirtschaft", "Business & economics"], ["humanities", "Geistes-, Kultur- & Sozialwissenschaften", "Humanities, arts & social sciences"], ["other", "Weitere Fachbereiche", "Other subject areas"], ["school", "Schule", "School"]];const available=new Map();
 const headerMount=document.createElement('div');headerMount.className='lc-home-header';headerMount.innerHTML=window.LC_HEADER({mode:'overview',locale});const header=headerMount.firstElementChild;root.append(header);langInit();installBrandImage(header);installOverviewTheme(header);const switcher=header.querySelector('#lc-language-switch');if(switcher){const nav=document.createElement('nav');nav.className='overview-lang-switch';nav.setAttribute('aria-label',t('Sprache','Language'));for(const lang of ['en','de']){const a=document.createElement('a');a.textContent=lang.toUpperCase();a.dataset.lcLanguageTarget=lang;a.title=t(lang==='en'?'Englische Sprachversion':'Deutsche Sprachversion',lang==='en'?'English version':'German version');a.href='index.html'+window.LC_URL.toURL('',null,window.LernkursTheme.current,lang,lang);if(locale===lang)a.setAttribute('aria-current','page');nav.append(a);}switcher.replaceWith(nav);}
 const main=document.createElement('main');main.className='lc-home overview-home';root.append(main);
 main.innerHTML=`<p class="overview-kicker">LEARNING COURSES</p><h1>${t('Kursübersicht','Course overview')}</h1><p>${t('Lernkurse für Universität und Schule, nach Fachbereichen geordnet.','Courses for university and school, grouped by subject.')}</p><div class="overview-state"><p class="overview-notice" id="availability" role="status">${t('Lokale Kursdateien werden geprüft …','Checking local course files …')}</p><div id="counts" aria-live="polite"></div></div><div class="overview-tools"><label class="overview-search"><input id="course-search" type="search" aria-label="${t('Kurse suchen','Search courses')}" placeholder="${t('Kurse suchen …','Search courses …')}"></label><label id="local-filter"><input id="only-local" type="checkbox"> ${t('Nur lokal verfügbare','Locally available only')}</label></div><nav class="overview-jump" aria-label="${t('Fachbereiche','Subject areas')}">${groups.filter(([key])=>catalog.some(c=>subjectGroup(c)===key)).map(([key,gde,gen])=>`<a href="#subject-${key}">${t(gde,gen)}</a>`).join('')}</nav><div id="group-list"></div><p class="overview-note"><a href="shared/pages/${locale}/anleitung.html">${t('Offline-Anleitung','Offline guide')}</a> · <a href="https://monowlith-com.github.io/">${t('Monowlith – Startseite','Monowlith – Home')}</a></p>`;
 const list=main.querySelector('#group-list'), search=main.querySelector('#course-search'), filter=main.querySelector('#only-local');
 const footer=document.createElement('footer');footer.className='site-footer';footer.id='lc-project-footer';footer.setAttribute('role','contentinfo');projectFooter(footer);root.append(footer);window.LernkursTheme?.updateLinks();
 const byCourse=new Map();for(const c of catalog){const key=window.LC_URL.publicCourse(c.id);if(!byCourse.has(key))byCourse.set(key,[]);byCourse.get(key).push(c)}
 function link(c){const q=window.LC_URL.toURL(c.id,null,window.LernkursTheme.current,locale,c.language);return local&&available.get(c.id)===false?'https://monowlith-com.github.io/learning-courses/index.html'+q:'index.html'+q;}
 function render(){
  const openGroups=new Map([...list.querySelectorAll('details')].map(d=>[d.id,d.open]));const query=search.value.trim().toLocaleLowerCase(locale);list.replaceChildren();let visible=0, universityHeading=false;
  for(const [key,gde,gen] of groups){const items=[...byCourse.values()].filter(v=>subjectGroup(v[0])===key).filter(v=>!query||v.some(c=>c.title.toLocaleLowerCase(locale).includes(query))).filter(v=>!filter.checked||v.some(c=>available.get(c.id)===true)).sort((a,b)=>(a.find(c=>c.language===locale)||a[0]).title.localeCompare((b.find(c=>c.language===locale)||b[0]).title,locale));if(!items.length)continue;
   if(key!=='school'&&!universityHeading){const h=document.createElement('h2');h.className='overview-level';h.textContent=t('Universität','University');list.append(h);universityHeading=true;}
   const section=document.createElement('details');section.id='subject-'+key;section.open=openGroups.get(section.id)??true;section.className='overview-group';const summary=document.createElement('summary');const heading=document.createElement('span');heading.textContent=t(gde,gen);const count=document.createElement('span');count.className='overview-group-count';count.textContent=items.length+' '+t('Kurse','courses');summary.append(heading,count);section.append(summary);const grid=document.createElement('div');grid.className='lc-cards';section.append(grid);
   for(const variants of items){visible++;const preferred=variants.find(c=>c.language===locale)||variants[0];const localVariants=variants.filter(c=>available.get(c.id)===true);const checking=local&&variants.some(c=>!available.has(c.id));const selected=localVariants.find(c=>c.language===locale)||localVariants[0]||preferred;const card=document.createElement('article');card.className='lc-course-card overview-card'+(local&&!checking&&!localVariants.length?' overview-remote':'');
    const imageLink=document.createElement('a');imageLink.href=link(selected);imageLink.className='lc-card-image-link overview-cover';imageLink.setAttribute('aria-label',selected.title);if(imageLink.href.startsWith('https://monowlith-com.github.io/'))imageLink.dataset.onlineCheck='https://monowlith-com.github.io/'+selected.metadata.slice(3);const img=document.createElement('img');img.className='lc-card-image';img.src=preferred.image;img.alt='';imageLink.append(img);if(local&&!checking&&!localVariants.length){const overlay=document.createElement('span');overlay.className='overview-overlay';overlay.textContent=t('Lokal nicht verfügbar · Online öffnen','Not local · Open online');imageLink.append(overlay)}card.append(imageLink);
    const body=document.createElement('div');body.className='lc-card-body';const h=document.createElement('h3'), title=document.createElement('a');title.href=link(selected);if(title.href.startsWith('https://monowlith-com.github.io/'))title.dataset.onlineCheck='https://monowlith-com.github.io/'+selected.metadata.slice(3);title.textContent=preferred.title.replace(/^(Universität|University|Schule|School)\s*[·–-]\s*/,'');h.append(title);body.append(h);
    const p=document.createElement('p');p.className='overview-meta';p.textContent=`${preferred.modules} ${t('Module','modules')} · ${preferred.lessons} ${t('Lektionen','lessons')} · ${preferred.documents} ${t('Dokumente','documents')}`;body.append(p);
    const status=document.createElement('p');status.className='overview-status';status.textContent=!local?t('Online-Katalog','Online catalogue'):checking?t('Wird geprüft …','Checking …'):localVariants.length===variants.length?t('Lokal verfügbar','Available locally'):localVariants.length?t('Lokal verfügbar','Available locally')+' ('+localVariants.map(c=>c.language.toUpperCase()).join(' / ')+')':t('Nicht lokal vorhanden · Online-Link benötigt Internet','Not local · Online link needs internet');if(localVariants.length)status.classList.add('overview-status-local');body.append(status);card.append(body);grid.append(card);
   }list.append(section);
  }if(!visible){const p=document.createElement('p');p.textContent=t('Keine passenden Kurse.','No matching courses.');list.append(p)}
  const ready=[...byCourse.values()].filter(v=>v.some(c=>available.get(c.id)===true)).length;main.querySelector('#counts').textContent=local?`${byCourse.size} ${t('Kurse','courses')} · ${available.size<catalog.length?t('Verfügbarkeit wird geprüft','Checking availability'):ready+' '+t('lokal','local')+' · '+(byCourse.size-ready)+' '+t('nicht lokal','not local')}`:`${byCourse.size} ${t('Kurse','courses')}`;
 }
 main.addEventListener('click',async function(event){
  const a=event.target.closest('a[data-online-check]');if(!a)return;
  event.preventDefault();
  const remote=a.dataset.onlineCheck, destination=a.href;
  if(navigator.onLine===false){window.alert(t('Keine Internetverbindung erkannt. Dieser Kurs ist lokal nicht installiert.','No internet connection detected. This course is not installed locally.'));return;}
  a.setAttribute('aria-busy','true');
  try{
   const response=await fetch(remote,{method:'GET',mode:'cors',cache:'no-store'});
   if(!response.ok)throw Error('HTTP '+response.status);
   window.location.href=destination;
  }catch(error){
   // CORS can block a legitimate server. Do not equate that browser restriction with an offline repository.
   const message=t('Online-Verfügbarkeit konnte nicht bestätigt werden. Trotzdem online öffnen?','Online availability could not be verified. Open the online version anyway?');
   if(window.confirm(message))window.location.href=destination;
  }finally{a.removeAttribute('aria-busy');}
 });
 main.querySelector('.overview-jump').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;let target=list.querySelector(a.getAttribute('href'));if(!target){search.value='';filter.checked=false;render();target=list.querySelector(a.getAttribute('href'));}if(target)target.open=true;});search.addEventListener('input',render);filter.addEventListener('change',render);filter.disabled=true;main.querySelector('#local-filter').hidden=!local;render();
 if(local){for(let i=0;i<catalog.length;i+=8){await Promise.all(catalog.slice(i,i+8).map(async c=>{try{await load(c.metadata);const m=window.LC_META?.[c.id];available.set(c.id,!!m&&m.schema===1&&Array.isArray(m.chunks)&&Array.isArray(m.documents))}catch(e){available.set(c.id,false)}}))}filter.disabled=false;main.querySelector('#availability').textContent=t('Lokale Ansicht: Vorhandene Kurse öffnen offline. Für nicht installierte Kurse wird der Online-Link angeboten; ob der Server erreichbar ist, wird beim Öffnen geprüft.','Local view: Installed courses open offline. Missing courses link to the online version; server availability is checked when opening.');}
 else main.querySelector('#availability').textContent=t('Online-Katalog · Kurse nach Fachbereichen','Online catalogue · courses by subject');render();
}

async function start(c){
 root.innerHTML=window.LC_READER_SHELL;langInit();installBrandImage(root);
 const reader=document.getElementById('reader');reader.textContent=tr('status.loading');
 const progress=document.getElementById('progress-feedback');
 try{
  await load(c.metadata);
  const info=window.LC_META&&window.LC_META[c.id];
  if(!info||info.schema!==1||!Array.isArray(info.documents)||!Array.isArray(info.chunks))throw Error(tr('status.metadata'));
  progress.textContent=tr('status.documents',{count:info.documents.length});
  // Classical script tags are independent of CORS/file:// fetch restrictions.
  const dataBase=c.metadata.slice(0,c.metadata.lastIndexOf('/')+1);
  await Promise.all(info.chunks.map(chunk=>load(dataBase+chunk)));
  const chunks=window.LC_CHUNKS&&window.LC_CHUNKS[c.id]||{};
  const docs=info.documents.map((m)=>{
   const content=chunks[m.chunk]&&chunks[m.chunk][m.id];
   if(typeof content!=='string')throw Error(tr('status.missing',{id:m.id}));
   return {id:m.id,legacy_id:m.legacy_id||m.id,title:m.title,group:m.group,lesson:m.lesson,section_aliases:info.section_aliases?.[m.id]||{},html:content};
  });
  window.LC_LEGACY_COURSE_ID=info.legacy_course_id;
  window.LC_LEGACY_DOCUMENT_MAP=info.legacy_ids||{};
  window.LERNKURS_KONFIGURATION={schema:1,sprache:info.language,kurskennung:info.course_id,titel:info.title,anzeigetitel:info.title,herausgeber:site.brand||'Monowlith'};
  window.LERNKURS_DATEN={schema:1,courses:[{slug:info.course_id,title:info.title,docs:docs,navigation_order:info.navigation_order||'legacy'}]};
  for(const link of document.querySelectorAll('.footer-links a[href^="docs/"]')){
   if(/docs\/(vorwort|datenschutz)\.html$/.test(link.getAttribute('href'))){link.remove();continue;}
   const legacy=info.course_id.includes('_mathematics_')?'courses/de/mathematics':info.course_id.includes('_computer_science_')?'courses/de/computer_science':info.course_id;
   link.setAttribute('href',legacy+'/'+link.getAttribute('href'));
  }
  projectFooter(document.getElementById('lc-project-footer'));
  window.LernkursTheme?.updateLinks();
  progress.textContent='';reader.textContent='';
  window.dispatchEvent(new Event('lernkurs-daten-bereit'));
 }catch(error){
  status(tr('status.error',{message:error&&error.message||String(error)}));
  returnLink(window.LC_URL.toURL('',null,window.LernkursTheme.current,window.LC_I18N.locale,preferences.doclang));
 }
}
const selected=catalog.find(c=>c.id===courseId);
if(!requestedCourse)home();else if(!selected){
 status(preferences.doclang==='en'?(window.LC_I18N.locale==='en'?'English course documents are not available yet.':'Englische Kursdokumente sind noch nicht verfügbar.'):tr('status.unknown',{id:requestedCourse}));returnLink(fallbackRoute());
}else start(selected);
})();
