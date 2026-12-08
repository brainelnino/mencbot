import {describe,it,expect,vi,beforeEach} from 'vitest';
const state=vi.hoisted(()=>({calls:[] as Array<{method:string;body:Record<string,unknown>}>,member:{id:'member',bot_id:'bot',tg_user_id:12,label:'12',gender:'f',gender_changes:0,nick:'Juma',silent:false,status:'active'},calc:true}));
vi.mock('@/lib/office.server',()=>({botCall:async(_token:string,method:string,body:Record<string,unknown>)=>{state.calls.push({method,body});return {};}}));
vi.mock('@/integrations/supabase/client.server',()=>({supabaseAdmin:{rpc:async()=>({data:state.calc,error:null}),from:()=>{const q={select:()=>q,eq:()=>q,maybeSingle:async()=>({data:state.member,error:null})};return q;}}}));
import {handleTenantMenu,validTenantNick} from '@/lib/tenant-menu.server';
import {classifyUpdate} from '@/lib/telegram-parse';
import {labelWithNick} from '@/lib/telegram-profile';
const bot={id:'bot',bot_token:'test',owner_tg_user_id:1,is_active:true,welcome_message:'Karibu',content_policy:{},private_replies:true};
beforeEach(()=>{state.calls=[];state.calc=true;});
describe('community menu rules',()=>{
 it('keeps gender and nickname alongside the assigned identity',()=>{expect(labelWithNick('12',{g:'f',nick:'Juma'})).toBe('🟢12 · Juma');expect(labelWithNick('A',{g:'m'})).toBe('🔴A');});
 it.each(['A1','Admin','msimamizi','@someuser','https://x.com','x','Juma123'])('rejects invalid name %s',name=>expect(validTenantNick(name,[])).toBeFalsy());
 it('uses this community blocked words',()=>{expect(validTenantNick('Juma',[])).toBeTruthy();expect(validTenantNick('Juma',['Juma'])).toBeFalsy();});
 it('answers math only to the sender without broadcast',async()=>{
 const update={update_id:1,message:{message_id:2,from:{id:12},chat:{id:12,type:'private'},text:'1+1'}};
 expect(await handleTenantMenu(bot,classifyUpdate(update),update)).toBe(true);
 expect(state.calls).toHaveLength(1);expect(state.calls[0]?.body['chat_id']).toBe(12);expect(state.calls[0]?.body['text']).toContain('= <b>2</b>');
 });
 it('silently drops a calculator request inside the one second guard',async()=>{
 state.calc=false;const update={update_id:1,message:{message_id:2,from:{id:12},chat:{id:12,type:'private'},text:'1+1'}};
 await handleTenantMenu(bot,classifyUpdate(update),update);expect(state.calls).toHaveLength(0);
 });
});
