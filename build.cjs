const fs=require('node:fs');
const products=[
 ['carpinteria-en-aluminio','Carpintería en aluminio','alud.jpg','Líneas de aluminio a medida, con opciones de ruptura de puente térmico (RPT) y vidrios acordes a cada proyecto.',['Corredizas','Paños fijos','Aberturas proyectantes'],['alu1.jpg','alu2.jpg','alu3.jpg']],
 ['carpinteria-en-pvc','Carpintería en PVC','pvcd.jpg','Aberturas con perfiles de PVC que priorizan el aislamiento térmico y acústico. Trabajamos con Tecnoperfiles y distintas configuraciones de vidrio.',['Aislamiento térmico','Aislamiento acústico','Configuraciones a medida'],[]],
 ['pergolas-y-parasoles','Pérgolas y parasoles','portada2.jpg','Pérgolas de aluminio a medida y parasoles con lamas para regular la entrada de sol en espacios exteriores.',['Armado en seco','Sistemas manuales','Sistemas eléctricos'],[]],
 ['interiorismo','Interiorismo','interiorismod.jpg','Soluciones para integrar luz, privacidad y terminaciones en interiores. Diseñamos cortinas, mamparas, espejos y emparrillados a medida.',['Blackout y sunscreen','Paneles orientales','Mamparas y espejos'],['blackout.jpg','mampd.jpg','espd.jpg']],
 ['fachadas-y-barandas','Fachadas y barandas','fachadasd.jpg','Frentes vidriados y barandas para proyectos residenciales y arquitectónicos.',['Frentes vidriados','Barandas','Diseño a medida'],['barandas.jpeg']],
 ['cerramientos-plegables','Cerramientos plegables','plegablesd.jpg','Cerramientos que permiten abrir o integrar ambientes según cómo se use el espacio.',['Apertura plegable','Integración de ambientes','Fabricación a medida'],[]]
];
const wa='https://wa.me/5491127120030';
const message=wa+'?text=Hola%20Isaberturas%2C%20quisiera%20consultar%20por%20un%20proyecto.';
function layout(title, description, content, base=''){
 const link=(path)=>base+path+'/';
 return `<!doctype html>
<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ISAberturas</title><meta name="description" content="${description}">
<meta name="theme-color" content="#18201d"><link rel="icon" href="${base}assets/01-logo-final.png">
<link rel="stylesheet" href="${base}styles.css"></head><body>
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="mast"><div class="wrap mast-inner"><a class="brand" href="${base||'./'}"><img src="${base}assets/01-logo-final.png" alt="ISAberturas" width="166" height="49"></a>
<nav aria-label="Navegación principal"><a href="${link('carpinterias')}">Productos</a><a href="${link('quienes-somos')}">Nosotros</a><a class="outline" href="${link('contacto')}">Contacto <span aria-hidden="true">↗</span></a></nav></div></header>
<main id="contenido">${content}</main>
<footer><div class="wrap footer-grid"><div><p class="wordmark">ISAberturas</p><p>Diseño, fabricación e instalación a medida.</p></div><div><strong>El Talar, Tigre</strong><p>Juana de Arco 58<br>Provincia de Buenos Aires</p></div><div><strong>Contacto</strong><p><a href="tel:+5491127120030">+54 9 11 2712-0030</a><br><a href="mailto:isaberturasproyectos@gmail.com">isaberturasproyectos@gmail.com</a></p></div></div></footer>
</body></html>`;
}
function hero(title, intro, picture, base='', home=false){
 return `<section class="hero ${home?'home-hero':''}"><img class="hero-img" src="${base}assets/${picture}" alt="" fetchpriority="high"><div class="wrap hero-copy"><p class="eyebrow">ISAberturas · Tigre, Buenos Aires</p><h1>${title}</h1><p>${intro}</p><a class="button" href="${home?'carpinterias/':base+'contacto/'}">${home?'Explorar productos':'Consultar por un proyecto'} <span aria-hidden="true">↗</span></a></div></section>`;
}
const cards=(base='')=>`<div class="catalog">${products.map(([slug,title,pic,desc])=>`<a class="card" href="${base}${slug}/"><img src="${base}assets/${pic}" alt="" loading="lazy" width="720" height="500"><div><h3>${title}</h3><span aria-hidden="true">↗</span></div><p>${desc}</p></a>`).join('')}</div>`;
const cta=(base='')=>`<section class="contact-band"><div class="wrap"><div><p class="eyebrow">Consultas y presupuestos</p><h2>Contanos qué tenés en mente.</h2></div><a class="button" href="${base}contacto/">Hablemos <span aria-hidden="true">↗</span></a></div></section>`;
const intro=(label,title,body)=>`<div class="section-intro"><p class="eyebrow">${label}</p><h2>${title}</h2><p>${body}</p></div>`;
function put(dir,html){if(dir)fs.mkdirSync(dir,{recursive:true}); fs.writeFileSync(dir?dir+'/index.html':'index.html',html);}
put('',layout('Aberturas de aluminio y PVC a medida','Fabricación e instalación de aberturas en aluminio y PVC, pérgolas y cerramientos en Tigre, Buenos Aires.',
 hero('Aberturas que transforman tus espacios.','Diseñamos, fabricamos e instalamos soluciones en aluminio y PVC para proyectos a medida.','portada1.jpg','',true)
 +`<section class="wrap section">${intro('Productos','Una solución para cada espacio','Desde las aberturas de una vivienda hasta frentes vidriados, cerramientos y soluciones para el exterior.')}${cards()}</section>
 <section class="story"><img src="assets/alu2.jpg" alt="Carpintería de aluminio instalada en un proyecto de ISAberturas" loading="lazy"><div><p class="eyebrow">Quiénes somos</p><h2>Del diseño a la instalación.</h2><p>Trabajamos con perfilería y herrajes de primera línea. Elegimos cada sistema según las necesidades de aislamiento, durabilidad y uso de tu proyecto.</p><a class="text-link" href="quienes-somos/">Conocé ISAberturas ↗</a></div></section>`+cta()));
