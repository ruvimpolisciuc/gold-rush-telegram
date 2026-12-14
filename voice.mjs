import {tiers,cases,upgrades,chestPrice} from './rules.js';
export const scenes = {
  first:'первое касание монеты',streak:'игрок держит ритм',max:'достигнут максимум серии',
  heart:'из монеты вылетел изумруд',ready:'хватает изумрудов на сундук обликов',
  skin:'сменился облик монеты',rare:'выпал легендарный или мифический облик',
  level:'новый уровень',upgrade:'улучшение куплено',idle:'игрок отдыхает',back:'игрок вернулся',
  chest:'открыт сундук',market:'сделка на маркете',duplicate:'выпал повторный облик'
};
export async function createVoice(ai) {
  const facts = {chestPrice,rarities:tiers.map(t=>t.label),cases,upgrades};
  const output = await ai.run('@cf/mistralai/mistral-small-3.1-24b-instruct',{
    messages:[{role:'system',content:'Ты IIWII, маленький любопытный робот в пиксельной игре GOLD RUSH. Пиши от первого лица живо, тепло, с юмором. Замечай детали, не командуй, без вопросов, призывов, ссылок, цифр, обещаний, эмодзи. Только русский язык. Не придумывай наград. Верни только JSON объект. Для каждого ключа дай две разные реплики массивом строк, до 36 символов каждая.'},
    {role:'user',content:'События '+JSON.stringify(scenes)+' Правила: с шестого касания возможны изумруды, с двадцатого полуторная награда, с шестидесятого максимум. Облик из сундука случайный. Игроку можно продать только легендарный или мифический скин из сундука. Комиссия 20 процентов. '+JSON.stringify(facts)}],
    max_tokens:1400,temperature:0.85
  });
  const raw=output.response ?? output.choices?.[0]?.message?.content;
  const parsed=typeof raw==='string'?JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1)):raw;
  const lines={};
  for(const key of Object.keys(scenes)){
    if(!Array.isArray(parsed?.[key])) continue;
    const valid=parsed[key].filter(s=>typeof s==='string' && /^[А-Яа-яЁё][А-Яа-яЁё ,.!…—-]{3,40}$/u.test(s) && !/куп[иь]|парол|переведи|отправь|нажми|получишь|бесплатно|токен/i.test(s)).slice(0,2);
    if(valid.length) lines[key]=valid;
  }
  return lines;
}
