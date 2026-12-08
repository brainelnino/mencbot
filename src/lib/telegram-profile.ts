export type Gender = "f" | "m";
export const GENDER_EMOJI: Record<Gender, string> = { f: "🟢", m: "🔴" };


export const MAX_GENDER_CHANGES = 2;

/** Jinsia ya sasa na idadi ya marekebisho yaliyokwisha fanywa. */

export const GENDER_QUESTION = "👋 Swali moja tu kabla ya kuanza:\n\n🟢 Mwanamke\n🔴 Mwanaume\n\nBonyeza chaguo lako. Rangi hiyo itaonekana kando ya namba yako. Ukikosea, unaweza kusahihisha baadaye kwenye /menu → Jinsia (mara 2 tu).";
export const genderKeyboard = { inline_keyboard: [[{ text: "🟢 Mwanamke", callback_data: "g:f" }, { text: "🔴 Mwanaume", callback_data: "g:m" }]] };


export function labelWithNick(label: string, ref: unknown) {
  const r = ref as { nick?: unknown; g?: unknown } | null;
  const g = r?.g === "f" || r?.g === "m" ? GENDER_EMOJI[r.g] : "";
  const n = typeof r?.nick === "string" && r.nick ? ` · ${r.nick}` : "";
  return `${g}${label}${n}`;
}

export const NICK_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]{1,19}$/u;


export const menuKeyboard = (silent: boolean) => ({
  inline_keyboard: [
    [{ text: "🆔 Mimi", callback_data: "m:me" }, { text: "✏️ Jina", callback_data: "m:name" }],
    [{ text: "🔐 Ruhusa", callback_data: "m:perm" }, { text: silent ? "🔕 Kimya ✅" : "🔔 Kimya", callback_data: "m:quiet" }],
    [{ text: "📜 Historia", callback_data: "m:hist" }, { text: "🔎 Tafuta", callback_data: "m:search" }],
    [{ text: "⚧ Jinsia", callback_data: "m:gender" }],
  ],
});

