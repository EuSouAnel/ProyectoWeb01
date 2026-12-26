import {today} from '../store.js';
export const defaults=[{id:'water',name:'Vasos de agua',emoji:'💧',target:8},{id:'study',name:'Estudio',emoji:'📚',target:1},{id:'exercise',name:'Movimiento',emoji:'🧘',target:1},{id:'music',name:'Música / voz',emoji:'🎵',target:1},{id:'save',name:'Ahorro (Bs)',emoji:'🐷',target:1}];
export function getHabit(data,id){return data.habits[`${today()}_${id}`]||0}
export function setHabit(data,id,value){data.habits[`${today()}_${id}`]=Math.max(0,value)}
