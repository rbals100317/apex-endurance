import {vehicleCategories,categoryFor,vehicleSpecs} from './vehicle-types.mjs';
export function initGarageCategories(initial,onCategory){
 const tabs=[...document.querySelectorAll('[data-car-category]')],cards=[...document.querySelectorAll('[data-car]')];
 function show(key){const cat=vehicleCategories.find(c=>c.key===key)||vehicleCategories[0];for(const tab of tabs){const active=tab.dataset.carCategory===cat.key;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;}
  for(const card of cards)card.hidden=categoryFor(card.dataset.car)!==cat.key;
  document.getElementById('garageCategoryLabel').textContent=cat.label+' / '+cat.types.length+' CARS';
  const custom=document.getElementById('customControls');if(custom)custom.hidden=cat.key!=='custom';const specs=document.getElementById('aetherSpecs');if(specs)specs.hidden=cat.key!=='ultimate';onCategory?.(cat.types);return cat;
 }
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>{const cat=show(tab.dataset.carCategory),selected=cards.find(c=>c.classList.contains('active'));if(!selected||categoryFor(selected.dataset.car)!==cat.key)cards.find(c=>c.dataset.car===cat.types[0])?.click();});tab.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[j].focus();tabs[j].click();});});
 return {show,type(type){show(categoryFor(type));document.getElementById('garageSelectedName').textContent=vehicleSpecs[type].name;}};
}

