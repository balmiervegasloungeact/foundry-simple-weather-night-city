// Night City Weather DLC tables: independent d6 rolls for temperature and conditions.
const ID='simple-weather-night-city';
const TABLES={
 winter:{temps:[['Cold',35,2],['Cold',40,4],['Cold',40,4],['Cool',50,10],['Cool',50,10],['Cool',60,15]],conditions:['Clear','Light Rain/Sleet','Overcast','Overcast','Heavy Rain/Sleet','Strange']},
 spring:{temps:[['Cold',40,4],['Cool',50,10],['Cool',50,10],['Cool',50,10],['Warm',60,15],['Warm',70,21]],conditions:['Clear','Light Rain','Overcast','Light Rain','Heavy Rain','Strange']},
 summer:{temps:[['Warm',60,15],['Warm',70,21],['Warm',70,21],['Hot',80,27],['Hot',80,27],['Hot',90,32]],conditions:['Light Rain','Clear','Overcast','Overcast','Clear','Strange']},
 autumn:{temps:[['Cool',40,4],['Warm',60,15],['Warm',60,15],['Warm',60,15],['Warm',70,21],['Hot',80,27]],conditions:['Light Rain/Sleet','Clear','Overcast','Overcast','Clear','Strange']}
};
const STRANGE=['Radioactive Windstorm','Ash Storm','Flooding','Blood Rain','Acid Rain','Deadly Thunderstorm','Inversion Smog','Temperature Extreme','Dust Storm','Blackout'];
const DURATIONS=['minutes','minutes','days','hours','hours','minutes','days','days','minutes','days'];
const roll=n=>Math.floor(Math.random()*n)+1;
const get=key=>game.settings.get(ID,key);
const set=(key,value)=>game.settings.set(ID,key,value);
function calendar(){return globalThis.SimpleCalendar?.api;}
function dateInfo(){
 const api=calendar();if(!api)return null;
 try {const d=api.getCurrentDate();if(!d)return null;
  // Use numeric calendar fields, not a real-world Date, to support custom calendars.
  const year=Number(d.year),month=Number(d.month),day=Number(d.day);
  if(![year,month,day].every(Number.isFinite))return null;
  return {year,month,day,key:`${year}:${month}:${day}`,label:`${year} / ${month} / ${day}`};
 }catch(e){console.warn(ID,'calendar read failed',e);return null;}
}
function season(month){if([12,1,2].includes(month))return 'winter';if([3,4,5].includes(month))return 'spring';if([6,7,8].includes(month))return 'summer';return 'autumn';}
function generate(d){const s=season(d.month),table=TABLES[s],tr=roll(6),cr=roll(6),t=table.temps[tr-1];let condition=table.conditions[cr-1],strange=null;
 if(condition==='Strange'){const sr=roll(10),n=roll(6);condition=STRANGE[sr-1];if(sr===8)condition=t[0]==='Cold'||t[0]==='Cool'?'Cold Snap':'Heat Wave';const unit=DURATIONS[sr-1];strange={roll:sr,durationRoll:n,amount:unit==='minutes'?n*10:n,unit};}
 return {key:d.key,label:d.label,season:s,temperature:t[0],fahrenheit:t[1],celsius:t[2],condition,rolls:{temperature:tr,condition:cr},strange,manual:false,createdAt:Date.now()};}
const effectName=(condition)=>{const c=condition.toLowerCase();if(c.includes('sleet'))return 'snow';if(c.includes('rain')||c.includes('thunderstorm'))return 'rain';return null;};
let shown=null,windowApp=null,applying=false;
function fmt(w){return w?`${w.condition} | ${w.temperature} (${w.fahrenheit}°F / ${w.celsius}°C)`+(w.strange?` | ${w.strange.amount} ${w.strange.unit}`:''):'No weather recorded';}
async function sceneFX(w){if(!game.user.isGM||!get('effectsEnabled'))return;const scene=canvas?.scene;if(!scene)return;
 const effect=w?effectName(w.condition):null;
 try{if(globalThis.FXMASTER?.filters?.weather){/* FXMaster integrations vary by release: avoid altering foreign FXMaster state. */}
 // Foundry V12 native scene weather values: rain, snow, leaves, fog, none.
 const weather=effect==='rain'?'rain':effect==='snow'?'snow':'';
 if(scene.weather!==weather)await scene.update({weather});
 }catch(e){console.warn(ID,'visual effect update failed',e);}
}
async function show(w){shown=w;await sceneFX(w);if(windowApp?.rendered)windowApp.render(false);Hooks.callAll('nightCityWeatherChanged',w);}
async function sync(){const d=dateInfo();if(!d)return;if(!game.user.isGM){if(!get('frozen')){shown=get('records')[d.key]||null;if(windowApp?.rendered)windowApp.render(false);}return;}if(applying)return;applying=true;try{
 const saved=get('records')[d.key];if(saved){if(!get('frozen'))await show(saved);return;}
 if(get('paused')||get('frozen'))return;
 await record(generate(d));}finally{applying=false;}}
