'use strict';
const {createHmac,createHash,timingSafeEqual}=require('node:crypto');
const {normalizeDocument}=require('../dist/guest-manager.js');
const TTL=8*3600*1000;
const digest=value=>createHash('sha256').update(String(value)).digest();
const equal=(a,b)=>timingSafeEqual(digest(a),digest(b));
function signSession(secret,now=Date.now()){const payload=Buffer.from(JSON.stringify({exp:now+TTL})).toString('base64url');return payload+'.'+createHmac('sha256',secret).update(payload).digest('base64url');}
function verifySession(token,secret,now=Date.now()){try{const [payload,signature,...rest]=token.split('.');if(rest.length||!signature||!equal(signature,createHmac('sha256',secret).update(payload).digest('base64url')))return false;const data=JSON.parse(Buffer.from(payload,'base64url').toString());return Number.isFinite(data.exp)&&data.exp>now&&data.exp<=now+TTL;}catch{return false;}}
function siteURL(env){return new URL(env.SITE_URL||'https://'+env.VERCEL_PROJECT_PRODUCTION_URL).origin;}
function createHandler({env=process.env,repository=require('./store.cjs').repository}={}){return async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 const reply=(code,error)=>res.status(code).json({error});
 try{
  if(!env.ADMIN_PASSWORD||!env.SESSION_SECRET||env.SESSION_SECRET.length<32)return reply(503,'Chưa cấu hình ADMIN_PASSWORD hoặc SESSION_SECRET trên Vercel.');
  const origin=siteURL(env),action=req.query?.action;
  if(!['GET','POST','PUT'].includes(req.method))return reply(405,'Phương thức không được hỗ trợ.');
  if(req.method!=='GET'&&req.headers.origin!==origin)return reply(403,'Nguồn yêu cầu không hợp lệ.');
  const token=(req.headers.cookie||'').match(/(?:^|;\s*)wedding_session=([^;]+)/)?.[1]||'';
  const authenticated=verifySession(token,env.SESSION_SECRET);
  const setCookie=value=>res.setHeader('Set-Cookie',`wedding_session=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${value?TTL/1000:0}${origin.startsWith('https:')?'; Secure':''}`);
  if(action==='session'&&req.method==='GET')return authenticated?res.status(200).json({authenticated:true}):reply(401,'Vui lòng đăng nhập.');
  if(action==='logout'&&req.method==='POST'){setCookie('');return res.status(200).json({ok:true});}
  let body=req.body;
  if(typeof body==='string'){if(Buffer.byteLength(body)>3*1024*1024)return reply(413,'Dữ liệu tối đa 3 MB.');try{body=JSON.parse(body);}catch{return reply(400,'JSON không hợp lệ.');}}
  if(action==='login'&&req.method==='POST'){
   if(!body||typeof body.username!=='string'||typeof body.password!=='string'||body.username.length>120||body.password.length>1024)return reply(400,'Thông tin đăng nhập không hợp lệ.');
   const db=await repository(env),ip=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown').split(',')[0].trim();
   if(!await db.allowLogin(createHmac('sha256',env.SESSION_SECRET).update(ip).digest('hex')))return reply(429,'Quá nhiều lần đăng nhập. Thử lại sau 15 phút.');
   if(!equal(body.username.trim(),env.ADMIN_USERNAME||'admin')||!equal(body.password,env.ADMIN_PASSWORD))return reply(401,'Tài khoản hoặc mật khẩu chưa đúng.');
   setCookie(signSession(env.SESSION_SECRET));return res.status(200).json({authenticated:true});
  }
  if(!authenticated)return reply(401,'Phiên đăng nhập đã hết hạn.');
  if(action!=='guests')return reply(404,'Không tìm thấy API.');
  const db=await repository(env);
  if(req.method==='GET')return res.status(200).json(await db.read(origin));
  if(req.method!=='PUT')return reply(405,'Phương thức không được hỗ trợ.');
  let doc;
  try{
   if(!body||!Number.isSafeInteger(body.revision)||body.revision<0)throw Error('Thiếu phiên bản danh sách.');
   if(!Array.isArray(body.guests)||body.guests.some(g=>!g||typeof g.id!=='string'||! /^[\w-]{1,80}$/.test(g.id)||typeof g.name!=='string'||!g.name.trim()))throw Error('Tên hoặc ID khách không hợp lệ.');
   if(Buffer.byteLength(JSON.stringify(body))>3*1024*1024)return reply(413,'Dữ liệu tối đa 3 MB.');
   doc=normalizeDocument({...body,invitationUrl:origin+'/'},origin+'/');
  }catch(error){return reply(400,error.message);}
  if(!await db.write(doc,body.revision))return reply(409,'Danh sách đã được sửa ở tab khác. Tải lại trang trước khi lưu tiếp; tải JSON để giữ bản đang sửa.');
  return res.status(200).json({...doc,revision:body.revision+1});
 }catch{return reply(503,'Chưa kết nối được database. Kiểm tra cấu hình và Network Access trên Atlas.');}
};}
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll('\n','&#10;');
function renderInvite(template,name,url){let page=template.replace(/<title>.*?<\/title>/s,`<title>${escape('Trân trọng kính mời: '+name)}</title>`);page=page.replace(/<meta\b[^>]*>/g,tag=>{if(/(?:property|name)="(?:og:title|twitter:title)"/.test(tag))return tag.replace(/content="[^"]*"/,`content="${escape('Trân trọng kính mời:\n'+name)}"`);if(/property="og:url"/.test(tag))return tag.replace(/content="[^"]*"/,`content="${escape(url)}"`);return tag;});page=page.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/,`<link rel="canonical" href="${escape(url)}"/>`);return page.replace('<head>',`<head><meta name="wedding-recipient" content="${escape(name)}">`);}
module.exports={createHandler,signSession,verifySession,renderInvite,siteURL};
