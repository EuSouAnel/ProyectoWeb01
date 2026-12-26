import {uid,today} from '../store.js';
export function addDiary(data,{title,body,mood,date}){data.diary.unshift({id:uid(),title,body,mood,date:date||today(),createdAt:new Date().toISOString()})}
