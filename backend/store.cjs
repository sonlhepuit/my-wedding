'use strict';
// MongoDB is the source of truth; dist/guests.json is no longer published. Seed only if a local file exists.
let seed={version:1,guests:[]};try{seed=require('../dist/guests.json');}catch{}
let clientPromise;
async function repository(env){
 if(!env.MONGODB_URI)throw Error('Missing database configuration');
 if(!clientPromise){const {MongoClient}=require('mongodb');const client=new MongoClient(env.MONGODB_URI,{maxPoolSize:5,serverSelectionTimeoutMS:8000,connectTimeoutMS:8000});clientPromise=client.connect().catch(error=>{clientPromise=null;throw error;});}
 const db=(await clientPromise).db(env.MONGODB_DB||'my_wedding'),lists=db.collection('guest_lists'),attempts=db.collection('login_attempts');
 async function read(origin){await lists.updateOne({_id:'wedding'},{$setOnInsert:{...seed,revision:0,invitationUrl:origin+'/'}},{upsert:true});const {_id,...doc}=await lists.findOne({_id:'wedding'});return {...doc,invitationUrl:origin+'/'};}
 return {read,async write(doc,revision){const result=await lists.updateOne({_id:'wedding',revision},{$set:{...doc,revision:revision+1}});return result.modifiedCount===1;},async recipient(id){const doc=await lists.findOne({_id:'wedding'},{projection:{guests:{$elemMatch:{id}}}});return doc?doc.guests?.[0]?.name||null:seed.guests.find(g=>g.id===id)?.name||null;},async allowLogin(ip){const window=Math.floor(Date.now()/900000),row=await attempts.findOneAndUpdate({_id:ip+':'+window},{$inc:{count:1},$setOnInsert:{expiresAt:new Date((window+2)*900000)}},{upsert:true,returnDocument:'after'});await attempts.createIndex({expiresAt:1},{expireAfterSeconds:0});return row.count<=10;}};
}
module.exports={repository};
