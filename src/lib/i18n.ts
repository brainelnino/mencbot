// Kiswahili is primary. Add "en" with the same keys later.
export const sw = {
  tagline: "Jamii Salama. Mawazo Makubwa. Fursa Mpya.",
  nav: {
    overview: "Muhtasari",
    community: "Jamii",
    moderation: "Udhibiti",
    members: "Wanachama",
    admins: "Wasimamizi",
    brain: "Live Chat bot Brain",
    settings: "Mipangilio",
  },
  empty: "Hakuna data bado.",
  loading: "Inapakia…",
  error: "Hitilafu imetokea.",
  notConnected: "Haijaunganishwa bado",
  voteControls: { title: "Vitufe vya maoni ✅ / ❌", text: "Ujumbe wa maandishi", media: "Picha na faili", saved: "Mipangilio ya vitufe imehifadhiwa", disabled: "Vitufe vya maoni vimezimwa" },
  auth: { google: "Ingia kwa Google", owner: "Mmiliki mkuu", ownerOnly: "Dashibodi ya mmiliki mkuu pekee.", email: "Barua pepe", password: "Nenosiri", signin: "Ingia", signup: "Fungua akaunti", busy: "Subiri…", confirm: "Angalia barua pepe yako kuthibitisha akaunti.", failed: "Imeshindikana", toggleIn: "Una akaunti? Ingia", toggleUp: "Huna akaunti? Jisajili" },
  telegram: {
    welcome: (label: string) => `Karibu Live Chat bot 🇹🇿\n${label}`,
    welcomeBack: (label: string) => `Karibu tena 🇹🇿\n${label}`,
    startFirst: "Tuma /start kwanza.", textOnly: "Maandishi pekee kwa sasa.", exhausted: "Nafasi za usajili zimejaa kwa sasa.",
    adminMenu: (slot: number) => `Msimamizi ${slot}\n/zuia ID\n/rudisha ID`,
    adminDone: "Imekamilika.", noPermission: "Huna ruhusa.",
    blockedTerm: "⚠️ Ujumbe haujatumwa: haturuhusu maneno yasiofaa au matusi.",
  },
  assistants: { title: "Wasimamizi wa Telegram", label: "ID ya mwanachama", choose: "Chagua mwanachama…", slot: "Nafasi", appoint: "Teua", success: "Msimamizi ameteuliwa", active: "Hai", inactive: "Imezimwa", enable: "Washa", disable: "Zima", empty: "Hakuna wasimamizi wa Telegram bado." },
  office: {
    home: "👳🏾 <b>Ofisi ya Raisi</b>", report: "📊 Hali ya nchi", leaders: "🏛 Viongozi", appoint: "👤 Teua kiongozi", remove: "➖ Ondoa cheo", move: "🔄 Hamisha kiongozi", speech: "📣 Hotuba", back: "🏠 Menyu", cancel: "✖ Ghairi", confirm: "✅ Thibitisha", send: "📣 Tuma hotuba",
    chooseAppoint: "👤 Chagua nafasi ya kiongozi mpya", chooseRemove: "➖ Chagua nafasi ya kuondoa cheo", chooseFrom: "🔄 Chagua nafasi ya kiongozi wa kuhamisha", chooseTo: "🔄 Chagua nafasi mpya",
    idPrompt: (slot: number) => `👤 Nafasi ${slot}\nAndika ID ya mwanachama.`,
    speechPrompt: "📣 Andika hotuba yako.", speechPreview: "📣 HAKIKI HOTUBA",
    preview: "🔎 <b>Hakiki uamuzi</b>", invalidId: "⚠️ ID si sahihi. Weka namba au herufi moja ya utambulisho.", invalidSpeech: "⚠️ Hotuba iwe na herufi 2 hadi 3500.", denied: "🚫 Eneo hili ni kwa viongozi wa ofisi hii pekee.", unavailable: "Zana za ofisi hii bado hazijafunguliwa.", stale: "Chaguo hili halipatikani. Fungua menyu tena.", done: "✅ Imekamilika.", speechDone: "✅ Hotuba imetumwa.",
  },
  publicPrivacy: "Utambulisho wako halisi haufichuliwi.",
  publicEmpty: "Bado hakuna ujumbe uliochapishwa.",
} as const;

