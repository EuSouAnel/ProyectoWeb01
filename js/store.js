const KEY='mpu2027-stage1';
export function load(){const empty={tasks:[],notes:[],diary:[],habits:{},goals:[],photos:[],universitySchedule:[],customHabits:[],events:[]};try{const saved=JSON.parse(localStorage.getItem(KEY))||{};return {...empty,...saved,universitySchedule:saved.universitySchedule||[],customHabits:saved.customHabits||[],events:saved.events||[]}}catch{return empty}}
export function save(data){localStorage.setItem(KEY,JSON.stringify(data))}
export function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
export function uid(){return crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())}
