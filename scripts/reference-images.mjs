// Reference inspection only; no third-party images are shipped with the game.
const refs = {"Mazda787B":"https://www.mazda.com/content/mazda/corporate/mazda-com/en/experience/mspr/motorsports/lemans/mazda787b/_jcr_content/root/container/container_541810326/teaser_1647833824/pcVideo.coreimg.jpeg/1770270197886/img01-ts-2103300411240000.jpeg","Porsche919Evo":"https://newsroom.porsche.com/.imaging/mte/porsche-templating-theme/teaser_720x406x2/dam/pnr/porsche_newsroom/Motorsport/Technikcheck--919-Hybrid-Evo/Archiv/QR8A0079.JPG/jcr%3Acontent/QR8A0079.JPG"};
for (const [name,url] of Object.entries(refs)) {
 try {const r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(r.status);console.log('REFERENCE_IMAGE '+name+' '+Buffer.from(await r.arrayBuffer()).toString('base64'));}
 catch(e){console.log('REFERENCE_UNAVAILABLE '+name+' '+e.message);}
}