async function record(w){const records=foundry.utils.deepClone(get('records'));records[w.key]=w;await set('records',records);if(!get('frozen'))await show(w);}
async function manual(){const d=dateInfo();if(!d)return ui.notifications.warn('Simple Calendar date unavailable.');const v=await Dialog.prompt({title:'Set weather for this date',content:`<form><div class="form-group"><label>Condition</label><input name="condition" value="${shown?.condition||'Clear'}"/></div><div class="form-group"><label>Temperature (°F)</label><input name="temp" type="number" value="${shown?.fahrenheit||70}"/></div></form>`,callback:html=>({condition:html.find('[name=condition]').val(),temp:Number(html.find('[name=temp]').val())})});if(!v)return;const w={...generate(d),condition:String(v.condition),fahrenheit:v.temp,celsius:Math.round((v.temp-32)*5/9),manual:true,strange:null};await record(w);}
async function reroll(){const d=dateInfo();if(!d)return ui.notifications.warn('Simple Calendar date unavailable.');await record(generate(d));}
class NightCityWindow extends Application{
 static get defaultOptions(){return foundry.utils.mergeObject(super.defaultOptions,{id:'night-city-weather-window',title:'Night City Weather',width:390,height:'auto',resizable:false});}
 async _renderInner(){const d=dateInfo(),records=get('records'),w=shown,paused=get('paused'),frozen=get('frozen');const html=`<section class="ncw"><div class="ncw-date">${d?.label||'Simple Calendar unavailable'}</div><div class="ncw-condition">${w?.condition||'No weather recorded'}</div><div class="ncw-temp">${w?`${w.temperature} · ${w.fahrenheit}°F / ${w.celsius}°C`:''}</div><div class="ncw-detail">${w?.strange?`Duration: ${w.strange.amount} ${w.strange.unit}`:''}</div><div class="ncw-status">${paused?'⏸ Generation paused':'▶ Auto generation enabled'}${frozen?' · Display frozen':''}</div>${game.user.isGM?`<div class="ncw-controls"><button data-action="pause">${paused?'Resume generation':'Pause generation'}</button><button data-action="freeze">${frozen?'Unfreeze display':'Freeze display'}</button><button data-action="reroll">Regenerate date</button><button data-action="manual">Set manually</button><button data-action="chat">Post to chat</button></div>`:''}</section>`;return $(html);}
 activateListeners(html){super.activateListeners(html);html.find('button').on('click',async e=>{const a=e.currentTarget.dataset.action;if(a==='pause')await set('paused',!get('paused'));if(a==='freeze'){const was=get('frozen');await set('frozen',!was);if(was)await sync();}if(a==='reroll')await reroll();if(a==='manual')await manual();if(a==='chat'&&shown)await ChatMessage.create({content:`<strong>Night City Weather</strong><br>${shown.label}<br>${fmt(shown)}`});this.render(false);});}
}
Hooks.once('init',()=>{game.settings.register(ID,'records',{scope:'world',config:false,type:Object,default:{}});game.settings.register(ID,'paused',{name:'Pause automatic weather generation',hint:'Date changes will never roll new weather while paused. Saved weather can still display.',scope:'world',config:true,type:Boolean,default:false});game.settings.register(ID,'frozen',{name:'Freeze displayed weather',hint:'Keep current display and effects unchanged when the date changes.',scope:'world',config:true,type:Boolean,default:false});game.settings.register(ID,'effectsEnabled',{name:'Use Foundry scene weather effects',hint:'Map rain and sleet to native V12 scene weather. Unsupported conditions do not force an effect.',scope:'world',config:true,type:Boolean,default:false});});
Hooks.once('ready',async()=>{windowApp=new NightCityWindow();game.nightCityWeather={open:()=>windowApp.render(true),sync,reroll,manual,generate,records:()=>get('records')};
 const api=calendar();if(!api){ui.notifications.warn('Night City Weather requires Simple Calendar.');return;}
 Hooks.on('simple-calendar-date-time-change',()=>sync());
 Hooks.on('simple-calendar-date-time-change-v2',()=>sync());
 Hooks.on('updateWorldTime',()=>sync());
 Hooks.on('canvasReady',()=>{if(shown)sceneFX(shown);});
 if(game.user.isGM)await sync();else{const d=dateInfo();shown=d?get('records')[d.key]||null:null;}
 // Every client has a persistent toolbar button, even if the calendar window is closed.
 Hooks.on('renderSceneControls',(_app,html)=>{if(html.find('#ncw-open').length)return;html.find('.main-controls').append('<li id="ncw-open" class="scene-control" title="Night City Weather"><i class="fas fa-cloud-rain"></i></li>');html.find('#ncw-open').on('click',()=>windowApp.render(true));});
 windowApp.render(true);
});
Hooks.on('updateSetting',(setting)=>{if(!setting.key?.startsWith(ID+'.'))return;if(setting.key===ID+'.records'||setting.key===ID+'.frozen'){const d=dateInfo();if(!get('frozen')&&d){shown=get('records')[d.key]||null;if(windowApp?.rendered)windowApp.render(false);}}});
