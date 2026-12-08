import {tenantText} from "./i18n";
import { botCall } from './office.server';
import { type CommunityBot } from './tenant-chat.server';
import { type Classified, type TgUpdate, calculate, NAME_PROMPT, SEARCH_PROMPT, hasLink, hasPhone, hasUsername, findBlockedTerm } from './telegram-parse';
import { GENDER_QUESTION, genderKeyboard, menuKeyboard, labelWithNick, MAX_GENDER_CHANGES, NICK_RE } from './telegram-profile';
import { escapeHtml } from './telegram-format';
import { parsePolicy } from './content-policy';
import { TENANT_TOGGLES } from './platform-parse';

export function validTenantNick(name: string, words: string[]) {
  return NICK_RE.test(name) && !/admin|msimamizi/i.test(name) && !hasLink(name) && !hasPhone(name) && !hasUsername(name) && !findBlockedTerm(name,words);
}
export async function handleTenantMenu(bot: CommunityBot,c: Classified,update: TgUpdate): Promise<boolean> {
  if(!['start','menu','gender','set_name','calc','silent_toggle','history','search','delete_message'].includes(c.kind) || !('userId' in c) || !('chatId' in c)) return false;
  const db=(await import('@/integrations/supabase/client.server')).supabaseAdmin;
  const send=(text:string,reply_markup:unknown={inline_keyboard:[]}) => botCall(bot.bot_token,'sendMessage',{chat_id:c.chatId,text,parse_mode:'HTML',reply_markup});
  const action=async (name:string,value='') => {const {data,error}=await db.rpc('tenant_profile_action',{_bot:bot.id,_user:c.userId,_action:name,_value:value});if(error) throw error;return data;};
  const answer=async(text='') => {if('callbackId' in c && c.callbackId) await botCall(bot.bot_token,'answerCallbackQuery',{callback_query_id:c.callbackId,text});};
  if(c.kind==='start') {
    const {error}=await db.rpc('register_tenant_member',{_bot_id:bot.id,_tg_user_id:c.userId});if(error) throw error;
    await send(escapeHtml(bot.welcome_message));
    await botCall(bot.bot_token,'setMyCommands',{commands:[{command:'start',description:'Jiunge na jamii'},{command:'menu',description:'Menyu na utambulisho'},{command:'historia',description:'Ujumbe wa jamii'},{command:'tafuta',description:'Tafuta ujumbe'},{command:'kimya',description:'Arifa bila sauti'},{command:'futa',description:'Futa ujumbe wako'}]});
  }
  const {data:member,error}=await db.from('tenant_members').select('*').eq('bot_id',bot.id).eq('tg_user_id',c.userId).maybeSingle();if(error) throw error;
  if(!member || member.status!=='active') {await answer(tenantText.t0);if(!('callbackId' in c) || !c.callbackId) await send(tenantText.t1);return true;}
  const shown=() => member.tg_user_id===bot.owner_tg_user_id ? tenantText.t2 : labelWithNick(member.label,{g:member.gender,nick:member.nick});
  const home=async () => {
    const kb=menuKeyboard(member.silent);
    if(member.gender_changes>=MAX_GENDER_CHANGES) kb.inline_keyboard=kb.inline_keyboard.filter(row=>!row.some(b=>b.callback_data==='m:gender'));
    await send(`🏠 <b>Menyu</b>\n🆔 Wewe ni <b>${escapeHtml(shown())}</b>\n${bot.private_replies ? '🔒 Jibu la siri: IMEWASHWA\nReply inaenda kwa mwandishi wa ujumbe pekee.' : '🔓 Jibu la siri: IMEZIMWA\nReply inaonekana kwa wanachama wote.'}\n\n🧮 Hesabu kimya kimya: <code>25*4+10</code>\nChagua 👇`,kb);
  };
  const back={inline_keyboard:[[{text:tenantText.t3,callback_data:'m:home'}]]};
  const history=async(query='') => {
    let q=db.from('tenant_messages').select('sender_label,body,created_at').eq('bot_id',bot.id).eq('is_private',false).eq('removed',false).order('created_at',{ascending:false}).limit(20);
    if(query.startsWith('@')) q=q.eq('sender_label',query.slice(1).toUpperCase());
    else if(query) q=q.ilike('body',`%${query.replace(/[%_]/g,'')}%`);
    const {data,error}=await q;if(error) throw error;
    await send(data?.length ? data.map(x=>`<b>${escapeHtml(x.sender_label)}</b>\n${escapeHtml((x.body ?? tenantText.t4).slice(0,120))}`).join('\n\n') : tenantText.t5,back);
  };
  if(c.kind==='start') {if(!member.gender) await send(GENDER_QUESTION,genderKeyboard);await home();return true;}
  if(c.kind==='gender' || c.kind==='menu' && ['setgf','setgm'].includes(c.action)) {
    const next=c.kind==='gender' ? c.value : c.action==='setgf' ? 'f' : 'm';
    if(c.kind==='gender' && member.gender) {await answer(tenantText.t6);return true;}
    try {await action('gender',next);await answer(tenantText.t7);member.gender_changes+=member.gender && member.gender!==next ? 1 : 0;member.gender=next;}
    catch(e) {if(e && typeof e==='object' && 'message' in e && String(e.message).includes('Gender correction limit')) await answer(tenantText.t8);else throw e;}
    await home();return true;
  }
  if(c.kind==='set_name') {
    const name=c.name.trim().replace(/\s+/g,' ');
    if(!validTenantNick(name,bot.blocked_words ?? [])) {await send(`⚠️ Jina hilo haliruhusiwi. Tumia herufi 2–20, bila namba, link au maneno yaliyokatazwa.\n\n${NAME_PROMPT} (jaribu tena)`,{force_reply:true});return true;}
    await action('nick',name);member.nick=name;await send(`✅ Jina limewekwa: <b>${escapeHtml(shown())}</b>`);return true;
  }
  if(c.kind==='calc') {
    const result=calculate(c.expr);if(result===null) return true;
    if(c.auto && await action('calc')!==true) return true;
    await send(`🧮 <code>${escapeHtml(c.expr)}</code>\n= <b>${escapeHtml(result.toLocaleString('en-US',{maximumFractionDigits:8}))}</b>`);return true;
  }
  if(c.kind==='silent_toggle') {await action('silent');member.silent=!member.silent;await home();return true;}
  if(c.kind==='history') {await answer();await history();return true;}
  if(c.kind==='search') {if(!c.query) await send(SEARCH_PROMPT,{force_reply:true});else await history(c.query);return true;}
  if(c.kind==='delete_message') {
    if(!c.replyMessageId) {await send(tenantText.t9);return true;}
    const {data:row,error}=await db.from('tenant_messages').select('id').eq('bot_id',bot.id).eq('sender_id',member.id).eq('source_message_id',c.replyMessageId).maybeSingle();if(error) throw error;
    if(!row) {await send(tenantText.t10);return true;}
    const {error:markError}=await db.from('tenant_messages').update({removed:true}).eq('id',row.id).eq('bot_id',bot.id);if(markError) throw markError;
    const {data:copies,error:copyError}=await db.from('tenant_deliveries').select('tg_message_id,tenant_members(tg_user_id)').eq('message_id',row.id).eq('state','sent');if(copyError) throw copyError;
    for(const copy of copies ?? []) if(copy.tg_message_id && copy.tenant_members?.tg_user_id) await botCall(bot.bot_token,'deleteMessage',{chat_id:copy.tenant_members.tg_user_id,message_id:copy.tg_message_id});
    await send(tenantText.t11);return true;
  }
  if(c.kind==='menu') {
    await answer();
    switch(c.action) {
      case 'me': await send(`🆔 <b>${escapeHtml(shown())}</b>`,back);break;
      case 'name': await send(`✏️ Jina: ${escapeHtml(member.nick ?? tenantText.t12)}`,{inline_keyboard:[[{text:tenantText.t13,callback_data:'m:setname'},{text:tenantText.t14,callback_data:'m:delname'}],...back.inline_keyboard]});break;
      case 'setname': await send(`${NAME_PROMPT} (herufi 2–20, bila namba)`,{force_reply:true});break;
      case 'delname': await action('nick');member.nick=null;await send(tenantText.t15,back);break;
      case 'quiet': await action('silent');member.silent=!member.silent;await home();break;
      case 'gender': {
        const left=Math.max(0,MAX_GENDER_CHANGES-member.gender_changes);
        await send(`⚧ Jinsia\nNafasi za kusahihisha zilizobaki: ${left}`,{inline_keyboard:[...(left>0 ? [[{text:tenantText.t16,callback_data:'m:setgf'},{text:tenantText.t17,callback_data:'m:setgm'}]] : []),...back.inline_keyboard]});break;
      }
      case 'perm': {const policy=parsePolicy(bot.content_policy);await send(tenantText.t18+TENANT_TOGGLES.map(x=>`${policy[x.key] ? '✅' : '🚫'} ${x.label}`).join('\n'),back);break;}
      case 'hist': await history();break;
      case 'search': await send(SEARCH_PROMPT,{force_reply:true});break;
      default: await home();
    }
    return true;
  }
  return true;
}
