- [x] Replace waiting-for-review replies with immediate private member broadcast and durable delivery tracking; live sends recorded.
- [x] Enable Google sign-in for the owner; restrict web administration to the owner in database permissions.
- [x] Let the owner appoint Telegram assistants by existing public ID into slots 1–9.
- [x] Test delivery, sign-in UI, and live Telegram configuration.
- [x] Owner confirmed successful appointment of member 10 into slot 1.
- [x] Exclude the sender from private message delivery; verified on a live message.
- [x] Link Telegram replies across recipient chats with safe original-message context; transactional database tests and automated tests passed.
- [x] Quote-format public sender identities; live delivery succeeded and automated tests passed.
- [x] Owner web access by PIN only (no account signup); wrong PIN rejected.
- [x] Block Telegram messages containing links or phone numbers (any country); tests pass.
- [x] Block Telegram messages containing owner-managed blocked terms (whole-word, case-insensitive); sender warned privately, tests pass.
- [x] Record Telegram reactions per member; anonymous counts edited onto the delivered message itself (no summary spam) and shown on the public web feed; webhook re-registered with message_reaction.
- [x] Fix assistant appointment: owner now picks a member from a dropdown of active IDs instead of typing, and the database returns specific errors (unknown ID, already an assistant, slot taken).

- [x] Leadership office bots: token management on web, Raisi office commands
- [x] Owner controls for vote buttons on text and media, persisted and enforced on broadcasts and callbacks; 16 automated tests passed, owner PIN flow saved and reloaded the setting successfully.
- [ ] Mbunge, Polisi, Mwenyekiti, Mjumbe/Mgambo office tools (next phases)
- [x] Fix unrecognized Raisi commands and replace command-only interaction with Telegram buttons, guided input, and previews; automated workflow tests pass.
- [x] Platform master bot (jukwaa) + community bots phase 1 built; tests pass.
- [ ] Verify new menu inside the real Raisi Telegram bot after publishing; external Telegram account interaction unavailable here.
- [ ] Owner sets master bot TOKEN and tests connecting a community bot in real Telegram.
- [x] Community bots: scoped replies, anonymous reactions, creator Admin identity and Telegram-only moderation controls; database tests passed and existing webhook subscriptions upgraded.
- [x] Image metadata: evidence-only provenance/date caption in spoiler, without private metadata; evidence and privacy tests passed.
- [ ] Verify new community reply/reaction and image captions in real Telegram; requires participating Telegram accounts and original image uploads.

- [ ] Complete photo-only defaults, master bot guide/feedback, owner platform statistics, suspension and global restrictions; verify permissions and flows.

- [x] Community menu, gender, nickname, private reply switch, calculator, silent mode and scoped history/search/delete; database/unit tests and preview pass.
- [ ] Verify community menu and private/public Reply with real Telegram accounts after publishing.
