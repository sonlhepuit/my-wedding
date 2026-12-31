'use strict';
const {createHmac,createHash,timingSafeEqual,randomUUID}=require('node:crypto');
const {normalizeDocument}=require('../dist/guest-manager.js');
const {guestName}=require('../dist/invitation-guests.js');
const ID=/^[\w-]{1,80}$/,SIDES=['Nhà trai','Nhà gái'];
// Validates guest fields from the manager; optional text fields may be cleared with an empty string.
function guestFields(body,requireName){
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Dữ liệu khách không hợp lệ.');
 const fields={};
 if(requireName||body.name!==undefined){if(typeof body.name!=='string'||!body.name.trim())throw Error('Nhập tên hiển thị trên thiệp.');fields.name=guestName(body.name);}
 for(const field of ['fullName','group']){if(body[field]===undefined||body[field]===null)continue;if(typeof body[field]!=='string')throw Error('Thông tin khách không hợp lệ.');fields[field]=body[field].trim()?guestName(body[field]):'';}
 if(body.side!==undefined&&body.side!==null){if(body.side!==''&&!SIDES.includes(body.side))throw Error('Bên khách phải là Nhà trai hoặc Nhà gái.');fields.side=body.side;}
 if(requireName)for(const field of ['fullName','group','side'])if(!fields[field])delete fields[field];
 return fields;
}
const TTL=8*3600*1000;
const digest=value=>createHash('sha256').update(String(value)).digest();
const equal=(a,b)=>timingSafeEqual(digest(a),digest(b));
function signSession(secret,now=Date.now()){const payload=Buffer.from(JSON.stringify({exp:now+TTL})).toString('base64url');return payload+'.'+createHmac('sha256',secret).update(payload).digest('base64url');}
function verifySession(token,secret,now=Date.now()){try{const [payload,signature,...rest]=token.split('.');if(rest.length||!signature||!equal(signature,createHmac('sha256',secret).update(payload).digest('base64url')))return false;const data=JSON.parse(Buffer.from(payload,'base64url').toString());return Number.isFinite(data.exp)&&data.exp>now&&data.exp<=now+TTL;}catch{return false;}}
// Expiry of a verified session token, shown in the manager's account menu.
function sessionExpiry(token){try{return new Date(JSON.parse(Buffer.from(token.split('.')[0],'base64url').toString()).exp).toISOString();}catch{return null;}}
// Rate limits key on a keyed hash, so no visitor address is stored.
const hashedAddress=(req,env)=>createHmac('sha256',env.SESSION_SECRET).update(String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim()).digest('hex');
function siteURL(env){return new URL(env.SITE_URL||'https://'+env.VERCEL_PROJECT_PRODUCTION_URL).origin;}
function createHandler({env=process.env,repository=require('./store.cjs').repository}={}){return async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 const reply=(code,error)=>res.status(code).json({error});
 try{
  if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return reply(503,'Chưa cấu hình ADMIN_PASSWORD hoặc SESSION_SECRET trên Vercel.');
  const origin=siteURL(env),action=req.query?.action;
  if(!['GET','POST','PATCH','DELETE'].includes(req.method))return reply(405,'Phương thức không được hỗ trợ.');
  if(req.method!=='GET'&&req.headers.origin!==origin)return reply(403,'Nguồn yêu cầu không hợp lệ.');
  const token=(req.headers.cookie||'').match(/(?:^|;\s*)wedding_session=([^;]+)/)?.[1]||'';
  const authenticated=verifySession(token,env.SESSION_SECRET);
  const setCookie=value=>res.setHeader('Set-Cookie',`wedding_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${value?TTL/1000:0}${origin.startsWith('https:')?'; Secure':''}`);
  const account=expiry=>({authenticated:true,username:env.ADMIN_USERNAME||'admin',expiresAt:expiry});
  if(action==='session'&&req.method==='GET')return authenticated?res.status(200).json(account(sessionExpiry(token))):reply(401,'Vui lòng đăng nhập.');
  if(action==='logout'&&req.method==='POST'){setCookie('');return res.status(200).json({ok:true});}
  let body=req.body;
  if(typeof body==='string'){if(Buffer.byteLength(body)>3*1024*1024)return reply(413,'Dữ liệu tối đa 3 MB.');try{body=JSON.parse(body);}catch{return reply(400,'JSON không hợp lệ.');}}
  if(action==='login'&&req.method==='POST'){
   if(!body||typeof body.username!=='string'||typeof body.password!=='string'||body.username.length>120||body.password.length>1024)return reply(400,'Thông tin đăng nhập không hợp lệ.');
   const db=await repository(env);
   if(!await db.allowLogin(hashedAddress(req,env)))return reply(429,'Quá nhiều lần đăng nhập. Thử lại sau 15 phút.');
   if(!equal(body.username.trim(),env.ADMIN_USERNAME||'admin')||!equal(body.password,env.ADMIN_PASSWORD))return reply(401,'Tài khoản hoặc mật khẩu chưa đúng.');
   const session=signSession(env.SESSION_SECRET);setCookie(session);return res.status(200).json(account(sessionExpiry(session)));
  }
  if(!authenticated)return reply(401,'Phiên đăng nhập đã hết hạn.');
  const id=req.query?.id;
  if(action==='guests'&&req.method==='GET'){const db=await repository(env);return res.status(200).json({invitationUrl:origin+'/',guests:await db.list()});}
  if(action==='rsvps'&&req.method==='GET'){const db=await repository(env);return res.status(200).json(await db.listRsvps());}
  if(action==='rsvp'&&req.method==='DELETE'){
   if(typeof id!=='string'||!/^[gp]:[\w-]{1,80}$/.test(id))return reply(400,'ID xác nhận không hợp lệ.');
   const db=await repository(env),result=await db.removeRsvp(id);return result.missing?reply(404,'Xác nhận này đã được xóa.'):res.status(200).json(result);
  }
  if(action==='wishes'&&req.method==='GET'){const db=await repository(env);return res.status(200).json({wishes:await db.listWishes()});}
  if(action==='wish'&&req.method==='DELETE'){
   if(typeof id!=='string'||!ID.test(id))return reply(400,'ID lời chúc không hợp lệ.');
   const db=await repository(env),result=await db.removeWish(id);return result.missing?reply(404,'Lời chúc này đã được xóa.'):res.status(200).json(result);
  }
  if(action==='import'&&req.method==='POST'){
   let doc;try{if(body&&Buffer.byteLength(JSON.stringify(body))>3*1024*1024)return reply(413,'Dữ liệu tối đa 3 MB.');doc=normalizeDocument({...body,invitationUrl:origin+'/'},origin+'/');}catch(error){return reply(400,error.message);}
   const db=await repository(env);return res.status(200).json(await db.importMany(doc.guests));
  }
  if(action!=='guest')return reply(404,'Không tìm thấy API.');
  if(req.method==='POST'){
   let guest,createdAt;try{guest={...guestFields(body,true),id:body.id===undefined?randomUUID():body.id,sent:body.sent===true};if(typeof guest.id!=='string'||!ID.test(guest.id))throw Error('ID khách không hợp lệ.');createdAt=body.createdAt===undefined?new Date():new Date(body.createdAt);if(Number.isNaN(createdAt.getTime())||createdAt.getTime()>Date.now()+60000)throw Error('Thời gian tạo không hợp lệ.');}catch(error){return reply(400,error.message);}
   const db=await repository(env),result=await db.create(guest,createdAt);
   return result.conflict?reply(409,'Tên hoặc ID này đã có trong danh sách.'):res.status(201).json(result);
  }
  if(typeof id!=='string'||!ID.test(id))return reply(400,'ID khách không hợp lệ.');
  if(req.method==='PATCH'){
   let fields;try{fields=guestFields(body,false);if(body.sent!==undefined){if(typeof body.sent!=='boolean')throw Error('Trạng thái gửi không hợp lệ.');fields.sent=body.sent;}if(!Object.keys(fields).length)throw Error('Không có thông tin cần sửa.');}catch(error){return reply(400,error.message);}
   const db=await repository(env),result=await db.update(id,fields);
   return result.missing?reply(404,'Khách này không còn trong danh sách. Tải lại trang.'):result.conflict?reply(409,'Tên này đã có trong danh sách.'):res.status(200).json(result);
  }
  if(req.method==='DELETE'){const db=await repository(env),result=await db.remove(id);return result.missing?reply(404,'Khách này không còn trong danh sách. Tải lại trang.'):res.status(200).json(result);}
  return reply(405,'Phương thức không được hỗ trợ.');
 }catch{return reply(503,'Chưa kết nối được database. Kiểm tra cấu hình và Network Access trên Atlas.');}
};}
// Plain text only: keeps line breaks, drops control and text-direction characters.
const WISH_LIMIT=500;
function wishText(value){
 const text=(typeof value==='string'?value:'').replace(/\r\n?/g,'\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\n{3,}/g,'\n\n').trim();
 if(!text)throw Error('Bạn viết vài lời chúc trước khi gửi nhé.');
 if([...text].length>WISH_LIMIT)throw Error('Lời chúc tối đa '+WISH_LIMIT+' ký tự.');
 return text;
}
// Public endpoints for guests. A personal link decides the name on the server; `read` checks the rest of the form.
function publicHandler(kind,{failed,busy,full},read,save){return ({env=process.env,repository=require('./store.cjs').repository}={})=>async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 const reply=(code,error)=>res.status(code).json({error});
 try{
  if(req.method!=='POST')return reply(405,'Phương thức không được hỗ trợ.');
  if(!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return reply(503,failed);
  let from;try{from=new URL(req.headers.origin).host;}catch{}
  if(!from||from!==req.headers.host)return reply(403,'Nguồn yêu cầu không hợp lệ.');
  let body=req.body;
  if(typeof body==='string'){if(Buffer.byteLength(body)>16*1024)return reply(413,'Nội dung quá dài.');try{body=JSON.parse(body);}catch{return reply(400,'Dữ liệu không hợp lệ.');}}
  if(!body||typeof body!=='object'||Array.isArray(body))return reply(400,'Dữ liệu không hợp lệ.');
  if(body.website)return res.status(201).json({ok:true}); // Hidden field: only automated senders fill it in.
  let entry;
  try{
   if(body.invite!==undefined&&(typeof body.invite!=='string'||!ID.test(body.invite)))throw Error('Link mời không hợp lệ.');
   entry=read(body,typeof body.name==='string'&&body.name.trim()?guestName(body.name):'');
  }catch(error){return reply(400,error.message);}
  const db=await repository(env);
  if(!await db.allowPublic(kind,hashedAddress(req,env)))return reply(429,busy);
  if(body.invite){const guest=await db.recipient(body.invite);if(!guest)return reply(404,'Link mời này không còn trong danh sách. Bạn gửi từ trang chủ giúp nhé.');entry.guestId=body.invite;entry.name=guest.name;}
  const result=await save(db,entry);
  return result.full?reply(503,full):res.status(201).json({ok:true});
 }catch{return reply(503,failed);}
};}
const createWishHandler=publicHandler('wish',{failed:'Chưa gửi được lời chúc. Bạn thử lại sau nhé.',busy:'Có nhiều lời chúc gửi cùng lúc quá. Bạn thử lại sau ít phút nhé.',full:'Sổ lời chúc đã đầy.'},
 (body,name)=>({id:randomUUID(),name,message:wishText(body.message)}),(db,wish)=>db.addWish(wish));
const MAX_PEOPLE=30;
const createRsvpHandler=publicHandler('rsvp',{failed:'Chưa lưu được xác nhận. Bạn thử lại sau nhé.',busy:'Có nhiều xác nhận gửi cùng lúc quá. Bạn thử lại sau ít phút nhé.',full:'Danh sách xác nhận đã đầy.'},(body,name)=>{
 if(typeof body.attending!=='boolean')throw Error('Bạn chọn đến hay không đến nhé.');
 if(body.attending&&(!Number.isInteger(body.people)||body.people<1||body.people>MAX_PEOPLE))throw Error('Số người tham dự từ 1 đến '+MAX_PEOPLE+'.');
 const entry={name,attending:body.attending,people:body.attending?body.people:0,side:''};
 if(body.invite){entry.id='g:'+body.invite;return entry;}
 if(!name)throw Error('Bạn nhập tên giúp nhé.');
 if(typeof body.key!=='string'||!/^[\w-]{16,64}$/.test(body.key))throw Error('Dữ liệu không hợp lệ.');
 if(body.attending){if(!SIDES.includes(body.side))throw Error('Bạn chọn dự tiệc nhà trai hay nhà gái nhé.');entry.side=body.side;}
 entry.id='p:'+body.key;return entry;
},(db,rsvp)=>db.saveRsvp(rsvp));
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll('\n','&#10;');
function renderInvite(template,name,url,side){let page=template.replace(/<title>.*?<\/title>/s,()=>`<title>${escape('Trân trọng kính mời: '+name)}</title>`);page=page.replace(/<meta\b[^>]*>/g,tag=>{if(/(?:property|name)="(?:og:title|twitter:title)"/.test(tag))return tag.replace(/content="[^"]*"/,()=>`content="${escape('Trân trọng kính mời:\n'+name)}"`);if(/property="og:url"/.test(tag))return tag.replace(/content="[^"]*"/,()=>`content="${escape(url)}"`);if(side==='Nhà gái'&&/(?:property|name)="(?:description|og:description|twitter:description)"/.test(tag))return tag.replace('Khai tiệc 10:00 ·','Khai tiệc 10:00 và lễ vu quy 13:00 tại tư gia nhà gái ·');return tag;});page=page.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/,()=>`<link rel="canonical" href="${escape(url)}"/>`);return page.replace('<head>',()=>`<head><meta name="wedding-side" content="${side==='Nhà gái'?'Nhà gái':'Nhà trai'}"><meta name="wedding-recipient" content="${escape(name)}">`);}
module.exports={createHandler,createWishHandler,createRsvpHandler,signSession,verifySession,renderInvite,siteURL};