put('carpinterias',layout('Productos','Explorá las soluciones a medida de ISAberturas.',
 `<section class="wrap section page-start"><div class="section-intro"><p class="eyebrow">Productos</p><h1>Soluciones a medida</h1><p>Carpinterías, pérgolas, interiorismo y cerramientos para proyectos residenciales y arquitectónicos.</p></div>${cards('../')}</section>`+cta('../'),'../'));
for(const [slug,title,pic,desc,features,photos] of products){
 const gallery=photos.length?`<div class="gallery">${photos.map(photo=>`<img src="../assets/${photo}" alt="${title} · proyecto ISAberturas" loading="lazy">`).join('')}</div>`:'';
 put(slug,layout(title,desc,hero(title,desc,pic,'../')+`<section class="wrap section">${intro('Soluciones a medida','Opciones para tu proyecto',desc)}<ul class="features">${features.map(feature=>`<li>${feature}</li>`).join('')}</ul>${gallery}</section>`+cta('../'),'../'));
}
put('quienes-somos',layout('Quiénes somos','ISAberturas fabrica e instala carpinterías de aluminio y PVC en Tigre.',
 hero('Sobre ISAberturas','Somos un equipo dedicado al diseño, la fabricación y la instalación de aberturas a medida.','alud.jpg','../')
 +`<section class="wrap section">${intro('Nuestro trabajo','Cada proyecto pide una solución distinta','Acompañamos la elección de perfiles, herrajes y vidrios para lograr el aislamiento, la eficiencia energética y la durabilidad que necesita cada espacio.')}<ul class="features"><li>Asesoramiento</li><li>Fabricación a medida</li><li>Instalación en obra</li></ul></section>`+cta('../'),'../'));
put('contacto',layout('Contacto y presupuestos','Contactá a ISAberturas en El Talar, Tigre, para solicitar un presupuesto.',
 `<section class="wrap section page-start contact-page"><div><p class="eyebrow">Contacto</p><h1>Hablemos de tu proyecto.</h1><p>Contanos qué estás buscando y, si ya las tenés, compartinos las medidas aproximadas y la ubicación de la obra.</p><a class="button" href="${message}">Escribir por WhatsApp ↗</a></div><div class="details"><h2>ISAberturas</h2><dl><dt>Teléfonos</dt><dd><a href="tel:+5491127120030">+54 9 11 2712-0030</a><br><a href="tel:+5491127539745">+54 9 11 2753-9745</a></dd><dt>Correo electrónico</dt><dd><a href="mailto:isaberturasproyectos@gmail.com">isaberturasproyectos@gmail.com</a></dd><dt>Dirección</dt><dd><a href="https://www.google.com/maps/search/?api=1&amp;query=Juana+de+Arco+58+El+Talar+Tigre">Juana de Arco 58, El Talar, Tigre ↗</a></dd></dl></div></section>`,'../'));
