'use strict';
// MongoDB storage: one document per guest in the `guests` collection (_id = the guest's link ID).
// The earlier single document (`guest_lists`, _id "wedding") is copied once on first start and kept untouched as a backup.
const FIELDS=['fullName','group','side'];
// Same identity rule as the manager: a display name may appear only once (case-insensitive).
const nameKey=name=>String(name).normalize('NFC').toLocaleLowerCase('vi');
// Migrated guests get increasing timestamps in their original list order, so "newest first" keeps the old order reversed.
const MIGRATED_BASE=Date.parse('2026-12-01T00:00:00Z');
let clientPromise,readyPromise;

function toGuest(doc){
 const guest={id:doc._id,name:doc.name,sent:doc.sent===true,createdAt:new Date(doc.createdAt).toISOString()};
 for(const field of FIELDS)if(doc[field])guest[field]=doc[field];
 if(Number.isInteger(doc.sourceIndex))guest.sourceIndex=doc.sourceIndex;
 return guest;
}
function toDocument(guest,createdAt,now=new Date()){
 const doc={_id:guest.id,name:guest.name,nameKey:nameKey(guest.name),sent:guest.sent===true,createdAt,updatedAt:now};
 for(const field of FIELDS)if(guest[field])doc[field]=guest[field];
 if(Number.isInteger(guest.sourceIndex))doc.sourceIndex=guest.sourceIndex;
 return doc;
}
const duplicate=error=>error?.code===11000;
const onlyDuplicates=error=>duplicate(error)||(Array.isArray(error?.writeErrors)&&error.writeErrors.length>0&&error.writeErrors.every(duplicate));

async function repository(env){
 if(!env.MONGODB_URI)throw Error('Missing database configuration');
 if(!clientPromise){const {MongoClient}=require('mongodb');const client=new MongoClient(env.MONGODB_URI,{maxPoolSize:5,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});clientPromise=client.connect().catch(error=>{clientPromise=null;throw error;});}
 const db=(await clientPromise).db(env.MONGODB_DB||'my_wedding');
 const guests=db.collection('guests');
 if(!readyPromise)readyPromise=prepare(guests,db.collection('guest_lists')).catch(error=>{readyPromise=null;throw error;});
 await readyPromise;
 return makeRepository(guests,db.collection('login_attempts'));
}

async function prepare(guests,legacy){
 await guests.createIndex({nameKey:1},{unique:true});
 await guests.createIndex({createdAt:-1});
 if(await guests.estimatedDocumentCount()>0)return;
 const old=await legacy.findOne({_id:'wedding'});
 const list=Array.isArray(old?.guests)?old.guests.filter(g=>g&&typeof g.id==='string'&&typeof g.name==='string'&&g.name.trim()):[];
 if(!list.length)return;
 const docs=list.map((g,i)=>toDocument(g,new Date(MIGRATED_BASE+i*1000),new Date(MIGRATED_BASE+i*1000)));
 // Two cold starts may migrate at the same time; the loser only hits duplicate keys.
 try{await guests.insertMany(docs,{ordered:false});}catch(error){if(!onlyDuplicates(error))throw error;}
}

function makeRepository(guests,attempts){
 return {
  async list(){return (await guests.find({}).sort({createdAt:-1,_id:1}).toArray()).map(toGuest);},
  async create(guest,createdAt=new Date()){
   const doc=toDocument(guest,createdAt);
   try{await guests.insertOne(doc);}catch(error){if(duplicate(error))return {conflict:true};throw error;}
   return {guest:toGuest(doc)};
  },
  async update(id,fields){
   const set={updatedAt:new Date()},unset={};
   for(const [field,value] of Object.entries(fields)){if(FIELDS.includes(field)&&!value)unset[field]='';else set[field]=value;}
   if('name' in fields)set.nameKey=nameKey(fields.name);
   const change={$set:set};if(Object.keys(unset).length)change.$unset=unset;
   try{const doc=await guests.findOneAndUpdate({_id:id},change,{returnDocument:'after'});return doc?{guest:toGuest(doc)}:{missing:true};}
   catch(error){if(duplicate(error))return {conflict:true};throw error;}
  },
  async remove(id){const doc=await guests.findOneAndDelete({_id:id});return doc?{guest:toGuest(doc)}:{missing:true};},
  // Same rules as the manager's JSON merge: same ID updates (sent never resets), same name is skipped, others are added.
  async importMany(list){
   const existing=await guests.find({},{projection:{_id:1,nameKey:1}}).toArray();
   const ids=new Map(existing.map(d=>[d._id,d.nameKey])),names=new Map(existing.map(d=>[d.nameKey,d._id]));
   const inserts=[],updates=[];let skipped=0,updated=0;const now=Date.now();
   for(const [i,g] of list.entries()){
    const key=nameKey(g.name);
    if(ids.has(g.id)){
     const owner=names.get(key);if(owner&&owner!==g.id){skipped++;continue;}
     names.delete(ids.get(g.id));names.set(key,g.id);ids.set(g.id,key);
     const set={name:g.name,nameKey:key,updatedAt:new Date()};for(const f of FIELDS)if(g[f])set[f]=g[f];if(g.sent)set.sent=true;
     updates.push({updateOne:{filter:{_id:g.id},update:{$set:set}}});updated++;continue;
    }
    if(names.has(key)){if(g.sent)updates.push({updateOne:{filter:{_id:names.get(key)},update:{$set:{sent:true}}}});skipped++;continue;}
    const createdAt=g.createdAt&&!Number.isNaN(Date.parse(g.createdAt))?new Date(g.createdAt):new Date(now+i);
    inserts.push(toDocument(g,createdAt));ids.set(g.id,key);names.set(key,g.id);
   }
   let added=inserts.length;
   if(inserts.length)try{await guests.insertMany(inserts,{ordered:false});}catch(error){if(!onlyDuplicates(error))throw error;const failed=duplicate(error)&&!error.writeErrors?1:error.writeErrors.length;added-=failed;skipped+=failed;}
   if(updates.length)try{await guests.bulkWrite(updates,{ordered:false});}catch(error){if(!onlyDuplicates(error))throw error;const failed=error.writeErrors?.length||1;updated-=failed;skipped+=failed;}
   return {added,updated:Math.max(0,updated),skipped};
  },
  async recipient(id){const doc=await guests.findOne({_id:id},{projection:{name:1,side:1}});return doc?{name:doc.name,side:doc.side}:null;},
  async allowLogin(ip){const window=Math.floor(Date.now()/900000),row=await attempts.findOneAndUpdate({_id:ip+':'+window},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((window+2)*900000)}},{upsert:true,returnDocument:'after'});await attempts.createIndex({expiresAt:1},{expireAfterSeconds:0});return row.count<=10;}
 };
}
module.exports={repository,makeRepository,prepare,nameKey};
