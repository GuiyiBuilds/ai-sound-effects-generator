// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  msgEmail:"Your email",msgText:"Describe the issue",msgSend:"Send message",msgWait:"Sending…",msgDone:"Message sent.",msgFail:"Could not send. Check your email and message, then retry.",
  mailLabel:"Your email",msgLabel:"Write your message",sendingMsg:"Sending…",sendMsg:"Send message",msgOk:"Message received.",contactFailure:"Could not send. Check your email and connection and retry.",
  scenes:"Soft rain on a tin roof, no thunder|Two wooden knocks at the door|Quick airy whoosh|Bright metal bell",sounds:"YouTube|Story|Podcast|Game",soundStorage:"Allow browser storage and check available space.",soundBad:"Describe a sound in English and enter 1–30 whole seconds.",soundBlocked:"Describe an original sound without voice cloning or music or film imitation.",soundQuota:"Daily limit reached. Come back tomorrow or replay your saved takes.",soundError:"Could not render audio. Close other tabs and retry.",promptSound:"Describe your sound",sceneLabel:"Scene",secs:"Duration (seconds)",loopSound:"Loop",loopYes:"On",loopNo:"Off",cancelSound:"Cancel",runSound:"Generate",undoSound:"Undo preset",savedSounds:"Saved takes",soundMethod:"Local procedural synthesis · 3 free sets per day · Noncommercial previews",soundBusy:"Generating take",ofFour:"of 4",soundEmpty:"Save a take to replay it here.",removeSound:"Remove",soundDone:"Four takes",samplesTitle:"Sample previews",soundUse:"Use sample",
  takeName:"Take",soundPlay:"Play",soundPause:"Pause",soundSeek:"Seek",soundSave:"Save on this device",soundDelete:"Delete",soundReuse:"Reuse settings",soundAudioError:"Playback failed. Try again or download WAV.",soundLoadError:"The MP3 encoder could not load. Check your connection and retry.",soundFileError:"Export failed. Try again or choose WAV.",soundExport:"Encoding…",soundRights:"Noncommercial preview",soundWav:"WAV",soundMp3:"MP3",soundThree:"3 passes",soundOnce:"1 pass",
  skipSound:"Skip to content",soundMenu:"Menu",soundBrand:"AI Sound Effects Generator", soundAbout:"About",soundContact:"Contact",
  // toolStart: "Start",
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
