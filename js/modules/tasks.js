import {uid,today} from '../store.js';
export function addTask(data,{title,time,date,category}){data.tasks.push({id:uid(),title,time,date:date||today(),category:category||'Personal',done:false});}
export function toggleTask(data,id){const t=data.tasks.find(x=>x.id===id);if(t)t.done=!t.done;}
export function removeTask(data,id){data.tasks=data.tasks.filter(x=>x.id!==id)}
