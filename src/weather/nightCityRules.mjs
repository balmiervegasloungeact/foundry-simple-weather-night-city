/** Night City Weather DLC table engine. Independent of Foundry; no UI or FX code. */
export const SEASONS = Object.freeze({
 winter: {temperature:[['Cold',2,35],['Cold',4,40],['Cold',4,40],['Cool',10,50],['Cool',10,50],['Cool',15,60]],condition:['Clear','Light Rain/Sleet','Overcast','Overcast','Heavy Rain/Sleet','Strange']},
 spring: {temperature:[['Cold',4,40],['Cool',10,50],['Cool',10,50],['Cool',10,50],['Warm',15,60],['Warm',21,70]],condition:['Clear','Light Rain','Overcast','Light Rain','Heavy Rain','Strange']},
 summer: {temperature:[['Warm',15,60],['Warm',21,70],['Warm',21,70],['Hot',27,80],['Hot',27,80],['Hot',32,90]],condition:['Light Rain','Clear','Overcast','Overcast','Clear','Strange']},
 autumn: {temperature:[['Cool',4,40],['Warm',15,60],['Warm',15,60],['Warm',15,60],['Warm',21,70],['Hot',27,80]],condition:['Light Rain/Sleet','Clear','Overcast','Overcast','Clear','Strange']}
});
export const STRANGE = Object.freeze(['Radioactive Windstorm','Ash Storm','Flooding','Blood Rain','Acid Rain','Deadly Thunderstorm','Inversion Smog','Temperature Extreme','Dust Storm','Blackout']);
const DURATION_UNIT=['minutes','minutes','days','hours','hours','minutes','days','days','minutes','days'];
export function seasonForMonth(monthZeroBased){if(!Number.isInteger(monthZeroBased)||monthZeroBased<0||monthZeroBased>11)throw new RangeError('Expected 0-based month 0..11');const m=monthZeroBased+1;return [12,1,2].includes(m)?'winter':[3,4,5].includes(m)?'spring':[6,7,8].includes(m)?'summer':'autumn';}
export function die(sides,rng=Math.random){const value=rng();if(!Number.isFinite(value)||value<0||value>=1)throw new RangeError('Random source must return [0,1)');return Math.floor(value*sides)+1;}
export function generateNightCityWeather({year,month,day},rng=Math.random){
 if(![year,month,day].every(Number.isInteger))throw new TypeError('Calendar date must contain integer year/month/day');
 const season=seasonForMonth(month),table=SEASONS[season],temperatureRoll=die(6,rng),conditionRoll=die(6,rng);
 const [temperature,celsius,fahrenheit]=table.temperature[temperatureRoll-1];let condition=table.condition[conditionRoll-1],strange=null;
 if(condition==='Strange'){
  const strangeRoll=die(10,rng),durationRoll=die(6,rng),unit=DURATION_UNIT[strangeRoll-1];
  condition=strangeRoll===8?(['Cold','Cool'].includes(temperature)?'Cold Snap':'Heat Wave'):STRANGE[strangeRoll-1];
  strange={roll:strangeRoll,durationRoll,amount:unit==='minutes'?durationRoll*10:durationRoll,unit};
 }
 return {key:`${year}:${month}:${day}`,date:{year,month,day},season,temperature,celsius,fahrenheit,condition,strange,rolls:{temperature:temperatureRoll,condition:conditionRoll}};
}
