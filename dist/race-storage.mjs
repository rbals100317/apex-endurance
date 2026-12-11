import {normalizeCustom} from './custom-car.mjs';
import {vehicleSpecs} from './vehicle-types.mjs';
const preferenceKey='apex.preferences.v1',recordKey='apex.endurance.records.v1';
export const preferenceChoices=Object.freeze({car:Object.keys(vehicleSpecs),carSetup:['speed','downforce','balance'],steeringMode:['super','easy','direct'],brakingGuideMode:['road','hud','off'],aiCount:['3','6','9','11','19','29','39'],difficulty:['0.75','0.9','1'],laps:['1','3','5','10','20','30'],gridClass:['same','category','gt3','wec','mixed'],lighting:['golden','day','dusk','night'],weather:['clear','cloudy','rain','storm','dynamic'],compound:['soft','medium','hard','inter','wet'],wearRate:['1','3','5'],quality:['high','ultra','performance','cinema']});
function browserStorage(){try{return globalThis.localStorage;}catch{return null;}}
export function loadPreferences(storage=browserStorage()){try{const raw=JSON.parse(storage?.getItem(preferenceKey)||'{}'),out={};for(const [key,choices] of Object.entries(preferenceChoices))if(choices.includes(String(raw?.[key])))out[key]=String(raw[key]);return out;}catch{return {};}}
export function savePreferences(value,storage=browserStorage()){try{const out={};for(const [key,choices] of Object.entries(preferenceChoices))if(choices.includes(String(value[key])))out[key]=String(value[key]);storage?.setItem(preferenceKey,JSON.stringify(out));return !!storage;}catch{return false;}}
function fingerprint(value){let h=2166136261;for(const c of value){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
export function recordBucket(data,options){const geometry=JSON.stringify([data.circuitKey,data.scale,data.width,data.points]);return ['v26',fingerprint(geometry),options.car,options.setup||'balance',options.steering||'super',options.weather||'clear',options.lighting||'golden',Number(options.wearRate)||1,...(options.car==='custom_gt'?Object.values((({engine,aero,drive,gearbox,suspension,brakes,tyrePackage})=>({engine,aero,drive,gearbox,suspension,brakes,tyrePackage}))(normalizeCustom(options.custom))):[])].join(':');}
export class PersonalRecords{
 constructor(data,options,storage=browserStorage()){this.storage=storage;this.key=recordBucket(data,options);this.records={};this.available=!!storage;try{const raw=JSON.parse(storage?.getItem(recordKey)||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))for(const [key,v] of Object.entries(raw).slice(-200))if(Number.isFinite(v?.duration)&&v.duration>0&&v.duration<86400)this.records[key]={duration:v.duration,date:typeof v.date==='string'?v.date:'',sectors:Array.isArray(v.sectors)?v.sectors.slice(0,4).map(n=>Number.isFinite(n)?n:null):[],compound:typeof v.compound==='string'?v.compound:'medium'};}catch{this.available=false;}}
 get best(){return this.records[this.key]||null;}
 consider(lap){if(!lap.valid||!Number.isFinite(lap.duration)||lap.duration<=0||lap.duration>=86400||this.best&&lap.duration>=this.best.duration)return false;this.records[this.key]={duration:lap.duration,sectors:lap.sectors,compound:lap.compound,date:new Date().toISOString()};
  try{const entries=Object.entries(this.records).sort((a,b)=>(a[1].date||'').localeCompare(b[1].date||''));this.storage?.setItem(recordKey,JSON.stringify(Object.fromEntries(entries.slice(-200))));this.available=!!this.storage;}catch{this.available=false;}return true;
 }
}

