import { describe, expect, it } from 'vitest';
import { tenantKeyboard } from '@/lib/tenant-format';
import { effectiveContent, effectiveVotes, parsePlatformPolicy, parseTenantVotePolicy } from '@/lib/platform-policy';
import { parsePolicy } from '@/lib/content-policy';

describe('participant vote defaults', () => {
  it('does not show buttons on text when a bot has default settings', () => {
    expect(parseTenantVotePolicy(null).text).toBe(false);
    expect(tenantKeyboard(undefined,null).inline_keyboard).toHaveLength(0);
  });
  it('shows two vote buttons on photos by default', () => {
    expect(parseTenantVotePolicy(null).media).toBe(true);
    expect(tenantKeyboard(undefined,'photo').inline_keyboard[0]?.map(x => x.callback_data)).toEqual(['v:✅','v:❌']);
  });
  it('shows text buttons when its owner enables them', () => {
    expect(tenantKeyboard({text:true,media:true},null).inline_keyboard[0]).toHaveLength(2);
  });
  it('does not treat video or files as photos', () => {
    for(const media of ['video','document','audio','voice','animation','sticker']) expect(tenantKeyboard({text:true,media:true},media).inline_keyboard).toHaveLength(0);
  });
  it('allows its owner to turn photo buttons off', () => {
    expect(tenantKeyboard({text:false,media:false},'photo').inline_keyboard).toHaveLength(0);
  });
});
describe('platform-wide restrictions', () => {
  it('cannot be overridden by a tenant allowing photos', () => {
    expect(effectiveContent(parsePolicy({photo:true}),parsePlatformPolicy({photo:false})).photo).toBe(false);
  });
  it('keeps an owner-disabled feature disabled when platform allows it', () => {
    expect(effectiveContent(parsePolicy({photo:false}),parsePlatformPolicy({photo:true})).photo).toBe(false);
  });
  it('blocks both text and photo buttons when global votes are disabled', () => {
    expect(effectiveVotes({text:true,media:true},parsePlatformPolicy({votes:false}))).toEqual({text:false,media:false});
  });
});