export const t = sw;

export const permissionLabels: Record<string, string> = {
  view_moderation_queue: "Kuona foleni ya udhibiti",
  review_images: "Kukagua picha",
  review_reports: "Kukagua ripoti",
  manage_blocked_terms: "Maneno yaliyozuiliwa",
  manage_link_rules: "Sheria za viungo na faragha",
  manage_rate_limits: "Viwango vya ujumbe",
  manage_restrictions: "Vizuizi vya muda",
  manage_members: "Kusimamia wanachama",
  view_statistics: "Takwimu za jamii",
  view_audit: "Kumbukumbu za ukaguzi",
  manage_admins: "Kusimamia wasimamizi",
  manage_settings: "Mipangilio ya mfumo",
};

export const platformGuide: Record<string, [string, string]> = {
  what: ["🤖 Bot inanisaidiaje?", "Bot yako inageuka kuwa <b>live chat ya siri</b>. Mwanachama akituma ujumbe au picha, inawafikia wanachama wote papo hapo — bila jina, username wala namba ya simu kuonekana. Inafaa kwa vikundi vya mada maalum: chuo, biashara, mtaa, michezo n.k."],
  ids: ["🔢 Kwa nini namba na herufi?", "Kila anayejiunga anapewa utambulisho: kwanza namba <b>10–99</b>, zikiisha herufi <b>A–Z</b>, kisha <b>100+</b>. Hii inalinda faragha ya kila mtu huku watu wakiweza kutambuana kwenye mazungumzo. Wewe muundaji unaonekana kama <b>Admin</b>. Namba ni tofauti kwa kila bot."],
  control: ["🛠 Ninaweza kudhibiti nini?", "Kupitia ⚙️ Bot yangu unaweza:\n• Kubadili ujumbe wa karibu\n• Kuruhusu/kuzuia picha, video, faili, sauti, link, namba za simu\n• Kuweka maneno yaliyokatazwa\n• Kuzuia au kurudisha mwanachama kwa utambulisho wake\n• Kuwasha/kuzima vitufe ✅/❌ kwenye maandishi au picha\n• Kuzima bot kwa muda au kubadili TOKEN"],
  votes: ["✅ Vitufe vya maoni", "Kwa chaguo-msingi vitufe ✅/❌ viko kwenye <b>picha pekee</b>. Ukitaka viwe kwenye maandishi pia, nenda ⚙️ Bot yangu → <b>Kura: maandishi</b>. Kura hazionyeshi nani amebofya."],
  privacy: ["🔒 Faragha", "Huoni data za bot za wengine, wala wao hawaoni zako. Hata wewe Admin huoni majina halisi ya wanachama — unaona utambulisho wao tu."],
};

export const platformFeedbackKinds = { idea: "💡 Pendekezo", problem: "⚠️ Changamoto", praise: "🌟 Pongezi" } as const;
export const platformFeedbackPrompt = "📨 Andika ripoti yako";

export const tenantText = {
  t0: 'Tuma /start kwanza.',
  t1: 'Tuma /start kwanza ili kujiunga.',
  t2: 'Admin',
  t3: '⬅️ Rudi',
  t4: '[Media]',
  t5: 'Hakuna ujumbe wa wazi uliopatikana.',
  t6: 'Tayari umechagua.',
  t7: '✅ Imehifadhiwa',
  t8: 'Nafasi za kusahihisha zimeisha.',
  t9: 'Jibu ujumbe wako kisha andika /futa.',
  t10: 'Unaweza kufuta ujumbe wako mwenyewe tu.',
  t11: '🗑 Ujumbe wako umefutwa kwa wote.',
  t12: 'halijawekwa',
  t13: '✏️ Weka',
  t14: '🗑 Ondoa',
  t15: '🗑 Jina limeondolewa',
  t16: '🟢 Mwanamke',
  t17: '🔴 Mwanaume',
  t18: '🔐 Ruhusa zako\n',
} as const;
