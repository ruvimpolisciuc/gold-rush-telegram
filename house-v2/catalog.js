// Stable IDs for the new house; prices are in coins.
const families=[
['sofa','Диван',3600,2.6,1.05,1.1],
['chair','Кресло',1500,1.1,1.05,1.1],
['bed','Кровать',2800,1.7,.85,2.4],
['table','Стол',990,1.4,.85,.9],
['cabinet','Шкаф',2400,1.3,2.1,.55],
['shelf','Стеллаж',1650,1.2,1.8,.45],
['rug','Ковёр',580,2,.025,1.4],
['lamp','Торшер',540,.45,1.7,.45],
['plant','Растение',450,.55,1,.55],
['stool','Пуф',650,.65,.48,.65],
['dresser','Комод',1800,1.25,1.05,.55],
['bench','Банкетка',950,1.35,.48,.55],
['desk','Письменный стол',1950,1.5,.9,.7]
];
const finishes=[['sage','Шалфей',0x547d72],['rose','Роза',0xb67c80],['blue','Лазурь',0x537b9b],['sand','Песок',0xc4ad88],['black','Чёрная кожа',0x252525,'leather'],['cognac','Коньячная кожа',0x945b35,'leather']];
export const catalog=Object.freeze(families.flatMap(([model,name,price,w,h,d])=>finishes.map(([finish,label,color,finishType='fabric'],i)=>Object.freeze({id:model+'_'+finish,model,name:name+' «'+label+'»',price:price+i*150,color,finishType,size:Object.freeze([w,h,d]),minLevel:1,texture:null}))));
export const byId=new Map(catalog.map(x=>[x.id,x]));
export const starter=['sofa_sage','table_sand','rug_sand'];
// Texture URLs must point to approved, prepared UV-compatible assets.
export function validateItem(item){return !!item&&byId.get(item.id)===item;}
export function purchaseQuote(id,level,balance){const item=byId.get(id);if(!item)return {ok:false,reason:'Предмет недоступен'};if(!Number.isSafeInteger(level)||level<item.minLevel)return {ok:false,reason:'Недостаточный уровень'};if(!Number.isSafeInteger(balance)||balance<item.price)return {ok:false,reason:'Недостаточно монет'};return {ok:true,item,price:item.price};}
