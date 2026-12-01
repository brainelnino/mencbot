import { beforeEach, describe, expect, it, vi } from 'vitest';
import { handlePlatformUpdate } from '@/lib/platform.server';
import { platformFeedbackPrompt, platformFeedbackKinds } from '@/lib/i18n';

const mocks = vi.hoisted(() => ({ upsert: vi.fn(), from: vi.fn(), botCall: vi.fn() }));
vi.mock('@/lib/office.server', () => ({ botCall: mocks.botCall }));
vi.mock('@/integrations/supabase/client.server', () => ({ supabaseAdmin: { from:mocks.from } }));
const update = (text = '', photo = false, promptOwner = 999999) => ({
  update_id: 14,
  message: {message_id: 30,from:{id:42},chat:{id:42,type:'private'},text,
    ...(photo ? {photo:[{file_id:'photo-small'},{file_id:'photo-large'}],caption:'Changamoto yangu'} : {}),
    reply_to_message:{from:{id:promptOwner},text:`${platformFeedbackPrompt} · ${platformFeedbackKinds.problem}`}},
});
beforeEach(() => {
  mocks.upsert.mockReset().mockResolvedValue({error:null});
  mocks.botCall.mockReset().mockResolvedValue({message_id:20});
  mocks.from.mockReset().mockImplementation((table:string) => table === 'platform_feedback' ? {upsert:mocks.upsert} : {
    select:() => ({eq:() => ({maybeSingle:async () => ({data:{id:'tenant-42'},error:null})})}),
  });
});
describe('master bot feedback', () => {
  it('stores a plain text report for its sender and their own bot', async () => {
    await handlePlatformUpdate('999999:test-only',update('Nahitaji msaada'),'https://example.test');
    expect(mocks.upsert.mock.calls[0]?.[0]).toMatchObject({tg_user_id:42,bot_id:'tenant-42',kind:'problem',body:'Nahitaji msaada',photo_file_id:null});
  });
  it('stores a report photo together with its caption', async () => {
    await handlePlatformUpdate('999999:test-only',update('',true),'https://example.test');
    expect(mocks.upsert.mock.calls[0]?.[0]).toMatchObject({body:'Changamoto yangu',photo_file_id:'photo-large'});
  });
  it('deduplicates a retried Telegram update by a stable feedback id', async () => {
    await handlePlatformUpdate('999999:test-only',update('Msaada'),'https://example.test');
    await handlePlatformUpdate('999999:test-only',update('Msaada'),'https://example.test');
    expect(mocks.upsert.mock.calls[0]?.[0].id).toBe(mocks.upsert.mock.calls[1]?.[0].id);
    expect(mocks.upsert.mock.calls[0]?.[1]).toEqual({onConflict:'id',ignoreDuplicates:true});
  });
  it('does not accept a prompt written by a different sender', async () => {
    await handlePlatformUpdate('999999:test-only',update('Forged',false,123),'https://example.test');
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
  it('throws on failed persistence so Telegram can retry instead of falsely acknowledging success', async () => {
    mocks.upsert.mockResolvedValue({error:{code:'unavailable'}});
    await expect(handlePlatformUpdate('999999:test-only',update('Msaada'),'https://example.test')).rejects.toThrow();
    expect(mocks.botCall).not.toHaveBeenCalled();
  });
});