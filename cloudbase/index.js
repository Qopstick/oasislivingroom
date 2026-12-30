const cloud = require('@cloudbase/node-sdk');
const crypto = require('node:crypto');
const { isIP } = require('node:net');

const app = cloud.init({env: process.env.TCB_ENV || process.env.SCF_NAMESPACE});
const db = app.rdb();
async function rpc(op,args) {
  const {data,error} = await db.rpc('oasis_book',{op,args});
  if(error) throw Object.assign(new Error('database request failed'),{code:error.code});
  return data;
}
const failure = (status, message) => Object.assign(new Error(message), {status});
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const clean = value => typeof value === 'string' ? value.trim() : '';
const length = value => Array.from(value).length;

function validate(value, max) {
  if (!value || length(value) > max) throw failure(400, '请填写 1 至 ' + max + ' 个字。');
  const text = value.normalize('NFKC').replace(/[\p{Cf}\uFE00-\uFE0F]/gu, '').toLowerCase();
  const compact = text.replace(/\s+/g, '').replace(/[。｡]/g, '.');
  if (/(?:https?|ftp|mailto|tel)\s*[:：]|www\.|\/\/|(?:[\p{L}\d-]+\.)+(?:[a-z]{2,63}|xn--[\w-]+|中国|公司|网络|网址|中文网)(?![a-z])|(?:\d{1,3}\.){3}\d{1,3}/iu.test(compact)) {
    throw failure(400, '留言和昵称里不能带链接。');
  }
  if (/1[3-9]\d{9}/.test(text.replace(/\D/g,'')) || /(?:\+|00)\d[\d\s().-]{6,20}\d/.test(text)) {
    throw failure(400, '留言和昵称里不能带手机号。');
  }
}

function network(context) {
  const raw = app.auth().getClientIP();
  let ip = clean(raw).replace(/^::ffff:/i, '');
  if (!isIP(ip)) throw failure(503, '暂时无法识别网络，请稍后再试。');
  if (isIP(ip) === 6) ip = new URL('http://[' + ip + ']').hostname;
  return crypto.createHmac('sha256', process.env.IP_SALT).update(ip).digest('hex').slice(0,30);
}

function admin(password) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !password || !crypto.timingSafeEqual(Buffer.from(hash(password)), Buffer.from(hash(expected)))) {
    throw failure(403, '管理密码有误。');
  }
}

async function list(cursor, browser) {
  const data = await rpc('list',{cursor,voter:browser?hash(browser):null});
  const entries = data.slice(0,20);
  return {entries, next:data.length > 20 ? entries.at(-1).id : null};
}

async function publish(input, context) {
  const name = clean(input.name) || '路过的乐迷';
  const body = clean(input.body);
  validate(name, 18);
  validate(body, 200);
  const id = 'm' + Date.now() + crypto.randomBytes(8).toString('hex');
  const data = await rpc('post',{ip:network(context),id,name,body});
  if(data.wait)throw failure(429,'同一网络每分钟可发一条，请等 '+data.wait+' 秒。');
  return data;
}

async function like(id, browser) {
  if (!browser) throw failure(400,'请重新打开留言簿。');
  const result=await rpc('like',{id,voter:hash(browser)});
  if(result.missing)throw failure(404,'留言已删除。');
  return result;
}

async function handle(input,context) {
  if (!input || typeof input !== 'object') throw failure(400, '请求格式错误。');
  const {action, id, cursor, browser, password} = input;
  if (browser && !/^[0-9a-f]{32}$/.test(browser)) throw failure(400, '访客标识错误。');
  if (action === 'list' && (!cursor || /^m\d{13}[a-f0-9]{16}$/.test(cursor))) return list(cursor, browser);
  if (action === 'post') return publish(input, context);
  if (action === 'admin') {
    admin(password);
    return {ok:true};
  }
  if (!/^m\d{13}[a-f0-9]{16}$/.test(id)) throw failure(400, '留言编号无效。');
  if (action === 'like') return like(id,browser);
  if (action === 'delete') {
    admin(password);
    return rpc('delete',{id});
  }
  throw failure(400,'请求无法识别。');
}

exports.main = async (event,context) => {
  const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
    'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type',
    'Vary':'Origin'};
  const origin = event.headers?.origin || event.headers?.Origin;
  if (origin && origin === process.env.SITE_ORIGIN) headers['Access-Control-Allow-Origin'] = origin;
  const send = (statusCode, data) => ({statusCode,headers,body:JSON.stringify(data)});
  if (origin && !headers['Access-Control-Allow-Origin']) return send(403,{error:'访问来源无效。'});
  if (event.httpMethod === 'OPTIONS') return send(200,{});
  const direct=typeof event.action==='string';
  if(!direct && (event.httpMethod!=='POST'||!event.body))return send(405,{error:'请使用 POST。'});
  if(JSON.stringify(event).length>8192)return send(413,{error:'内容太长。'});
  try {
    const input=direct?event:typeof event.body==='object'?event.body:JSON.parse(event.isBase64Encoded?Buffer.from(event.body,'base64').toString('utf8'):event.body);
    return send(200,await handle(input,context));
  } catch (error) {
    if (error.status) return send(error.status,{error:error.message});
    if (error instanceof SyntaxError) return send(400,{error:'请求格式错误。'});
    console.error('guestbook failure',error.code || error.message?.slice(0,80));
    return send(503,{error:'留言簿暂时不可用，请稍后重试。'});
  }
};
