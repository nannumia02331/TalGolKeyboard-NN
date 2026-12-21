/**
 * Enriches and rebuilds `public/db/banglish.db` with:
 *   1. All existing curated entries (freq >= 4500) preserved intact.
 *   2. A comprehensive curated modern/everyday Banglish pack (greetings, Islamic/cultural,
 *      Bangladesh districts & places, foods/fruits/spices, tech/apps/keyboard, education,
 *      office/business, health, transport, weather, family, emotions, numbers, days, months,
 *      conversational verb conjugations & compound chat phrases).
 *   3. Accurate, upgraded phonetic romanization + smart alternate Banglish spellings for
 *      virtually all valid Bengali words from `public/db/bengali.db` (~58k+ words), fixing
 *      old bugs (অ্যা -> oj, ্যা -> ja, ঙ্গ -> ngg, missing inherent 'o', missing খ/জ্ঞ variants).
 *
 * Schema preserved strictly for runtime compatibility:
 *   words(id, word, word_lower, skeleton, first_char, freq)
 *   idx_words_lower, idx_words_skel, idx_words_first
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DB_DIR = path.join(ROOT, 'public', 'db');
const BENGALI_DB_PATH = path.join(DB_DIR, 'bengali.db');
const BANGLISH_DB_PATH = path.join(DB_DIR, 'banglish.db');

/** Must match `normalizeBanglishKey` in `src/utils/banglishTransliterator.ts` exactly. */
function normalizeBanglishKey(raw) {
  return (raw || '')
    .toLowerCase()
    .replace(/bh/g, 'v')
    .replace(/ph/g, 'f')
    .replace(/sh/g, 's')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/chh/g, 'ch')
    .replace(/(.)\1+/g, '$1');
}

// =============================================================================
// Curated high-priority modern & conversational Banglish entries
// Format: [banglaWord, [primaryBanglish, ...altBanglish], freq]
// Frequencies sit cleanly below the top 224 seed words (4500..5000) when adding
// new phrases, and use 3200..4480 for everyday high-frequency vocabulary.
// =============================================================================
const CURATED_PACK = [
  // --- Greetings, politeness & chat phrases ---
  ['আসসালামুআলাইকুম', ['assalamualaikum', 'assalamualikum', 'asalamualaikum'], 4480],
  ['আসসালামু', ['assalamu', 'asalamu'], 4460],
  ['আলাইকুম', ['alaikum', 'alikum'], 4460],
  ['ওয়ালাইকুমআসসালাম', ['waalaikumsalam', 'walaikumsalam'], 4470],
  ['ওয়ালাইকুম', ['waalaikum', 'walaikum'], 4450],
  ['সালাম', ['salam', 'salaam'], 4440],
  ['আলহামদুলিল্লাহ', ['alhamdulillah', 'alhamdu'], 4475],
  ['ইনশাআল্লাহ', ['inshallah', 'inshaallah'], 4475],
  ['মাশাআল্লাহ', ['mashallah', 'mashaallah'], 4475],
  ['সুবহানাল্লাহ', ['subhanallah', 'subahanallah'], 4455],
  ['আস্তাগফিরুল্লাহ', ['astaghfirullah', 'astagfirullah'], 4420],
  ['বিসমিল্লাহ', ['bismillah'], 4450],
  ['জাযাকাল্লাহ', ['jazakallah', 'jajakallah'], 4410],
  ['আমিন', ['amin', 'ameen'], 4430],
  ['আল্লাহ', ['allah'], 4470],
  ['আল্লাহহাফেজ', ['allahhafez', 'allahhafiz'], 4445],
  ['খোদাহাফেজ', ['khudahafez', 'khodahafez'], 4445],
  ['খোদা', ['khoda', 'khuda'], 4410],
  ['হাফেজ', ['hafez', 'hafiz'], 4410],
  ['ঈদমোবারক', ['eidmubarak', 'idmobarok', 'eidmobarok'], 4460],
  ['ঈদ', ['eid', 'id'], 4440],
  ['মোবারক', ['mubarak', 'mobarok'], 4410],
  ['শুভরাত্রি', ['shuvoratri', 'subhoratri', 'shubhoratri'], 4450],
  ['শুভসকাল', ['shuvoshokal', 'subhosokal', 'shubhosokal', 'shuvosokal'], 4450],
  ['শুভদুপুর', ['shuvodupur', 'subhodupur'], 4410],
  ['শুভবিকাল', ['shuvobikal', 'subhobikal'], 4410],
  ['শুভসন্ধ্যা', ['shuvoshondha', 'subhosondha'], 4410],
  ['শুভনববর্ষ', ['shuvonoboborsho', 'subhonoboborsho'], 4420],
  ['শুভজন্মদিন', ['shuvojonomdin', 'shuvojomodin', 'shubhojonmodin'], 4425],
  ['শুভেচ্ছা', ['shuveccha', 'subheccha', 'shuvecha'], 4420],
  ['অভিনন্দন', ['abhinondon', 'obhinondon', 'ovhinondon', 'ovinondon'], 4410],
  ['নমস্কার', ['namaskar', 'nomoshkar', 'nomoskar'], 4415],
  ['প্রণাম', ['pranam', 'pronam'], 4370],
  ['ধন্যবাদ', ['dhonnobad', 'dhonyobad', 'dhanobad', 'tnx', 'thanks'], 4400],
  ['স্বাগতম', ['swagatam', 'shagotom', 'sagotom'], 4390],
  ['দুঃখিত', ['dukkhito', 'dukhito', 'sorry'], 4390],
  ['ক্ষমা', ['khoma', 'kshoma'], 4380],
  ['প্লিজ', ['please', 'plz'], 4350],
  ['দয়া', ['doya', 'dawa'], 4340],

  // --- Everyday merged chat phrases ---
  ['কেমনআছো', ['kemonacho', 'kemonaso', 'kmnacho'], 4450],
  ['কেমনআছেন', ['kemonachen', 'kemonasen'], 4440],
  ['ভালোআছি', ['bhaloachi', 'valoachi', 'valoasi', 'bhaloasi'], 4450],
  ['ভালোআছো', ['bhaloacho', 'valoacho'], 4410],
  ['ভালোআছেন', ['bhaloachen', 'valoachen'], 4410],
  ['ভালোলাগে', ['bhalolage', 'valolage'], 4440],
  ['ভালোলাগছে', ['bhalolagche', 'valolagche'], 4420],
  ['ভালোবাসি', ['bhalobashi', 'valobashi', 'valobasi'], 4460],
  ['ভালোবাসা', ['bhalobasha', 'valobasha', 'valobasa'], 4460],
  ['ভালোথেকো', ['bhalotheko', 'valotheko'], 4400],
  ['ভালোথাকবেন', ['bhalothakben', 'valothakben'], 4400],
  ['ঠিকআছে', ['thikache', 'thikase', 'thikachhe'], 4465],
  ['ঠিকআছেন', ['thikachen', 'thikasen'], 4350],
  ['মনভালো', ['monbhalo', 'monvalo'], 4410],
  ['মনখারাপ', ['monkharap', 'monkarap'], 4415],
  ['কিঅবস্থা', ['kiobostha', 'kiobosta', 'kio'], 4420],
  ['কিকরো', ['kikoro', 'kikoro'], 4405],
  ['কিকরছো', ['kikorcho', 'kikorso'], 4420],
  ['কিকরছেন', ['kikorchen', 'kikorsen'], 4410],
  ['কিকরছিস', ['kikorchis'], 4340],
  ['কিখবর', ['kikhobor', 'kikhabar'], 4420],
  ['কোথায়আছো', ['kothayacho', 'kothaiacho', 'kothayaso'], 4415],
  ['কোথায়যাচ্ছো', ['kothayjaccho', 'kothaijaccho'], 4380],
  ['খাবারখেয়েছো', ['khabarkhecho', 'khabarkheyecho'], 4380],
  ['ভাতখেয়েছো', ['bhatkhecho', 'vatkhecho', 'bhatkheyecho'], 4390],
  ['কিছুনা', ['kichuna', 'kicchuna', 'kisu_na'], 4400],
  ['সমস্যানেই', ['somossanei', 'shomossanei', 'konosomosshana', 'konosomosana'], 4360],
  ['অনেকধন্যবাদ', ['onekdhonnobad', 'onekdhonyobad'], 4395],
  ['খুবভালো', ['khubvalo', 'khubbhalo'], 4410],
  ['অনেকভালো', ['onekvalo', 'onekbhalo'], 4400],
  ['খুবসুন্দর', ['khubsundor', 'khubshundor'], 4410],
  ['অনেকসুন্দর', ['oneksundor', 'onekshundor'], 4390],
  ['জানিনা', ['janina', 'janine'], 4420],
  ['পারবোনা', ['parbona', 'parbonaa'], 4400],
  ['পারিনা', ['parina', 'parine'], 4390],
  ['হবেনা', ['hobena', 'hobona'], 4400],
  ['হয়নি', ['hoyni', 'hoini'], 4410],
  ['করিনি', ['korini', 'koreni'], 4400],
  ['খাইনি', ['khaini'], 4400],
  ['যাইনি', ['jaini'], 4390],
  ['আসেনি', ['asheni', 'asini', 'aseni'], 4395],
  ['দেখিনি', ['dekhini'], 4385],
  ['শুনিনি', ['shunini', 'sunini'], 4380],
  ['বুঝিনি', ['bujhini', 'bujini'], 4385],
  ['চাইনা', ['chaina', 'chayna'], 4390],
  ['লাগবেনা', ['lagbena'], 4395],
  ['বলোনা', ['bolona'], 4380],
  ['যাবোনা', ['jabona'], 4385],
  ['খাবোনা', ['khabona'], 4385],
  ['করবোনা', ['korbona'], 4390],
  ['আসবোনা', ['asbona', 'ashbona'], 4380],
  ['ঘুমাবো', ['ghumabo', 'ghumaibo'], 4390],
  ['ঘুমিয়েছি', ['ghumiechi', 'ghumiyechi'], 4370],
  ['ঘুমাচ্ছো', ['ghumaccho', 'ghumacho'], 4360],
  ['তারাতারি', ['taratari', 'taaratari'], 4410],
  ['তাড়াতাড়ি', ['taratari', 'taratadi'], 4415],
  ['একসাথে', ['eksathe', 'ekshathe'], 4410],
  ['একদমঠিক', ['ekdomthik'], 4370],
  ['মনেপড়ে', ['monepore'], 4380],
  ['মনেহয়', ['monehoy', 'monehoi'], 4410],
  ['মনেআছে', ['moneache', 'monease'], 4390],
  ['মনেনাই', ['monenai', 'monenei'], 4385],
  ['সত্যিকথা', ['shottikotha', 'sottikotha'], 4370],
  ['হতেপারে', ['hotepare'], 4395],
  ['কোনসমস্যা', ['konosomossa'], 4350],
  ['কেননা', ['kenona'], 4370],
  ['যাইহোক', ['jaihok', 'jaihouk'], 4400],
  ['তবেতো', ['tobeto'], 4350],
  ['নাকী', ['naki'], 4410],
  ['তোমারজন্য', ['tomarjonno'], 4360],
  ['আমারজন্য', ['amarjonno'], 4360],

  // --- Core verbs & colloquial conjugations ---
  ['করছি', ['korchi', 'korsi', 'kortesi'], 4410],
  ['করছে', ['korche', 'korse', 'kortese'], 4410],
  ['করছো', ['korcho', 'korso', 'korteso'], 4400],
  ['করছেন', ['korchen', 'korsen'], 4390],
  ['করেছি', ['korechi', 'koresi'], 4405],
  ['করেছে', ['koreche', 'korese'], 4405],
  ['করেছো', ['korecho', 'koreso'], 4390],
  ['করেছেন', ['korechen', 'koresen'], 4385],
  ['করলাম', ['korlam'], 4395],
  ['করলো', ['korlo'], 4390],
  ['করলে', ['korle'], 4395],
  ['করবেন', ['korben'], 4400],
  ['করবো', ['korbo', 'kormu'], 4410],
  ['করো', ['koro'], 4415],
  ['করুন', ['korun'], 4400],
  ['যাচ্ছি', ['jacchi', 'jachi', 'jaitesi', 'jassi'], 4405],
  ['যাচ্ছে', ['jacche', 'jache', 'jaitese'], 4405],
  ['যাচ্ছো', ['jaccho', 'jacho', 'jaiteso'], 4395],
  ['গিয়েছি', ['giyechi', 'gechi', 'gesilam'], 4390],
  ['গিয়েছে', ['giyeche', 'geche', 'gese'], 4400],
  ['গেলাম', ['gelam', 'gelum'], 4395],
  ['গেলো', ['gelo'], 4390],
  ['গেলেন', ['gelen'], 4370],
  ['যাবো', ['jabo', 'jamu'], 4410],
  ['যাবে', ['jabe'], 4405],
  ['যাবেন', ['jaben'], 4390],
  ['আসছি', ['aschi', 'ashchi', 'astesi', 'assi'], 4405],
  ['আসছে', ['asche', 'ashche', 'astese'], 4405],
  ['আসছো', ['ascho', 'ashcho'], 4390],
  ['এসেছি', ['eshechi', 'esechi', 'aichi', 'ashi'], 4400],
  ['এসেছে', ['esheche', 'eseche', 'aise'], 4405],
  ['এসেছো', ['eshecho', 'esecho'], 4385],
  ['এলাম', ['elam', 'ashlam'], 4385],
  ['আসবো', ['asbo', 'ashbo', 'asmu'], 4405],
  ['আসবে', ['asbe', 'ashbe'], 4400],
  ['আসবেন', ['asben', 'ashben'], 4385],
  ['আসো', ['asho', 'aso'], 4410],
  ['আসেন', ['ashen', 'asen'], 4400],
  ['খাচ্ছি', ['khacchi', 'khachi', 'khaitesi', 'khassi'], 4405],
  ['খাচ্ছে', ['khacche', 'khache', 'khaitese'], 4400],
  ['খাচ্ছো', ['khaccho', 'khacho'], 4390],
  ['খেয়েছি', ['kheyechi', 'khechi', 'khaisi'], 4400],
  ['খেয়েছে', ['kheyeche', 'kheche', 'khaise'], 4395],
  ['খেয়েছো', ['kheyecho', 'khecho'], 4390],
  ['খেলাম', ['khelam'], 4385],
  ['খাবো', ['khabo', 'khamu'], 4405],
  ['বলছি', ['bolchi', 'bolsi', 'boltesi'], 4405],
  ['বলছে', ['bolche', 'bolse', 'boltese'], 4400],
  ['বলছো', ['bolcho', 'bolso'], 4390],
  ['বলেছি', ['bolechi', 'bolesi'], 4400],
  ['বলেছে', ['boleche', 'bolese'], 4400],
  ['বলেছো', ['bolecho', 'boleso'], 4385],
  ['বলেছেন', ['bolechen', 'bolesen'], 4380],
  ['বললাম', ['bollam'], 4395],
  ['বলবো', ['bolbo', 'bolmu'], 4400],
  ['বলবেন', ['bolben'], 4385],
  ['দেখছি', ['dekchi', 'dekhchi', 'dekhtesi'], 4400],
  ['দেখছে', ['dekche', 'dekhche', 'dekhtese'], 4395],
  ['দেখেছি', ['dekhechi', 'dekhsi'], 4400],
  ['দেখেছে', ['dekheche'], 4395],
  ['দেখেছো', ['dekhecho'], 4385],
  ['দেখলাম', ['dekhlam'], 4390],
  ['দেখবো', ['dekhbo', 'dekhmu'], 4395],
  ['দেখাবো', ['dekhabo'], 4380],
  ['দেখাও', ['dekhao'], 4390],
  ['দেখান', ['dekhan'], 4370],
  ['শুনছি', ['shunchi', 'sunchi', 'shuntesi'], 4390],
  ['শুনেছি', ['shunechi', 'sunechi'], 4390],
  ['শুনেছে', ['shuneche', 'suneche'], 4385],
  ['শুনলাম', ['shunlam', 'sunlam'], 4385],
  ['শুনবো', ['shunbo', 'sunbo'], 4380],
  ['শোনো', ['shono', 'sono'], 4395],
  ['পড়ছি', ['porchi', 'porsi', 'portesi'], 4390],
  ['পড়েছি', ['porechi', 'poresi'], 4390],
  ['পড়বো', ['porbo'], 4390],
  ['লিখছি', ['likhchi', 'likhsi', 'likhtesi'], 4395],
  ['লিখেছি', ['likhechi', 'likhesi'], 4395],
  ['লিখবো', ['likhbo'], 4390],
  ['লিখো', ['likho'], 4385],
  ['লিখুন', ['likhun'], 4390],
  ['দিচ্ছি', ['dicchi', 'dichi', 'ditesi'], 4395],
  ['দিচ্ছে', ['dicche', 'diche'], 4390],
  ['দিয়েছি', ['diyechi', 'diechi', 'disi'], 4395],
  ['দিয়েছে', ['diyeche', 'dieche', 'dise'], 4395],
  ['দিয়েছো', ['diyecho', 'diecho'], 4380],
  ['দিলাম', ['dilam'], 4395],
  ['দিবো', ['dibo', 'debo', 'dimu'], 4400],
  ['দিবে', ['dibe', 'debe'], 4395],
  ['দিও', ['dio'], 4395],
  ['দাও', ['dao'], 4405],
  ['দিন', ['din'], 4400],
  ['নিচ্ছি', ['nicchi', 'nichi', 'nitesi'], 4390],
  ['নিয়েছি', ['niyechi', 'niechi', 'nisi'], 4390],
  ['নিয়েছে', ['niyeche', 'nieche', 'nise'], 4390],
  ['নিলাম', ['nilam'], 4390],
  ['নিবো', ['nibo', 'nebo', 'nimu'], 4395],
  ['নাও', ['nao'], 4400],
  ['নিন', ['nin', 'nen'], 4390],
  ['পেয়েছি', ['peyechi', 'pechi', 'paisi'], 4395],
  ['পেয়েছে', ['peyeche', 'peche', 'paise'], 4395],
  ['পেলাম', ['pelam', 'pailam'], 4390],
  ['পাবো', ['pabo', 'pamu'], 4395],
  ['পাঠাও', ['pathao'], 4395],
  ['পাঠান', ['pathan'], 4380],
  ['পাঠাচ্ছি', ['pathacchi', 'pathachi'], 4380],
  ['পাঠিয়েছি', ['pathiyechi', 'pathiechi', 'pathaisi'], 4390],
  ['পাঠিয়েছে', ['pathiyeche', 'pathieche'], 4385],
  ['পাঠাবো', ['pathabo'], 4385],
  ['পাঠালাম', ['pathalam'], 4385],
  ['রাখো', ['rakho'], 4390],
  ['রাখেন', ['rakhen'], 4375],
  ['রাখবো', ['rakhbo'], 4385],
  ['রেখেছি', ['rekhechi'], 4380],
  ['ধরো', ['dhoro'], 4385],
  ['ধরেন', ['dhoren'], 4370],
  ['ধরেছি', ['dhorechi'], 4375],
  ['ফেলো', ['felo'], 4375],
  ['ফেলেছি', ['felechi'], 4375],
  ['থাকো', ['thako'], 4395],
  ['থাকেন', ['thaken'], 4385],
  ['থাকি', ['thaki'], 4395],
  ['থাকবো', ['thakbo'], 4395],
  ['থাকবে', ['thakbe'], 4395],
  ['থাকবেন', ['thakben'], 4380],
  ['ছিলাম', ['chilam'], 4405],
  ['ছিলে', ['chile'], 4390],
  ['ছিলেন', ['chilen'], 4390],
  ['ছিলো', ['chilo'], 4410],
  ['আসবো', ['ashbo', 'asbo'], 4400],
  ['বুঝতে', ['bujhte', 'bujte'], 4400],
  ['বুঝেছি', ['bujhechi', 'bujhsi'], 4400],
  ['বুঝেছে', ['bujheche'], 4385],
  ['বুঝলাম', ['bujhlam'], 4390],
  ['বুঝি', ['bujhi', 'buji'], 4400],
  ['বুঝো', ['bujho', 'bujo', 'bojho'], 4390],
  ['বুঝেন', ['bujhen', 'bojen'], 4380],
  ['পারবো', ['parbo', 'parmu'], 4405],
  ['পারবে', ['parbe'], 4400],
  ['পারবেন', ['parben'], 4385],
  ['পারছি', ['parchi', 'parsi'], 4395],
  ['পেরেছি', ['perechi', 'parsi'], 4390],
  ['হাসছি', ['haschi', 'hashchi'], 4360],
  ['কাঁদছি', ['kandchi', 'kadchi'], 4350],
  ['খেলছি', ['khelchi', 'khelsi'], 4380],
  ['খেলবো', ['khelbo'], 4385],
  ['শিখছি', ['shikhchi', 'sikhchi'], 4375],
  ['শিখেছি', ['shikhechi', 'sikhechi'], 4375],
  ['শিখবো', ['shikhbo', 'sikhbo'], 4375],
  ['বানাচ্ছি', ['banacchi', 'banachi'], 4370],
  ['বানিয়েছি', ['baniyechi', 'baniechi'], 4375],
  ['বানাবো', ['banabo'], 4375],
  ['বানাও', ['banao'], 4380],
  ['খুঁজছি', ['khujchi', 'khujtesi'], 4370],
  ['খুলছি', ['khulchi'], 4365],
  ['খুলুন', ['khulun'], 4375],
  ['খুলো', ['khulo'], 4375],
  ['কিনবো', ['kinbo'], 4380],
  ['কিনেছি', ['kinechi', 'kinsi'], 4380],
  ['কিনতে', ['kinte'], 4390],
  ['ঘুরতে', ['ghurte'], 4385],
  ['ঘুরছি', ['ghurchi'], 4365],
  ['ডাকছি', ['dakchi'], 4365],
  ['ডাকো', ['dako'], 4375],
  ['ডাকেন', ['daken'], 4365],
  ['থামো', ['thamo'], 4380],
  ['থামুন', ['thamun'], 4380],
  ['বসো', ['bosho', 'boso'], 4385],
  ['বসুন', ['boshun', 'bosun'], 4380],
  ['ওঠো', ['otho', 'utho'], 4380],
  ['উঠুন', ['uthun'], 4370],
  ['চলছি', ['cholchi'], 4375],
  ['চলেছি', ['cholechi'], 4365],
  ['চলেছে', ['choleche'], 4380],
  ['চলছে', ['cholche', 'cholse'], 4395],
  ['চলবে', ['cholbe'], 4395],
  ['চলো', ['cholo'], 4410],
  ['চলেন', ['cholen'], 4385],
  ['লাগছে', ['lagche', 'lagse', 'lagteshe'], 4400],
  ['লাগবে', ['lagbe'], 4410],
  ['লাগলো', ['laglo'], 4390],
  ['লাগে', ['lage'], 4405],
  ['হচ্ছে', ['hocche', 'hoche', 'hoitese'], 4410],
  ['হয়েছে', ['hoyeche', 'hoiche', 'hoise'], 4415],
  ['হয়েছি', ['hoyechi', 'hoichi'], 4390],
  ['হয়েছিল', ['hoyechilo', 'hoichilo'], 4390],
  ['হবে', ['hobe'], 4420],
  ['হয়', ['hoy', 'hoi'], 4420],
  ['হয়ে', ['hoye', 'hoie'], 4415],
  ['যেন', ['jeno', 'jano'], 4395],
  ['কারণ', ['karon', 'karone'], 4400],
  ['আসলে', ['ashole', 'asole'], 4400],
  ['সত্যি', ['shotti', 'sotti', 'shotyi'], 4405],
  ['মিথ্যা', ['mittha', 'mithya', 'mitha'], 4390],
  ['অবশ্যই', ['oboshshoi', 'obosshoi', 'oboshoy', 'obosshoy'], 4400],
  ['নিশ্চয়', ['nishchoy', 'nischoy', 'nishchoi'], 4390],
  ['হয়তো', ['hoyto', 'hoito'], 4400],
  ['সম্ভব', ['shombhob', 'sombhob'], 4395],
  ['অসম্ভব', ['oshombhob', 'osombhob'], 4390],
  ['প্রয়োজন', ['proyojon', 'projon'], 4395],
  ['দরকার', ['dorkar'], 4410],
  ['অপেক্ষা', ['opekkha', 'opekha', 'opeksha'], 4385],
  ['তাড়াতাড়ি', ['taratari', 'joldi', 'jaldi'], 4400],
  ['এখনি', ['ekhoni', 'ekhonoi'], 4400],
  ['সবসময়', ['shobshomoy', 'sobsomoy'], 4400],
  ['মাঝেমাঝে', ['majhemajhe', 'majemaje'], 4380],
  ['কখনো', ['kokhono', 'kokhn'], 4395],
  ['কেমনে', ['kemne'], 4395],
  ['কিভাবে', ['kivabe', 'kibhabe'], 4410],
  ['কোথায়', ['kothay', 'kothai'], 4415],
  ['কবে', ['kobe'], 4405],
  ['কত', ['koto'], 4410],
  ['কোনটা', ['konta'], 4400],
  ['কোনগুলো', ['kongulo'], 4370],
  ['যেগুলো', ['jegulo'], 4375],
  ['সেগুলো', ['segulo', 'shegulo'], 4375],
  ['এগুলো', ['egulo', 'egula'], 4385],
  ['ওগুলো', ['ogulo', 'ogula'], 4380],
  ['এটা', ['eta', 'eita'], 4415],
  ['ওটা', ['ota', 'oita'], 4410],
  ['সেটা', ['sheta', 'seta'], 4410],
  ['যেটা', ['jeta'], 4400],
  ['এইটা', ['eita'], 4400],
  ['ওইটা', ['oita'], 4395],
  ['একটা', ['ekta'], 4420],
  ['একটি', ['ekti'], 4415],
  ['দুইটা', ['duita', 'duta'], 4400],
  ['তিনটা', ['tinta'], 4390],
  ['অন্য', ['onno', 'onyo'], 4395],
  ['নিজে', ['nije'], 4405],
  ['নিজের', ['nijer'], 4410],
  ['নিজেরা', ['nijera'], 4380],
  ['সবচেয়ে', ['shobcheye', 'sobcheye', 'sobche'], 4395],
  ['শুধু', ['shudhu', 'sudhu'], 4410],
  ['মাত্র', ['matro'], 4395],
  ['প্রায়', ['pray', 'prai'], 4395],
  ['অল্প', ['olpo'], 4395],
  ['খালি', ['khali'], 4395],
  ['পুরো', ['puro', 'pura'], 4400],
  ['পুরাপুরি', ['purapuri', 'puropuri'], 4380],

  // --- Family, relationships, slang & youth expressions ---
  ['ভাইয়া', ['bhaiya', 'vaiya', 'bhaya', 'vaya'], 4420],
  ['ভাই', ['bhai', 'vai'], 4430],
  ['আপু', ['apu', 'api'], 4420],
  ['ভাবী', ['bhabi', 'vabi', 'bhavi'], 4400],
  ['দোস্ত', ['dost', 'dosto'], 4405],
  ['বন্ধু', ['bondhu', 'bondu'], 4420],
  ['বান্ধবী', ['bandhobi', 'bandobi'], 4385],
  ['বাবা', ['baba', 'abba', 'abbu'], 4420],
  ['মা', ['ma', 'maa', 'amma', 'ammu'], 4425],
  ['আব্বু', ['abbu', 'abba'], 4415],
  ['আম্মু', ['ammu', 'amma'], 4415],
  ['দাদা', ['dada'], 4400],
  ['দাদী', ['dadi'], 4390],
  ['দাদু', ['dadu'], 4385],
  ['নানা', ['nana'], 4390],
  ['নানী', ['nani'], 4390],
  ['চাচা', ['chacha'], 4395],
  ['চাচী', ['chachi'], 4385],
  ['কাকা', ['kaka', 'kaku'], 4390],
  ['কাকী', ['kaki'], 4380],
  ['মামা', ['mama'], 4410],
  ['মামী', ['mami'], 4385],
  ['খালা', ['khala'], 4395],
  ['খালু', ['khalu'], 4385],
  ['ফুফু', ['fufu', 'phuphu'], 4390],
  ['ফুফা', ['fufa', 'phupha'], 4380],
  ['জামাই', ['jamai'], 4390],
  ['বউ', ['bou', 'bow'], 4400],
  ['বর', ['bor'], 4380],
  ['কনে', ['kone'], 4370],
  ['বিয়ে', ['biye', 'bie', 'bia'], 4410],
  ['দাওয়াত', ['dawat', 'daoyat'], 4395],
  ['শ্বশুর', ['shoshur', 'soshur'], 4365],
  ['শাশুড়ি', ['shashuri', 'sashuri'], 4365],
  ['ভাতিজা', ['bhatija', 'vatija'], 4360],
  ['ভাতিজী', ['bhatiji', 'vatiji'], 4360],
  ['ভাগ্নে', ['bhagne', 'vagne'], 4360],
  ['ভাগ্নী', ['bhagni', 'vagni'], 4360],
  ['জান', ['jaan', 'jan'], 4400],
  ['সোনা', ['shona', 'sona'], 4405],
  ['কলিজা', ['kolija'], 4395],
  ['বাবু', ['babu'], 4400],
  ['পাখি', ['pakhi'], 4395],
  ['ছেলে', ['chele', 'chhele', 'pola'], 4410],
  ['মেয়ে', ['meye', 'maiya'], 4410],
  ['জোস', ['joss', 'josh'], 4395],
  ['অস্থির', ['osthir'], 4385],
  ['সেরা', ['sera', 'shera'], 4395],
  ['দারুণ', ['darun'], 4405],
  ['ফাটাফাটি', ['fatafati', 'phataphati'], 4385],
  ['চমৎকার', ['chomotkar', 'chamatkar'], 4390],
  ['অসাধারণ', ['oshadharon', 'osadharon'], 4400],
  ['আড্ডা', ['adda'], 4395],
  ['ঝামেলা', ['jhamela'], 4395],
  ['প্যারা', ['pera', 'para'], 4385],
  ['মজা', ['moja', 'maja'], 4405],
  ['মাস্তি', ['masti', 'mosti'], 4370],
  ['ফালতু', ['faltu', 'phaltu'], 4385],
  ['বেকার', ['bekar'], 4380],
  ['বাজে', ['baje'], 4385],
  ['বোকা', ['boka'], 4385],
  ['পাগল', ['pagol', 'pagla'], 4395],
  ['চালাক', ['chalak'], 4380],
  ['ভুল', ['bhul', 'vul'], 4405],
  ['সাজগোজ', ['sajgoj', 'shajgoj'], 4360],
  ['খুশি', ['khushi', 'khusi'], 4410],
  ['আনন্দ', ['anondo', 'ananda'], 4395],
  ['কষ্ট', ['kosto', 'koshto'], 4405],
  ['দুঃখ', ['dukkho', 'dukho'], 4400],
  ['রাগ', ['rag', 'raag', 'gussa'], 4400],
  ['ভয়', ['bhoy', 'voy'], 4400],
  ['লজ্জা', ['lojja', 'shorm'], 4390],
  ['আবেগ', ['abeg'], 4375],
  ['মায়া', ['maya'], 4395],
  ['আদর', ['ador'], 4395],
  ['বিশ্বাস', ['bishwas', 'bissash', 'bissas'], 4405],
  ['সন্দেহ', ['shondeho', 'sondeho'], 4380],
  ['চিন্তা', ['chinta'], 4405],
  ['ভাবনা', ['bhabna', 'vabna'], 4390],
  ['স্বপ্ন', ['shopno', 'swapno'], 4405],
  ['আশা', ['asha', 'asa'], 4400],
  ['ইচ্ছা', ['iccha', 'ichha', 'icha'], 4400],
  ['শক্তি', ['shokti', 'shakti'], 4390],
  ['সাহস', ['sahosh', 'sahos'], 4390],
  ['শান্তি', ['shanti', 'santi'], 4400],
  ['সুখ', ['sukh', 'shukh'], 4395],
  ['সুখী', ['sukhi', 'shukhi'], 4390],
  ['দোয়া', ['doa', 'dua', 'duaa', 'duya'], 4410],
  ['আশীর্বাদ', ['ashirbad', 'asirbad'], 4375],

  // --- Islamic, Hindu, Christian, Buddhist & Festival terms ---
  ['নামাজ', ['namaj', 'namaz', 'salat'], 4425],
  ['রোজা', ['roja', 'roza'], 4415],
  ['রমজান', ['romjan', 'ramadan', 'ramjan'], 4415],
  ['সেহরি', ['seheri', 'sehri'], 4390],
  ['ইফতার', ['iftar', 'ephtar'], 4400],
  ['তারাবি', ['tarabi', 'tarawi'], 4380],
  ['জুমা', ['jumma', 'jummah', 'juma'], 4405],
  ['ফজর', ['fojor', 'fajr'], 4385],
  ['যোহর', ['johor', 'zohr', 'dhuhr'], 4380],
  ['আসর', ['asor', 'asr'], 4380],
  ['মাগরিব', ['magrib', 'maghrib'], 4385],
  ['এশা', ['esha', 'isha'], 4380],
  ['তাহাজ্জুদ', ['tahajjud'], 4370],
  ['কোরআন', ['quran', 'koran', 'kuran'], 4415],
  ['হাদিস', ['hadis', 'hadith'], 4395],
  ['সুন্নত', ['sunnat', 'sunnah'], 4385],
  ['ফরজ', ['foroj', 'faraj', 'farz'], 4380],
  ['ওয়াজিব', ['wajib', 'oyajib'], 4360],
  ['অজু', ['oju', 'ozu', 'wudu'], 4390],
  ['আজান', ['azan', 'ajan'], 4400],
  ['ইমাম', ['imam'], 4390],
  ['মসজিদ', ['mosjid', 'masjid'], 4415],
  ['মাদ্রাসা', ['madrasa', 'madrasha', 'madrasah'], 4400],
  ['হজ্জ', ['hajj', 'hojj', 'hoj'], 4390],
  ['ওমরাহ', ['umrah', 'omrah'], 4380],
  ['যাকাত', ['jakat', 'zakat'], 4395],
  ['ফিতরা', ['fitra', 'fitora'], 4370],
  ['সদকা', ['sadaka', 'sodka'], 4365],
  ['কোরবানি', ['kurbani', 'qurbani', 'korbani'], 4400],
  ['শবেবরাত', ['shobeborat', 'sobeborat'], 4375],
  ['শবেকদর', ['shobekodor', 'sobekodor'], 4375],
  ['মিলাদ', ['milad'], 4370],
  ['মোনাজাত', ['monajat', 'munajat'], 4385],
  ['ওয়াজ', ['waz', 'oyaj'], 4380],
  ['তাবলীগ', ['tablig', 'tabligh'], 4360],
  ['জান্নাত', ['jannat'], 4395],
  ['জাহান্নাম', ['jahannam'], 4380],
  ['গুনাহ', ['gunah', 'guna'], 4385],
  ['সওয়াব', ['soab', 'sawab', 'soyab'], 4380],
  ['রহমত', ['rohmat', 'rahmat'], 4385],
  ['বরকত', ['borkot', 'barkat'], 4385],
  ['মাগফিরাত', ['magfirat'], 4365],
  ['শোকর', ['shokor', 'shukriya'], 4370],
  ['সবর', ['sobor', 'sabr'], 4380],
  ['তওবা', ['toba', 'tawba', 'taoba'], 4380],
  ['ঈমান', ['iman', 'eiman'], 4395],
  ['ইসলাম', ['islam'], 4410],
  ['মুসলিম', ['muslim'], 4405],
  ['মুসলমান', ['musolman'], 4390],
  ['মুমিন', ['mumin'], 4375],
  ['মাওলানা', ['maulana', 'moulana'], 4375],
  ['মুফতি', ['mufti'], 4365],
  ['নবী', ['nobi', 'nabi'], 4395],
  ['রাসূল', ['rasul', 'rosul'], 4395],
  ['সাহাবী', ['sahabi', 'sahaba'], 4370],
  ['ফেরেশতা', ['feresta', 'fereshta'], 4375],
  ['শয়তান', ['shoytan', 'soytan'], 4380],
  ['পূজা', ['puja', 'pooja'], 4400],
  ['দুর্গাপূজা', ['durgapuja'], 4380],
  ['কালীপূজা', ['kalipuja'], 4365],
  ['সরস্বতী', ['saraswati', 'sorosoti'], 4365],
  ['দীপাবলি', ['diwali', 'dipaboli'], 4365],
  ['হোলি', ['holi'], 4370],
  ['ভগবান', ['bhagaban', 'bhogoban', 'vogoban'], 4390],
  ['ঈশ্বর', ['ishwar', 'ishwor'], 4380],
  ['মন্দির', ['mandir', 'mondir'], 4395],
  ['গির্জা', ['girja', 'church'], 4370],
  ['প্যাগোডা', ['pagoda'], 4350],
  ['প্রার্থনা', ['prarthana', 'prathona'], 4380],
  ['প্রসাদ', ['prasad', 'prosad'], 4365],
  ['বৈশাখ', ['boishakh', 'baishakh', 'boisakh'], 4395],
  ['পহেলাবৈশাখ', ['pohelaboishakh', 'pahelabaishakh'], 4385],
  ['একুশে', ['ekushey', 'ekushe'], 4385],
  ['বিজয়', ['bijoy', 'bijoi'], 4395],
  ['স্বাধীনতা', ['shadhinota', 'sadhinota', 'swadhinota'], 4400],
  ['বড়দিন', ['borodin', 'christmas'], 4375],
  ['বুদ্ধপূর্ণিমা', ['buddhapurnima'], 4360],
  ['নবান্ন', ['nobanno'], 4365],

  // --- All 64 districts of Bangladesh + key places & rivers ---
  ['ঢাকা', ['dhaka', 'daka'], 4450],
  ['গাজীপুর', ['gazipur', 'gajipur'], 4380],
  ['নারায়ণগঞ্জ', ['narayanganj', 'narayangonj'], 4380],
  ['নরসিংদী', ['narsingdi', 'norshingdi'], 4365],
  ['মানিকগঞ্জ', ['manikganj', 'manikgonj'], 4365],
  ['মুন্সীগঞ্জ', ['munshiganj', 'munshigonj'], 4365],
  ['ফরিদপুর', ['faridpur', 'foridpur'], 4375],
  ['গোপালগঞ্জ', ['gopalganj', 'gopalgonj'], 4370],
  ['মাদারীপুর', ['madaripur'], 4365],
  ['রাজবাড়ী', ['rajbari'], 4365],
  ['শরীয়তপুর', ['shariatpur', 'shoriotpur'], 4365],
  ['কিশোরগঞ্জ', ['kishoreganj', 'kishorgonj'], 4370],
  ['টাঙ্গাইল', ['tangail'], 4375],
  ['চট্টগ্রাম', ['chattogram', 'chittagong', 'ctg'], 4430],
  ['কক্সবাজার', ['coxsbazar', 'coxbazar', 'koxbazar'], 4400],
  ['রাঙ্গামাটি', ['rangamati'], 4375],
  ['বান্দরবান', ['bandarban', 'bandorban'], 4375],
  ['খাগড়াছড়ি', ['khagrachari', 'khagrachori'], 4365],
  ['ফেনী', ['feni', 'pheni'], 4375],
  ['নোয়াখালী', ['noakhali'], 4380],
  ['লক্ষ্মীপুর', ['lakshmipur', 'luxmipur', 'lokkhipur'], 4365],
  ['কুমিল্লা', ['cumilla', 'comilla'], 4395],
  ['ব্রাহ্মণবাড়িয়া', ['brahmanbaria', 'bbaria'], 4375],
  ['চাঁদপুর', ['chandpur'], 4375],
  ['রাজশাহী', ['rajshahi', 'rajsahi'], 4415],
  ['বগুড়া', ['bogura', 'bogra'], 4385],
  ['জয়পুরহাট', ['joypurhat', 'joipurhat'], 4365],
  ['নওগাঁ', ['naogaon'], 4370],
  ['নাটোর', ['natore', 'nator'], 4370],
  ['চাঁপাইনবাবগঞ্জ', ['chapainawabganj', 'nawabganj'], 4365],
  ['পাবনা', ['pabna'], 4375],
  ['সিরাজগঞ্জ', ['sirajganj', 'sirajgonj'], 4370],
  ['খুলনা', ['khulna'], 4410],
  ['বাগেরহাট', ['bagerhat'], 4370],
  ['সাতক্ষীরা', ['satkhira'], 4370],
  ['যশোর', ['jashore', 'jessore', 'jossore'], 4385],
  ['ঝিনাইদহ', ['jhenaidah', 'jhenaidoho'], 4365],
  ['মাগুরা', ['magura'], 4365],
  ['নড়াইল', ['narail', 'norail'], 4365],
  ['কুষ্টিয়া', ['kushtia', 'kustia'], 4380],
  ['চুয়াডাঙ্গা', ['chuadanga'], 4365],
  ['মেহেরপুর', ['meherpur'], 4365],
  ['বরিশাল', ['barishal', 'barisal', 'borishal'], 4405],
  ['বরগুনা', ['barguna', 'borguna'], 4365],
  ['ভোলা', ['bhola', 'vola'], 4370],
  ['ঝালকাঠি', ['jhalokati', 'jhalokathi'], 4365],
  ['পটুয়াখালী', ['patuakhali'], 4370],
  ['পিরোজপুর', ['pirojpur'], 4365],
  ['সিলেট', ['sylhet', 'silet'], 4415],
  ['হবিগঞ্জ', ['habiganj', 'hobigonj'], 4370],
  ['মৌলভীবাজার', ['moulvibazar', 'moulovibazar'], 4370],
  ['সুনামগঞ্জ', ['sunamganj', 'sunamgonj'], 4370],
  ['রংপুর', ['rangpur', 'rongpur'], 4405],
  ['দিনাজপুর', ['dinajpur'], 4380],
  ['গাইবান্ধা', ['gaibandha', 'gaibanda'], 4410],
  ['কুড়িগ্রাম', ['kurigram'], 4370],
  ['লালমনিরহাট', ['lalmonirhat'], 4365],
  ['নীলফামারী', ['nilphamari'], 4365],
  ['পঞ্চগড়', ['panchagarh', 'ponchogor'], 4365],
  ['ঠাকুরগাঁও', ['thakurgaon'], 4365],
  ['ময়মনসিংহ', ['mymensingh', 'moymonshingho'], 4400],
  ['জামালপুর', ['jamalpur'], 4370],
  ['নেত্রকোনা', ['netrokona'], 4365],
  ['শেরপুর', ['sherpur'], 4370],
  ['মিরপুর', ['mirpur'], 4380],
  ['উত্তরা', ['uttara', 'uttora'], 4380],
  ['ধানমন্ডি', ['dhanmondi'], 4375],
  ['গুলশান', ['gulshan'], 4375],
  ['বনানী', ['banani'], 4370],
  ['মতিঝিল', ['motijheel', 'motijhil'], 4370],
  ['মোহাম্মদপুর', ['mohammadpur'], 4370],
  ['যাত্রাবাড়ী', ['jatrabari'], 4365],
  ['সাভার', ['savar', 'sabhar'], 4375],
  ['টঙ্গী', ['tongi'], 4370],
  ['শ্রীমঙ্গল', ['sreemangal', 'srimongol'], 4370],
  ['সাজেক', ['sajek'], 4370],
  ['কুয়াকাটা', ['kuakata'], 4375],
  ['সুন্দরবন', ['sundarban', 'sundarbans', 'shundorbon'], 4385],
  ['সেন্টমার্টিন', ['saintmartin', 'sentmartin'], 4370],
  ['জাফলং', ['jaflong'], 4370],
  ['রাতারগুল', ['ratargul'], 4360],
  ['মহাস্থানগড়', ['mahasthangarh'], 4360],
  ['পাহাড়পুর', ['paharpur'], 4360],
  ['সোনারগাঁও', ['sonargaon'], 4365],
  ['লালবাগ', ['lalbagh', 'lalbag'], 4365],
  ['পদ্মা', ['padma', 'podma'], 4385],
  ['যমুনা', ['jamuna', 'jomuna'], 4380],
  ['মেঘনা', ['meghna'], 4375],
  ['ব্রহ্মপুত্র', ['brahmaputra'], 4370],
  ['তিস্তা', ['teesta', 'tista'], 4365],
  ['বুড়িগঙ্গা', ['buriganga', 'burigonga'], 4370],
  ['কলকাতা', ['kolkata', 'calcutta'], 4395],
  ['ভারত', ['india', 'bharat', 'bharot'], 4395],
  ['পাকিস্তান', ['pakistan'], 4380],
  ['নেপাল', ['nepal'], 4370],
  ['ভুটান', ['bhutan'], 4365],
  ['শ্রীলঙ্কা', ['srilanka'], 4365],
  ['মালদ্বীপ', ['maldives', 'maldip'], 4360],
  ['সৌদিআরব', ['saudiarab', 'saudi'], 4375],
  ['দুবাই', ['dubai'], 4385],
  ['কাতার', ['qatar', 'katar'], 4375],
  ['মালয়েশিয়া', ['malaysia'], 4380],
  ['সিঙ্গাপুর', ['singapore'], 4375],
  ['লন্ডন', ['london'], 4380],
  ['আমেরিকা', ['america', 'usa'], 4390],
  ['কানাডা', ['canada'], 4375],
  ['অস্ট্রেলিয়া', ['australia'], 4375],
  ['জাপান', ['japan'], 4380],
  ['কোরিয়া', ['korea'], 4370],
  ['চীন', ['china', 'chin'], 4380],
  ['জার্মানি', ['germany'], 4370],
  ['ইতালি', ['italy'], 4370],
  ['ফ্রান্স', ['france'], 4370],

  // --- Food, fruits, vegetables, spices & drinks ---
  ['বরই', ['boroi', 'borai', 'kul'], 4400],
  ['আম', ['am', 'aam'], 4400],
  ['জাম', ['jam', 'jaam'], 4390],
  ['কাঁঠাল', ['kathal', 'kantal'], 4390],
  ['লিচু', ['lichu'], 4390],
  ['কলা', ['kola'], 4395],
  ['পেয়ারা', ['peyara', 'piyara'], 4385],
  ['নারিকেল', ['narikel', 'narkel'], 4385],
  ['ডাব', ['dab', 'daab'], 4385],
  ['আনারস', ['anarosh', 'anaros'], 4385],
  ['কমলা', ['komola'], 4390],
  ['মালটা', ['malta'], 4375],
  ['লেবু', ['lebu'], 4390],
  ['জাম্বুরা', ['jambura'], 4370],
  ['তেঁতুল', ['tetul'], 4380],
  ['আমড়া', ['amra'], 4370],
  ['আমলকী', ['amloki'], 4365],
  ['বেল', ['bel'], 4375],
  ['কদবেল', ['kodbel'], 4365],
  ['চালতা', ['chalta'], 4365],
  ['তাল', ['tal'], 4380],
  ['খেজুর', ['khejur'], 4385],
  ['সফেদা', ['sofeda', 'sofedha'], 4360],
  ['আতা', ['ata'], 4365],
  ['কামরাঙ্গা', ['kamranga'], 4365],
  ['জামরুল', ['jamrul'], 4365],
  ['লটকন', ['lotkon'], 4365],
  ['আপেল', ['apel', 'apple'], 4390],
  ['আঙ্গুর', ['angur'], 4385],
  ['তরমুজ', ['tormuj'], 4385],
  ['বাঙ্গি', ['bangi'], 4370],
  ['পেঁপে', ['pepe', 'papaya'], 4385],
  ['বিরিয়ানি', ['biryani', 'biriyani', 'biriani'], 4420],
  ['কাচ্চি', ['kacchi', 'kachi'], 4415],
  ['তেহারি', ['tehari', 'teheri'], 4395],
  ['পোলাও', ['polao', 'pulao'], 4405],
  ['খিচুড়ি', ['khichuri', 'khicuri'], 4410],
  ['পান্তা', ['panta'], 4385],
  ['ডাল', ['dal', 'daal'], 4405],
  ['মাছ', ['mach', 'maach'], 4410],
  ['ইলিশ', ['ilish', 'hilsha'], 4405],
  ['রুই', ['rui'], 4380],
  ['কাতলা', ['katla'], 4375],
  ['চিংড়ি', ['chingri', 'shrimp'], 4395],
  ['শুঁটকি', ['shutki', 'sutki'], 4385],
  ['মাংস', ['mangsho', 'mangso', 'goshto'], 4405],
  ['মুরগি', ['murgi', 'chicken'], 4405],
  ['গরু', ['goru', 'beef'], 4400],
  ['খাসি', ['khashi', 'khasi', 'mutton'], 4390],
  ['ডিম', ['dim', 'egg'], 4410],
  ['ভাজি', ['bhaji', 'vaji'], 4390],
  ['ভর্তা', ['bhorta', 'vorta'], 4405],
  ['তরকারি', ['torkari'], 4400],
  ['ঝোল', ['jhol'], 4380],
  ['কোর্মা', ['korma'], 4380],
  ['রোস্ট', ['roast', 'rost'], 4390],
  ['কাবাব', ['kabab', 'kebab'], 4390],
  ['হালিম', ['halim', 'haleem'], 4390],
  ['নিহারি', ['nihari'], 4375],
  ['রুটি', ['ruti', 'roti'], 4405],
  ['পরোটা', ['porota', 'paratha'], 4400],
  ['লুচি', ['luchi'], 4385],
  ['পুরি', ['puri'], 4385],
  ['নান', ['naan', 'nan'], 4380],
  ['মুড়ি', ['muri'], 4395],
  ['চিড়া', ['chira'], 4380],
  ['খই', ['khoi'], 4370],
  ['পিঠা', ['pitha'], 4400],
  ['ভাপা', ['bhapa', 'vapa'], 4370],
  ['চিতই', ['chitoi', 'chitai'], 4370],
  ['পাটিসাপটা', ['patishapta'], 4365],
  ['ফুচকা', ['fuchka', 'fuska', 'phuchka'], 4415],
  ['চটপটি', ['chotpoti'], 4405],
  ['ঝালমুড়ি', ['jhalmuri'], 4395],
  ['সিঙ্গারা', ['singara', 'shingara'], 4400],
  ['সমুচা', ['samosa', 'somosa', 'somucha'], 4395],
  ['পিঁয়াজু', ['piaju', 'peyaju'], 4385],
  ['বেগুনি', ['beguni'], 4385],
  ['মোমো', ['momo'], 4380],
  ['নুডুলস', ['noodles', 'nuduls'], 4390],
  ['পাস্তা', ['pasta'], 4375],
  ['বার্গার', ['burger'], 4395],
  ['পিজ্জা', ['pizza'], 4395],
  ['স্যান্ডউইচ', ['sandwich'], 4380],
  ['শাওয়ারমা', ['shawarma'], 4375],
  ['রোল', ['roll'], 4385],
  ['স্যুপ', ['soup'], 4375],
  ['সালাদ', ['salad'], 4380],
  ['আচার', ['achar'], 4390],
  ['চাটনি', ['chatni'], 4375],
  ['মিষ্টি', ['mishti', 'misti'], 4405],
  ['দই', ['doi'], 4400],
  ['রসগোল্লা', ['rosogolla', 'roshogolla', 'rashogolla'], 4395],
  ['চমচম', ['chomchom', 'chamcham'], 4380],
  ['কালোজাম', ['kalojam'], 4375],
  ['সন্দেশ', ['shondesh', 'sandesh', 'sondesh'], 4385],
  ['রসমালাই', ['rasmalai', 'roshmalai'], 4390],
  ['পায়েস', ['payesh', 'payes'], 4390],
  ['ফিরনি', ['firni', 'phirni'], 4380],
  ['সেমাই', ['shemai', 'semai'], 4390],
  ['হালুয়া', ['halua', 'halwa'], 4380],
  ['জিলাপি', ['jilapi', 'jalebi'], 4390],
  ['লাড্ডু', ['laddu'], 4380],
  ['পনির', ['paneer', 'ponir'], 4380],
  ['দুধ', ['dudh', 'milk'], 4405],
  ['কফি', ['coffee', 'kofi'], 4400],
  ['শরবত', ['shorbot', 'sarbat'], 4390],
  ['বোরহানি', ['borhani'], 4385],
  ['লাচ্ছি', ['lassi', 'lachchi'], 4385],
  ['জুস', ['juice', 'jus'], 4385],
  ['আলু', ['alu', 'aloo'], 4405],
  ['পেঁয়াজ', ['peyaj', 'piyaj', 'onion'], 4400],
  ['রসুন', ['roshun', 'rosun', 'garlic'], 4395],
  ['আদা', ['ada', 'ginger'], 4390],
  ['হলুদ', ['holud'], 4395],
  ['মরিচ', ['morich', 'moris'], 4400],
  ['কাঁচামরিচ', ['kanchamorich', 'kachamorich'], 4380],
  ['লবণ', ['lobon', 'noon', 'salt'], 4400],
  ['চিনি', ['chini', 'sugar'], 4400],
  ['গুড়', ['gur'], 4385],
  ['মধু', ['modhu', 'honey'], 4390],
  ['তেল', ['tel', 'oil'], 4400],
  ['সরিষা', ['shorisha', 'sorisha'], 4380],
  ['ঘি', ['ghee', 'ghi'], 4385],
  ['জিরা', ['jira'], 4380],
  ['ধনিয়া', ['dhonia', 'dhone'], 4380],
  ['এলাচ', ['elach'], 4375],
  ['দারুচিনি', ['daruchini'], 4375],
  ['লবঙ্গ', ['lobongo'], 4370],
  ['তেজপাতা', ['tejpata'], 4375],
  ['বেগুন', ['begun'], 4390],
  ['টমেটো', ['tomato', 'tometo'], 4395],
  ['শসা', ['shosha', 'sosa'], 4390],
  ['গাজর', ['gajor'], 4385],
  ['মুলা', ['mula'], 4380],
  ['বাঁধাকপি', ['badhakopi'], 4375],
  ['ফুলকপি', ['fulkopi', 'phulkopi'], 4380],
  ['পটল', ['potol'], 4380],
  ['লাউ', ['lau'], 4385],
  ['কুমড়া', ['kumra', 'mistikumra'], 4380],
  ['করলা', ['korola'], 4380],
  ['ঢেঁড়স', ['dherosh', 'dheros'], 4375],
  ['শিম', ['shim'], 4375],
  ['বরবটি', ['borboti'], 4370],
  ['কচু', ['kochu'], 4380],
  ['শাক', ['shak', 'sak'], 4385],
  ['চাল', ['chal', 'chaal'], 4400],
  ['আটা', ['ata'], 4390],
  ['ময়দা', ['moyda', 'moida'], 4385],
  ['সুজি', ['suji'], 4380],
  ['বেসন', ['beshon', 'beson'], 4380],

  // --- Tech, mobile, social media, keyboard & fintech ---
  ['ফেসবুক', ['facebook', 'fb'], 4430],
  ['হোয়াটসঅ্যাপ', ['whatsapp', 'wapp'], 4425],
  ['ইউটিউব', ['youtube', 'yt'], 4425],
  ['ইনস্টাগ্রাম', ['instagram', 'insta'], 4410],
  ['মেসেঞ্জার', ['messenger'], 4410],
  ['টিকটক', ['tiktok'], 4405],
  ['টেলিগ্রাম', ['telegram'], 4400],
  ['ইমো', ['imo'], 4400],
  ['টুইটার', ['twitter'], 4380],
  ['লিংকডইন', ['linkedin'], 4370],
  ['গুগল', ['google'], 4420],
  ['জিমেইল', ['gmail'], 4400],
  ['ক্রোম', ['chrome'], 4395],
  ['অ্যান্ড্রয়েড', ['android'], 4400],
  ['আইফোন', ['iphone'], 4395],
  ['স্যামসাং', ['samsung'], 4385],
  ['শাওমি', ['xiaomi', 'mi'], 4380],
  ['রেডমি', ['redmi'], 4380],
  ['রিয়েলমি', ['realme'], 4375],
  ['অপো', ['oppo'], 4375],
  ['ভিভো', ['vivo'], 4375],
  ['নোকিয়া', ['nokia'], 4375],
  ['ওয়ালটন', ['walton'], 4380],
  ['সিম্ফনি', ['symphony'], 4370],
  ['স্মার্টফোন', ['smartphone'], 4390],
  ['সিম', ['sim'], 4385],
  ['নেটওয়ার্ক', ['network'], 4400],
  ['ইন্টারনেট', ['internet', 'net'], 4420],
  ['ডাটা', ['data'], 4400],
  ['ওয়াইফাই', ['wifi'], 4415],
  ['হটস্পট', ['hotspot'], 4385],
  ['ব্লুটুথ', ['bluetooth'], 4395],
  ['লোকেশন', ['location'], 4395],
  ['ম্যাপ', ['map', 'maps'], 4390],
  ['অ্যাপ', ['app', 'apps'], 4415],
  ['সফটওয়্যার', ['software'], 4400],
  ['আপডেট', ['update'], 4405],
  ['ইনস্টল', ['install'], 4395],
  ['আনইনস্টল', ['uninstall'], 4375],
  ['ডাউনলোড', ['download'], 4410],
  ['আপলোড', ['upload'], 4395],
  ['লিংক', ['link'], 4400],
  ['ওয়েবসাইট', ['website', 'web'], 4400],
  ['ব্রাউজার', ['browser'], 4385],
  ['সার্চ', ['search'], 4395],
  ['লগইন', ['login'], 4390],
  ['লগআউট', ['logout'], 4375],
  ['অ্যাকাউন্ট', ['account', 'akaunt'], 4405],
  ['প্রোফাইল', ['profile'], 4400],
  ['পাসওয়ার্ড', ['password'], 4405],
  ['ওটিপি', ['otp'], 4390],
  ['পিন', ['pin'], 4385],
  ['কোড', ['code'], 4395],
  ['সেটিংস', ['settings', 'setting'], 4410],
  ['নোটিফিকেশন', ['notification'], 4395],
  ['মেসেজ', ['message', 'msg'], 4415],
  ['ইনবক্স', ['inbox'], 4395],
  ['চ্যাট', ['chat'], 4400],
  ['গ্রুপ', ['group'], 4400],
  ['পোস্ট', ['post'], 4405],
  ['লাইক', ['like'], 4405],
  ['কমেন্ট', ['comment'], 4405],
  ['শেয়ার', ['share'], 4405],
  ['সাবস্ক্রাইব', ['subscribe'], 4390],
  ['ফলো', ['follow'], 4390],
  ['ব্লক', ['block'], 4390],
  ['আনব্লক', ['unblock'], 4375],
  ['স্ট্যাটাস', ['status'], 4395],
  ['স্টোরি', ['story'], 4390],
  ['রিলস', ['reel', 'reels'], 4380],
  ['লাইভ', ['live'], 4400],
  ['ভিডিও', ['video'], 4420],
  ['অডিও', ['audio'], 4400],
  ['ভয়েস', ['voice'], 4395],
  ['কল', ['call'], 4415],
  ['ভিডিওকল', ['videocall'], 4385],
  ['রিংটোন', ['ringtone'], 4375],
  ['ছবি', ['chobi', 'photo', 'pic', 'picture'], 4420],
  ['সেলফি', ['selfie'], 4395],
  ['ক্যামেরা', ['camera'], 4405],
  ['গ্যালারি', ['gallery'], 4395],
  ['স্ক্রিনশট', ['screenshot'], 4390],
  ['স্ক্রিন', ['screen'], 4395],
  ['ডিসপ্লে', ['display'], 4390],
  ['টাচ', ['touch'], 4385],
  ['ব্যাটারি', ['battery'], 4405],
  ['চার্জ', ['charge'], 4405],
  ['চার্জার', ['charger'], 4400],
  ['চার্জিং', ['charging'], 4385],
  ['পাওয়ারব্যাংক', ['powerbank'], 4375],
  ['হেডফোন', ['headphone'], 4395],
  ['ইয়ারফোন', ['earphone'], 4390],
  ['স্পিকার', ['speaker'], 4390],
  ['মাইক', ['mic', 'microphone'], 4385],
  ['ভলিউম', ['volume'], 4385],
  ['থিম', ['theme'], 4395],
  ['ফন্ট', ['font'], 4390],
  ['লেআউট', ['layout'], 4390],
  ['কিবোর্ড', ['keyboard', 'kibord'], 4420],
  ['স্পেস', ['space'], 4380],
  ['এন্টার', ['enter'], 4380],
  ['ইমোজি', ['emoji'], 4390],
  ['স্টিকার', ['sticker'], 4385],
  ['ডিকশনারি', ['dictionary'], 4385],
  ['ব্যাকআপ', ['backup'], 4395],
  ['রিস্টোর', ['restore'], 4380],
  ['ইমপোর্ট', ['import'], 4380],
  ['এক্সপোর্ট', ['export'], 4380],
  ['সেভ', ['save'], 4395],
  ['ডিলিট', ['delete'], 4395],
  ['এডিট', ['edit'], 4395],
  ['কপি', ['copy'], 4395],
  ['পেস্ট', ['paste'], 4390],
  ['ফাইল', ['file'], 4400],
  ['ফোল্ডার', ['folder'], 4395],
  ['স্টোরেজ', ['storage'], 4390],
  ['মেমোরি', ['memory'], 4390],
  ['ল্যাপটপ', ['laptop'], 4410],
  ['কম্পিউটার', ['computer', 'pc'], 4410],
  ['ডেস্কটপ', ['desktop'], 4380],
  ['মনিটর', ['monitor'], 4380],
  ['মাউস', ['mouse'], 4385],
  ['প্রিন্টার', ['printer'], 4385],
  ['রাউটার', ['router'], 4385],
  ['সার্ভার', ['server'], 4385],
  ['ইমেইল', ['email', 'mail'], 4405],
  ['পিডিএফ', ['pdf'], 4390],
  ['মিউজিক', ['music'], 4400],
  ['মুভি', ['movie'], 4405],
  ['নাটক', ['natok', 'drama'], 4405],
  ['খবর', ['khobor', 'news'], 4415],
  ['অনলাইন', ['online'], 4410],
  ['অফলাইন', ['offline'], 4390],
  ['প্রযুক্তি', ['projukti', 'technology', 'tech'], 4395],
  ['বিকাশ', ['bkash', 'bikash'], 4420],
  ['নগদ', ['nagad', 'nogod'], 4415],
  ['রকেট', ['rocket'], 4390],
  ['উপায়', ['upay'], 4395],
  ['ব্যাংক', ['bank'], 4405],
  ['এটিএম', ['atm'], 4380],
  ['কার্ড', ['card'], 4395],
  ['রিচার্জ', ['recharge', 'flexiload'], 4400],
  ['ব্যালেন্স', ['balance'], 4395],
  ['বিল', ['bill'], 4395],
  ['পেমেন্ট', ['payment'], 4395],
  ['ক্যাশ', ['cash'], 4390],
  ['সেন্ডমানি', ['sendmoney'], 4370],
  ['ক্যাশআউট', ['cashout'], 4370],

  // --- Education, office, business & finance ---
  ['ক্লাস', ['class'], 4410],
  ['শিক্ষক', ['teacher', 'shikkhok'], 4410],
  ['স্যার', ['sir', 'syar'], 4415],
  ['বিশ্ব', ['bishwo', 'bisho', 'bissho', 'biswo'], 4405],
  ['বিশ্ববিদ্যালয়', ['university', 'bishwobiddaloy', 'bishobiddaloy', 'biswobiddaloy'], 4405],
  ['ছাত্র', ['student', 'chatro'], 4405],
  ['ছাত্রী', ['chatri'], 4390],
  ['ম্যাডাম', ['madam', 'miss'], 4390],
  ['প্রিন্সিপাল', ['principal'], 4380],
  ['ভর্তি', ['bhorti', 'borti', 'admission'], 4395],
  ['পরীক্ষা', ['porikkha', 'exam'], 4415],
  ['রেজাল্ট', ['result', 'folafol'], 4410],
  ['ফলাফল', ['folafol', 'result'], 4400],
  ['পাস', ['pass'], 4390],
  ['ফেল', ['fail'], 4385],
  ['অ্যাসাইনমেন্ট', ['assignment'], 4380],
  ['হোমওয়ার্ক', ['homework'], 4380],
  ['সিলেবাস', ['syllabus'], 4375],
  ['রুটিন', ['routine'], 4385],
  ['নোট', ['note', 'notes'], 4390],
  ['লাইব্রেরি', ['library'], 4385],
  ['ক্যাম্পাস', ['campus'], 4385],
  ['হোস্টেল', ['hostel'], 4380],
  ['সার্টিফিকেট', ['certificate'], 4385],
  ['ডিগ্রি', ['degree'], 4380],
  ['বৃত্তি', ['britti', 'scholarship'], 4375],
  ['অফিস', ['office', 'ofis'], 4415],
  ['চাকরি', ['chakri', 'job', 'chokri'], 4415],
  ['বেতন', ['beton', 'salary'], 4405],
  ['বোনাস', ['bonus'], 4390],
  ['ছুটি', ['chuti', 'holiday', 'leave'], 4405],
  ['মিটিং', ['meeting'], 4395],
  ['ইন্টারভিউ', ['interview'], 4390],
  ['বস', ['boss'], 4395],
  ['ম্যানেজার', ['manager'], 4385],
  ['ব্যবসা', ['business', 'byabsha', 'babsha'], 4410],
  ['কোম্পানি', ['company'], 4395],
  ['দোকান', ['dokan', 'shop'], 4410],
  ['গ্রাহক', ['grahok', 'customer'], 4390],
  ['অর্ডার', ['order'], 4410],
  ['ডেলিভারি', ['delivery'], 4405],
  ['পার্সেল', ['parcel'], 4385],
  ['কুরিয়ার', ['courier'], 4385],
  ['দাম', ['dam', 'price'], 4410],
  ['ডিসকাউন্ট', ['discount'], 4390],
  ['অফার', ['offer'], 4395],
  ['লাভ', ['lav', 'labh', 'profit'], 4400],
  ['লোকসান', ['loksan', 'loss'], 4390],
  ['ঋণ', ['rin', 'loan'], 4385],
  ['কিস্তি', ['kisti'], 4380],
  ['হিসাব', ['hisab', 'hishab'], 4405],
  ['ভাড়া', ['vara', 'bhara', 'rent'], 4400],
  ['রসিদ', ['roshid', 'receipt'], 4375],
  ['মার্কেটিং', ['marketing'], 4385],
  ['ডিজাইন', ['design'], 4395],
  ['ফ্রিল্যান্সিং', ['freelancing', 'freelance'], 4380],
  ['প্রজেক্ট', ['project'], 4390],
  ['টিকিট', ['ticket', 'tikit'], 4400],

  // --- Health, medical & body ---
  ['ডাক্তার', ['doctor', 'daktar'], 4415],
  ['নার্স', ['nurse'], 4385],
  ['হাসপাতাল', ['hospital', 'hashpatal'], 4410],
  ['ক্লিনিক', ['clinic'], 4385],
  ['ফার্মেসি', ['pharmacy'], 4385],
  ['ওষুধ', ['oshudh', 'osud', 'medicine'], 4410],
  ['ট্যাবলেট', ['tablet'], 4380],
  ['সিরাপ', ['syrup'], 4375],
  ['ইনজেকশন', ['injection'], 4375],
  ['টিকা', ['tika', 'vaccine'], 4390],
  ['রিপোর্ট', ['report'], 4395],
  ['প্রেসক্রিপশন', ['prescription'], 4375],
  ['অপারেশন', ['operation', 'surgery'], 4390],
  ['অ্যাম্বুলেন্স', ['ambulance'], 4380],
  ['রোগী', ['rogi', 'patient'], 4395],
  ['অসুখ', ['osukh', 'oshukh', 'bemar'], 4400],
  ['জ্বর', ['jor', 'fever'], 4405],
  ['সর্দি', ['sordi', 'shordi', 'cold'], 4395],
  ['কাশি', ['kashi'], 4390],
  ['মাথাব্যথা', ['mathabetha', 'mathabyatha'], 4385],
  ['পেটব্যথা', ['petbetha'], 4380],
  ['ব্যথা', ['betha', 'byatha'], 4400],
  ['ডায়াবেটিস', ['diabetes'], 4380],
  ['করোনা', ['corona', 'covid'], 4395],
  ['ডেঙ্গু', ['dengue', 'dengu'], 4390],
  ['অ্যালার্জি', ['allergy'], 4375],
  ['গ্যাস্ট্রিক', ['gastric'], 4380],
  ['রক্ত', ['rokto', 'blood'], 4405],
  ['অক্সিজেন', ['oxygen'], 4380],
  ['মাস্ক', ['mask'], 4390],
  ['ব্যায়াম', ['byayam', 'exercise'], 4385],
  ['স্বাস্থ্য', ['swastho', 'sastho', 'health'], 4400],

  // --- Sports, weather, nature, animals & transport ---
  ['ক্রিকেট', ['cricket', 'kriket'], 4415],
  ['ফুটবল', ['football'], 4410],
  ['ব্যাডমিন্টন', ['badminton'], 4380],
  ['দাবা', ['daba', 'chess'], 4380],
  ['লুডু', ['ludo', 'ludu'], 4385],
  ['কাবাডি', ['kabaddi', 'hadudu'], 4375],
  ['ম্যাচ', ['match'], 4395],
  ['গেম', ['game'], 4400],
  ['খেলোয়াড়', ['kheloar', 'player'], 4395],
  ['দল', ['dol', 'team'], 4400],
  ['গোল', ['goal'], 4390],
  ['জিত', ['jit', 'win'], 4390],
  ['জিতেছি', ['jitechi'], 4380],
  ['হার', ['har', 'herechi'], 4385],
  ['ফাইনাল', ['final'], 4390],
  ['বিশ্বকাপ', ['worldcup', 'bishwokap'], 4390],
  ['স্টেডিয়াম', ['stadium'], 4380],
  ['আবহাওয়া', ['weather', 'abohawa'], 4395],
  ['বৃষ্টি', ['brishti', 'bristi', 'bristy'], 4415],
  ['মেঘ', ['megh'], 4400],
  ['রোদ', ['rod', 'roudr'], 4395],
  ['গরম', ['gorom'], 4405],
  ['ঠান্ডা', ['thanda'], 4405],
  ['শীত', ['shit', 'sheet'], 4400],
  ['কুয়াশা', ['kuasha'], 4385],
  ['বাতাস', ['batash', 'batas'], 4400],
  ['ঝড়', ['jhor'], 4395],
  ['বন্যা', ['bonna'], 4395],
  ['ভূমিকম্প', ['bhumikompo'], 4385],
  ['ঘূর্ণিঝড়', ['ghurnijhor', 'cyclone'], 4385],
  ['বাস', ['bus', 'bas'], 4405],
  ['ট্রেন', ['train', 'tren', 'rail'], 4410],
  ['মেট্রোরেল', ['metrorail', 'metro'], 4395],
  ['রিকশা', ['rickshaw', 'riksha'], 4410],
  ['ভ্যান', ['van'], 4380],
  ['সিএনজি', ['cng'], 4395],
  ['অটো', ['auto', 'easybike'], 4390],
  ['গাড়ি', ['gari', 'car'], 4415],
  ['ট্যাক্সি', ['taxi'], 4385],
  ['উবার', ['uber'], 4385],
  ['পাঠাও', ['pathao'], 4390],
  ['বাইক', ['bike', 'motorcycle'], 4405],
  ['সাইকেল', ['cycle', 'saikel'], 4395],
  ['নৌকা', ['nouka', 'boat'], 4400],
  ['লঞ্চ', ['launch', 'lonch'], 4390],
  ['ফেরি', ['ferry'], 4380],
  ['জাহাজ', ['jahaj', 'ship'], 4390],
  ['বিমান', ['biman', 'plane', 'flight'], 4400],
  ['স্টেশন', ['station'], 4395],
  ['বিমানবন্দর', ['airport', 'bimanbondor'], 4395],
  ['সেতু', ['setu', 'shetu', 'bridge'], 4395],
  ['রাস্তা', ['rasta', 'road'], 4410],
  ['ট্রাফিক', ['traffic'], 4390],
  ['দুর্ঘটনা', ['durghotona', 'accident'], 4390],
  ['পাসপোর্ট', ['passport'], 4400],
  ['ভিসা', ['visa'], 4395],
  ['ভ্রমণ', ['bhromon', 'vromon', 'travel', 'tour'], 4400],
  ['হোটেল', ['hotel'], 4400],
  ['রিসোর্ট', ['resort'], 4380],

  // --- Home, clothes, colors, numbers, days, months & seasons ---
  ['রুম', ['room'], 4395],
  ['ফ্ল্যাট', ['flat'], 4385],
  ['বাসা', ['basa', 'basha'], 4410],
  ['ছাদ', ['chad', 'chhat'], 4395],
  ['জানালা', ['janala'], 4390],
  ['দরজা', ['dorja'], 4395],
  ['রান্নাঘর', ['rannaghor', 'kitchen'], 4390],
  ['বাথরুম', ['bathroom', 'washroom'], 4390],
  ['খাট', ['khat'], 4385],
  ['বালিশ', ['balish'], 4390],
  ['কাঁথা', ['katha'], 4380],
  ['কম্বল', ['kombol'], 4385],
  ['ফ্যান', ['fan'], 4395],
  ['ফ্রিজ', ['fridge'], 4395],
  ['টিভি', ['tv'], 4395],
  ['লাইট', ['light', 'bulb'], 4395],
  ['চুলা', ['chulha', 'chula'], 4385],
  ['পর্দা', ['porda', 'parda'], 4380],
  ['আয়না', ['ayna'], 4385],
  ['চিরুনি', ['chironi', 'chiruni'], 4375],
  ['সাবান', ['shaban', 'saban'], 4390],
  ['শ্যাম্পু', ['shampoo'], 4380],
  ['গামছা', ['gamcha'], 4380],
  ['তোয়ালে', ['towel', 'toyale'], 4380],
  ['শার্ট', ['shirt'], 4395],
  ['প্যান্ট', ['pant'], 4395],
  ['গেঞ্জি', ['genji'], 4385],
  ['টি-শার্ট', ['tshirt'], 4380],
  ['পাঞ্জাবি', ['panjabi', 'punjabi'], 4400],
  ['পায়জামা', ['pajama', 'payjama'], 4385],
  ['লুঙ্গি', ['lungi'], 4390],
  ['শাড়ি', ['shari', 'sari'], 4405],
  ['কামিজ', ['kameez', 'kamij'], 4385],
  ['ওড়না', ['orna'], 4385],
  ['বোরকা', ['borka'], 4390],
  ['হিজাব', ['hijab'], 4395],
  ['টুপি', ['tupi'], 4385],
  ['জুতা', ['juta', 'juto'], 4395],
  ['স্যান্ডেল', ['sandal', 'sendel'], 4380],
  ['মোজা', ['moja'], 4380],
  ['ঘড়ি', ['ghori'], 4400],
  ['চশমা', ['choshma', 'chosma'], 4390],
  ['আংটি', ['angti'], 4380],
  ['চুড়ি', ['churi'], 4380],
  ['ছাতা', ['chata', 'umbrella'], 4390],
  ['লাল', ['lal'], 4405],
  ['নীল', ['nil', 'neel'], 4405],
  ['সবুজ', ['shobuj', 'sobuj'], 4405],
  ['কালো', ['kalo'], 4405],
  ['সাদা', ['shada', 'sada'], 4405],
  ['গোলাপি', ['golapi'], 4390],
  ['আকাশি', ['akashi'], 4380],
  ['বাদামি', ['badami'], 4380],
  ['ধূসর', ['dhushor', 'dhusor'], 4375],
  ['সোনালি', ['sonali'], 4385],
  ['রুপালি', ['rupali'], 4380],
  ['এক', ['ek'], 4415],
  ['দুই', ['dui'], 4410],
  ['তিন', ['tin'], 4410],
  ['চার', ['char'], 4405],
  ['পাঁচ', ['pach', 'paach'], 4405],
  ['ছয়', ['choy', 'choi'], 4405],
  ['সাত', ['sat', 'shat'], 4405],
  ['আট', ['at', 'aat'], 4405],
  ['নয়', ['noy', 'noi'], 4405],
  ['দশ', ['dosh', 'dos'], 4405],
  ['এগারো', ['egaro'], 4385],
  ['বারো', ['baro'], 4390],
  ['তেরো', ['tero'], 4380],
  ['চৌদ্দ', ['choddo'], 4380],
  ['পনেরো', ['ponero'], 4385],
  ['ষোল', ['sholo', 'solo'], 4385],
  ['সতেরো', ['shotero', 'sotero'], 4380],
  ['আঠারো', ['atharo'], 4380],
  ['উনিশ', ['unish'], 4380],
  ['বিশ', ['bish'], 4390],
  ['পঁচিশ', ['pochish'], 4385],
  ['ত্রিশ', ['tirish'], 4385],
  ['চল্লিশ', ['chollish'], 4380],
  ['পঞ্চাশ', ['ponchash'], 4385],
  ['ষাট', ['shat', 'sat'], 4380],
  ['সত্তর', ['shottor'], 4380],
  ['আশি', ['ashi'], 4380],
  ['নব্বই', ['nobboi'], 4380],
  ['একশ', ['eksho'], 4395],
  ['হাজার', ['hajar'], 4400],
  ['লক্ষ', ['lokkho', 'lakh'], 4395],
  ['কোটি', ['koti'], 4395],
  ['শনিবার', ['shonibar', 'sonibar'], 4395],
  ['রবিবার', ['robibar'], 4395],
  ['সোমবার', ['shombar', 'sombar'], 4395],
  ['মঙ্গলবার', ['mongolbar'], 4395],
  ['বুধবার', ['budhbar'], 4395],
  ['বৃহস্পতিবার', ['brihoshpotibar'], 4390],
  ['শুক্রবার', ['shukrobar', 'sukrobar'], 4400],
  ['জানুয়ারি', ['january'], 4385],
  ['ফেব্রুয়ারি', ['february'], 4385],
  ['মার্চ', ['march'], 4385],
  ['এপ্রিল', ['april'], 4385],
  ['মে', ['may'], 4385],
  ['জুন', ['june'], 4385],
  ['জুলাই', ['july'], 4385],
  ['আগস্ট', ['august'], 4385],
  ['সেপ্টেম্বর', ['september'], 4385],
  ['অক্টোবর', ['october'], 4385],
  ['নভেম্বর', ['november'], 4385],
  ['ডিসেম্বর', ['december'], 4385],
  ['জ্যৈষ্ঠ', ['joishtho', 'joistho'], 4370],
  ['আষাঢ়', ['asharh', 'ashar'], 4370],
  ['শ্রাবণ', ['srabon', 'shrabon'], 4375],
  ['ভাদ্র', ['bhadro', 'vadro'], 4370],
  ['আশ্বিন', ['ashwin', 'ashin'], 4370],
  ['কার্তিক', ['kartik'], 4370],
  ['অগ্রহায়ণ', ['ograhayon', 'agrohayon'], 4365],
  ['পৌষ', ['poush'], 4370],
  ['মাঘ', ['magh'], 4370],
  ['ফাল্গুন', ['falgun', 'phalgun'], 4375],
  ['চৈত্র', ['choitro'], 4370],
  ['গ্রীষ্ম', ['grishmo', 'grisho'], 4375],
  ['বর্ষা', ['borsha', 'borsa'], 4385],
  ['শরৎ', ['shorot', 'sorot'], 4380],
  ['হেমন্ত', ['hemonto'], 4375],
  ['বসন্ত', ['boshonto', 'bosonto'], 4390],
  ['দুপুর', ['dupur'], 4405],
  ['সকাল', ['shokal', 'sokal'], 4415],
  ['বিকাল', ['bikal', 'bikel'], 4405],
  ['সন্ধ্যা', ['shondha', 'sondha'], 4405],
  ['রাত', ['rat', 'raat', 'ratri'], 4415],
  ['ভোর', ['bhor', 'vor'], 4395],
  ['গতকাল', ['gotokal'], 4395],
  ['আগামীকাল', ['agamikal'], 4395],
  ['পরশু', ['porshu', 'porsu'], 4390],
  ['সপ্তাহ', ['shoptaho', 'soptaho'], 4395],
  ['মাস', ['mas', 'maash'], 4400],
  ['বছর', ['bochor', 'bochhor'], 4410],
  ['ঘণ্টা', ['ghonta'], 4400],
  ['মিনিট', ['minit', 'minute'], 4400],
  ['সেকেন্ড', ['sekend', 'second'], 4390],

  // --- Common single-letter / short Bengali words ---
  ['ও', ['o'], 4440],
  ['এ', ['e'], 4435],
  ['ই', ['i'], 4425],
  ['আ', ['a'], 4415],
  ['না', ['na', 'naa'], 4460],
  ['বা', ['ba'], 4420],
  ['পা', ['pa', 'paa'], 4410],
  ['চা', ['cha', 'chaa'], 4430],
  ['গা', ['ga', 'gaa'], 4390],
  ['যে', ['je'], 4435],
  ['সে', ['she', 'se'], 4445],
  ['কে', ['ke'], 4435],
  ['কি', ['ki', 'kee'], 4450],
  ['কী', ['ki', 'kee'], 4440],
  ['তো', ['to'], 4425],
  ['তা', ['ta'], 4420],
  ['যা', ['ja'], 4420],
  ['হা', ['ha'], 4380],
  ['হ্যাঁ', ['ha', 'hya', 'haan', 'yes'], 4440],
  ['জি', ['ji', 'jii', 'g'], 4425],
  ['জ্বি', ['ji', 'jwi'], 4400],
  ['ওহ্', ['oh', 'ohh'], 4370],
  ['আহ্', ['ah', 'ahh'], 4365],
  ['বাহ্', ['bah', 'wah'], 4380],
  ['উফ্', ['uf', 'uff'], 4375],
  ['ইশ্', ['ish', 'ishh'], 4370],
  ['নাহ্', ['nah'], 4385],
  ['হাহ্', ['hah', 'haah'], 4365],
  ['উহ্', ['uh', 'uhh'], 4360],
];

// =============================================================================
// High-accuracy Bengali -> phonetic Banglish romanizer
// =============================================================================
const HASANTA = '\u09CD';
const NUKTA = '\u09BC';
const CHANDRABINDU = '\u0981';
const ANUSVARA = '\u0982';
const VISARGA = '\u0983';

const INDEP_VOWELS = {
  'অ': 'o',
  'আ': 'a',
  'ই': 'i',
  'ঈ': 'i',
  'উ': 'u',
  'ঊ': 'u',
  'ঋ': 'ri',
  'ঌ': 'li',
  'এ': 'e',
  'ঐ': 'oi',
  'ও': 'o',
  'ঔ': 'ou',
};

const VOWEL_KARS = {
  'া': 'a',
  'ি': 'i',
  'ী': 'i',
  'ু': 'u',
  'ূ': 'u',
  'ৃ': 'ri',
  'ৄ': 'ri',
  'ে': 'e',
  'ৈ': 'oi',
  'ো': 'o',
  'ৌ': 'ou',
};

const CONSONANTS = {
  'ক': 'k',
  'খ': 'kh',
  'গ': 'g',
  'ঘ': 'gh',
  'ঙ': 'ng',
  'চ': 'ch',
  'ছ': 'chh',
  'জ': 'j',
  'ঝ': 'jh',
  'ঞ': 'n',
  'ট': 't',
  'ঠ': 'th',
  'ড': 'd',
  'ঢ': 'dh',
  'ণ': 'n',
  'ত': 't',
  'থ': 'th',
  'দ': 'd',
  'ধ': 'dh',
  'ন': 'n',
  'প': 'p',
  'ফ': 'f',
  'ব': 'b',
  'ভ': 'bh',
  'ম': 'm',
  'য': 'j',
  'র': 'r',
  'ল': 'l',
  'শ': 'sh',
  'ষ': 'sh',
  'স': 's',
  'হ': 'h',
  'ড়': 'r',
  'ঢ়': 'rh',
  'য়': 'y',
  'ৎ': 't',
};

const VALID_TRAILING_HASANTA = new Set([
  'ওহ্', 'বাহ্', 'আল্লাহ্', 'আহ্', 'হাহ্', 'নাহ্', 'ইশ্', 'উফ্', 'উহ্',
  'বিসমিল্লাহ্', 'মাশাআল্লাহ্', 'ইনশাআল্লাহ্', 'আলহামদুলিল্লাহ্', 'সুবহানাল্লাহ্',
  'মিস্', 'ইয়াহ্', 'ওওহ্',
]);

function normalizeBengaliNFC(str) {
  return (str || '')
    .replace(/\u09AF\u09BC/g, 'য়')
    .replace(/\u09A1\u09BC/g, 'ড়')
    .replace(/\u09A2\u09BC/g, 'ঢ়')
    .replace(/\u09C7\u09BE/g, 'ো')
    .replace(/\u09C7\u09D7/g, 'ৌ')
    .trim();
}

function isValidBengaliWord(raw) {
  if (!raw || raw.length > 26) return false;
  if (!/^[\u0980-\u09FF]+$/.test(raw)) return false;
  // Reject Bengali digits or punctuation-only strings
  if (/[\u09E6-\u09EF\u0964\u0965\u09F0-\u09FF]/.test(raw)) return false;
  // Must start with vowel or consonant (never a kar/hasanta/combining mark)
  const first = raw[0];
  if (!(first in INDEP_VOWELS) && !(first in CONSONANTS)) return false;
  // Reject single-char words that aren't true standalone vowels/words
  if (raw.length === 1) {
    return first === 'ও' || first === 'এ' || first === 'ই' || first === 'আ';
  }
  // Reject trailing hasanta except recognized exclamations/Arabic loanwords
  if (raw.endsWith(HASANTA) && !VALID_TRAILING_HASANTA.has(raw)) {
    return false;
  }
  // Reject 2-char word ending in chandrabindu only on vowel like আঁ, এঁ, ওঁ
  if (raw.length === 2 && raw.endsWith(CHANDRABINDU) && raw[0] in INDEP_VOWELS) {
    return false;
  }
  return true;
}

/**
 * Determine if a consonant in a Bengali word should carry the inherent 'o' vowel.
 */
function needsInherentO(chars, idx, prevConsCount, isWordFinal) {
  if (isWordFinal) {
    // Word-final consonants in modern Bangla mostly drop inherent 'o', EXCEPT:
    //  - After certain clusters like ত্র (patro), ক্র (chakra), প্র, ক্ষ (briksho), ত (after ৃ/ত), etc.
    //  - After ঞ/ঙ/ণ in conjuncts, or single-letter CVC? Usually keep conservative: only clear cases.
    if (idx >= 2 && chars[idx - 1] === HASANTA) {
      const ch = chars[idx];
      if (ch === 'র' || ch === 'ত' || ch === 'ধ' || ch === 'ন' || ch === 'ম' || ch === 'য' || ch === 'ল' || ch === 'ষ' || ch === 'স' || ch === 'হ' || ch === 'ব' || ch === 'ড' || ch === 'ট' || ch === 'দ') {
        return 'o';
      }
      if (chars[idx - 2] === 'ক' && ch === 'ষ') return 'o';
      if (chars[idx - 2] === 'ন' && ch === 'ত') return 'o';
    }
    if (idx >= 1 && chars[idx - 1] === 'ৃ') return 'o';
    return '';
  }

  const next = chars[idx + 1];
  const ch = chars[idx];

  // Never add inherent vowel before hasanta, vowel kar, visarga
  if (next === HASANTA || next in VOWEL_KARS) {
    return '';
  }
  // Before anusvara (ং) -> emit 'o' (e.g. বংশ -> bongsho, সংশয় -> songshoy, হিংসা -> hingsha)
  if (next === ANUSVARA) {
    return 'o';
  }
  // Before chandrabindu, look ahead past chandrabindu
  const effNext = next === CHANDRABINDU ? chars[idx + 2] : next;
  if (!effNext) return '';
  if (effNext === HASANTA || effNext in VOWEL_KARS) return '';

  // Before another consonant or independent vowel
  const isConsAfter = effNext in CONSONANTS;
  if (!isConsAfter) return '';

  // Check if next consonant is itself followed by hasanta (starts a conjunct cluster):
  // e.g. অ+ন্ধ (on+dho), ম+ঙ্গল (mon+gol), শ+ব্দ (shob+do), অ+স্ত (os+to) -> vowel 'o' needed!
  const afterNextIdx = (next === CHANDRABINDU ? idx + 2 : idx + 1) + 1;
  const nextStartsCluster = chars[afterNextIdx] === HASANTA;
  if (nextStartsCluster) {
    // Unless current consonant is preceded by hasanta? Actually even then, e.g. বস্ত্র -> o
    return 'o';
  }

  // First consonant of a word followed by a consonant almost always gets 'o' (e.g. মন->mon, ঘর->ghor, কথা->kotha)
  if (idx === 0 || (idx === 1 && chars[0] === 'অ')) {
    return 'o';
  }

  // If current consonant was the final consonant of a conjunct cluster, almost always emit 'o'
  // (e.g. মঙ্গল -> mongol, রক্তকমল -> roktokomal, চন্দ্রকলা -> chondrokola)
  if (idx >= 2 && chars[idx - 1] === HASANTA) {
    return 'o';
  }

  // Special case: current word has 3+ chars and next char is word-final consonant
  // e.g. কলম -> kol+o+m, নয়ন -> noy+o+n, রতন -> rot+o+n, খবর -> khob+o+r, আলিঙ্গন -> aling+o+n
  if (afterNextIdx >= chars.length && prevConsCount >= 1) {
    return 'o';
  }

  // Inside longer words (e.g. একসঙ্গে, বাংলাদেশি), handle common compound boundary:
  // A vowel/kar followed by consonant followed by consonant+vowel:
  //   e.g. পাগল -> pag+o+l (covered above)
  //   e.g. কমলা -> kom+o+la -> keep 'o' when not ending syllable naturally
  //   e.g. একতা -> ek+o+ta vs ekta -> better 'o' on 'ত' unless 2nd consonant of CVCV
  const prev = chars[idx - 1];
  const prevIsVowel = prev in INDEP_VOWELS || prev in VOWEL_KARS;
  if (prevIsVowel && chars[afterNextIdx] in VOWEL_KARS) {
    // Like ক/ম/ল -> komola vs ক/ন/কা -> konoka; skip 'o' for 'র','ল','ন','ক','ট','ম','স','প' in casual medial drop
    if (ch === 'ক' && prev === 'এ') return ''; // একসাথে -> eksathe, একসঙ্গে -> eksonge
    if (ch === 'র' && chars[idx + 1] === 'ম') return ''; // নরম -> norm? Wait নরম is word-final, caught above.
    if (ch === 'ল' && (chars[idx + 1] === 'ক' || chars[idx + 1] === 'প' || chars[idx + 1] === 'ব' || chars[idx + 1] === 'ত')) return '';
    if (ch === 'ন' && chars[idx + 1] === 'দ' && chars[afterNextIdx] === 'ে') return '';
    if (idx >= 2 && chars[idx + 1] === 'ব' && chars[afterNextIdx] === 'ে') return ''; // করবে -> korbe
    if (idx >= 2 && chars[idx + 1] === 'ব' && chars[afterNextIdx] === 'ো') return ''; // করবো -> korbo
    if (idx >= 2 && chars[idx + 1] === 'ত' && chars[afterNextIdx] === 'ে') return ''; // করতে -> korte
    if (idx >= 2 && chars[idx + 1] === 'ল' && chars[afterNextIdx] === 'ে') return ''; // করলে -> korle
    if (idx >= 2 && chars[idx + 1] === 'ল' && chars[afterNextIdx] === 'া') return ''; // করলাম -> korlam
    if (idx >= 2 && chars[idx + 1] === 'ছ' && (chars[afterNextIdx] === 'ে' || chars[afterNextIdx] === 'ি' || chars[afterNextIdx] === 'ো')) return ''; // করছে/করছি
  }

  // Default for remaining medial consonant before consonant: emit 'o' to avoid unpronounceable clusters
  return 'o';
}

/**
 * Primary phonetic romanization of a Bengali word to clean Banglish.
 */
function romanizeBengali(rawWord) {
  const word = normalizeBengaliNFC(rawWord);
  const chars = Array.from(word);
  const n = chars.length;
  let out = '';
  let i = 0;
  let prevConsCount = 0;

  while (i < n) {
    const ch = chars[i];

    // Special: word-initial অ্যা -> ae (e.g., অ্যাপ -> aep, অ্যাকাউন্ট -> aekaunt, অ্যারোরা -> aerora)
    if (ch === 'অ' && chars[i + 1] === HASANTA && chars[i + 2] === 'য' && chars[i + 3] === 'া') {
      out += 'ae';
      i += 4;
      prevConsCount = 0;
      continue;
    }

    // Special: word-initial এ্যা -> ae
    if (ch === 'এ' && chars[i + 1] === HASANTA && chars[i + 2] === 'য' && chars[i + 3] === 'া') {
      out += 'ae';
      i += 4;
      prevConsCount = 0;
      continue;
    }

    // Special: independent vowels
    if (ch in INDEP_VOWELS) {
      out += INDEP_VOWELS[ch];
      i += 1;
      prevConsCount = 0;
      continue;
    }

    // Combining signs
    if (ch === CHANDRABINDU || ch === NUKTA) {
      i += 1;
      continue;
    }
    if (ch === ANUSVARA) {
      out += 'ng';
      i += 1;
      continue;
    }
    if (ch === VISARGA) {
      out += 'h';
      i += 1;
      continue;
    }
    if (ch in VOWEL_KARS) {
      out += VOWEL_KARS[ch];
      i += 1;
      continue;
    }
    if (ch === HASANTA) {
      i += 1;
      continue;
    }

    // Special conjuncts starting at consonant `ch`
    if (ch in CONSONANTS) {
      const next1 = chars[i + 1];
      const next2 = chars[i + 2];
      const next3 = chars[i + 3];

      // ক্ষ (k + hasanta + sh) -> 'kh' initially, 'kkh' medially (with alt 'ksh' generated separately)
      if (ch === 'ক' && next1 === HASANTA && next2 === 'ষ') {
        const isInit = i === 0;
        const base = isInit ? 'kh' : 'kkh';
        out += base;
        i += 3;
        prevConsCount += 1;
        if (i < n && chars[i] === HASANTA && chars[i + 1] === 'ম') {
          // ক্ষ্ম (e.g. লক্ষ্মী -> lokkhi)
          i += 2;
        }
        if (i < n && chars[i] in VOWEL_KARS) {
          out += VOWEL_KARS[chars[i]];
          i += 1;
        } else if (i < n && chars[i] === HASANTA) {
          // followed by another consonant in cluster
        } else {
          out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
        }
        continue;
      }

      // জ্ঞ (j + hasanta + ng) -> 'gy' initially, 'gg' medially (alt 'jn'/'gg' generated separately)
      if (ch === 'জ' && next1 === HASANTA && next2 === 'ঞ') {
        const isInit = i === 0;
        out += isInit ? 'gy' : 'gg';
        i += 3;
        prevConsCount += 1;
        // Handle জ্ঞা -> gya/gga, জ্ঞ্যা -> gya
        if (i < n && chars[i] === HASANTA && chars[i + 1] === 'য') {
          i += 2;
        }
        if (i < n && chars[i] in VOWEL_KARS) {
          out += VOWEL_KARS[chars[i]];
          i += 1;
        } else if (i < n && chars[i] === HASANTA) {
          // continue
        } else {
          out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
        }
        continue;
      }

      // ঙ্গ / ঙ্ঘ / ঙ্ক / ঙ্খ (velar nasal conjuncts: natural 'ng' / 'ngg' / 'nk' / 'nkh')
      if (ch === 'ঙ' && next1 === HASANTA && (next2 === 'গ' || next2 === 'ঘ' || next2 === 'ক' || next2 === 'খ')) {
        const map = { 'গ': 'ng', 'ঘ': 'ngh', 'ক': 'nk', 'খ': 'nkh' };
        out += map[next2];
        i += 3;
        prevConsCount += 1;
        if (i < n && chars[i] in VOWEL_KARS) {
          out += VOWEL_KARS[chars[i]];
          i += 1;
        } else if (i < n && chars[i] === HASANTA) {
          // continue
        } else {
          out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
        }
        continue;
      }

      // ঞ্জ / ঞ্চ / ঞ্ছ / ঞ্ঝ (palatal nasal conjuncts -> 'nj', 'nch', 'nchh', 'njh')
      if (ch === 'ঞ' && next1 === HASANTA && (next2 === 'জ' || next2 === 'চ' || next2 === 'ছ' || next2 === 'ঝ')) {
        const map = { 'জ': 'nj', 'চ': 'nch', 'ছ': 'nchh', 'ঝ': 'njh' };
        out += map[next2];
        i += 3;
        prevConsCount += 1;
        if (i < n && chars[i] in VOWEL_KARS) {
          out += VOWEL_KARS[chars[i]];
          i += 1;
        } else if (i < n && chars[i] === HASANTA) {
          // continue
        } else {
          out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
        }
        continue;
      }

      // য-ফলা (consonant + hasanta + য)
      if (next1 === HASANTA && next2 === 'য') {
        const cLat = CONSONANTS[ch];
        if (i === 0) {
          // Initial য-ফলা: e.g. ব্যবসা -> byabsha, ব্যথা -> byatha, স্যার -> syar, হ্যাঁ -> hya
          if (next3 === 'া') {
            out += ch === 'স' ? 'sya' : cLat + 'ya';
            i += 4;
            prevConsCount = 0;
            continue;
          } else {
            out += cLat + 'y';
            i += 3;
          }
        } else {
          // Medial য-ফলা: geminate consonant cleanly (e.g. সমস্যা -> somossa, ধন্যবাদ -> dhonnobad, সত্য -> shotto)
          // For া after medial য-ফলা: e.g. মিথ্যা -> mittha, সন্ধ্যা -> shondha, সমস্যা -> somossa
          const geminate = ch === 'ধ' || ch === 'খ' || ch === 'থ' || ch === 'ভ' || ch === 'ফ' || ch === 'ঘ' || ch === 'ঝ' || ch === 'ঠ' || ch === 'ঢ' || ch === 'ছ'
            ? cLat
            : (out.endsWith(cLat) ? '' : cLat) + cLat;
          // Avoid triple consonants if preceded by hasanta (e.g. সন্ধ্যা -> sondha, not sonddha)
          const precededByConj = i >= 2 && chars[i - 1] === HASANTA;
          out += precededByConj ? cLat : geminate;
          i += 3;
        }
        prevConsCount += 1;
        if (i < n && chars[i] in VOWEL_KARS) {
          out += VOWEL_KARS[chars[i]];
          i += 1;
        } else if (i < n && chars[i] === HASANTA) {
          // continue
        } else {
          out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
        }
        continue;
      }

      // ব-ফলা (consonant + hasanta + ব):
      // Initial: silent ব (স্ব->s, দ্ব->d, ত্ব->t, ধ্ব->dh, জ->j)
      // Medial: geminate (বিশ্ব->bissho, গুরুত্ব->gurutto, অশ্ব->ossho)
      if (next1 === HASANTA && next2 === 'ব' && ch !== 'ম' && ch !== 'ব' && ch !== 'দ' && ch !== 'ল') {
        const cLat = CONSONANTS[ch];
        if (i === 0) {
          out += cLat;
        } else {
          const precededByConj = i >= 2 && chars[i - 1] === HASANTA;
          out += precededByConj ? cLat : (cLat.length === 1 ? cLat + cLat : cLat);
        }
        i += 3;
        prevConsCount += 1;
        if (i < n && chars[i] in VOWEL_KARS) {
          out += VOWEL_KARS[chars[i]];
          i += 1;
        } else if (i < n && chars[i] === HASANTA) {
          // continue
        } else {
          out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
        }
        continue;
      }

      // ম-ফলা after ন/স/শ/ত/দ/ম: initially silent (স্মরণ->shoron, শ্মশান->shoshan)
      if (i === 0 && next1 === HASANTA && next2 === 'ম' && (ch === 'স' || ch === 'শ' || ch === 'ত' || ch === 'দ' || ch === 'হ')) {
        out += CONSONANTS[ch];
        i += 3;
        prevConsCount += 1;
        if (i < n && chars[i] in VOWEL_KARS) {
          out += VOWEL_KARS[chars[i]];
          i += 1;
        } else if (i < n && chars[i] !== HASANTA) {
          out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
        }
        continue;
      }

      // Ordinary consonant (possibly part of cluster)
      out += CONSONANTS[ch];
      i += 1;
      prevConsCount += 1;

      if (i < n && chars[i] === HASANTA) {
        // Silent inherent vowel before next consonant in conjunct
        i += 1;
        continue;
      }
      if (i < n && chars[i] === CHANDRABINDU && chars[i + 1] in VOWEL_KARS) {
        i += 1;
        out += VOWEL_KARS[chars[i]];
        i += 1;
        continue;
      }
      if (i < n && chars[i] in VOWEL_KARS) {
        out += VOWEL_KARS[chars[i]];
        i += 1;
        continue;
      }
      // Inherent vowel
      out += needsInherentO(chars, i - 1, prevConsCount, i >= n);
      continue;
    }

    i += 1;
  }

  return out.toLowerCase().replace(/[^a-z]/g, '');
}

/**
 * Generates clean, high-signal alternate Banglish spellings for a Bengali word.
 * Kept strictly capped so the DB stays compact and fast while matching how
 * Bangladeshis actually type in everyday chat.
 */
function buildBanglishVariants(bnWord, primary) {
  const variants = new Set();
  const add = (s) => {
    const clean = (s || '').toLowerCase().replace(/[^a-z]/g, '');
    if (clean && clean.length <= 28) variants.add(clean);
  };

  add(primary);

  // Explicit conjunct variants for ক্ষ (kh <-> ksh) and জ্ঞ (gy/gg <-> jn/g)
  if (bnWord.includes('ক্ষ')) {
    if (primary.startsWith('kh')) add('ksh' + primary.slice(2));
    if (primary.includes('kkh')) add(primary.replace(/kkh/g, 'ksh'));
    if (primary.includes('ksh')) add(primary.replace(/ksh/g, bnWord.startsWith('ক্ষ') ? 'kh' : 'kkh'));
  }
  if (bnWord.includes('জ্ঞ')) {
    if (primary.startsWith('gy')) {
      add('gn' + primary.slice(2));
      add('gg' + primary.slice(2));
      add('jn' + primary.slice(2));
    } else if (primary.includes('gg')) {
      add(primary.replace(/gg/g, 'gy'));
    }
  }

  // Initial অ্যা: ae -> a / e (e.g. অ্যাপ -> app/aep, অ্যাকাউন্ট -> akaunt/aekaunt)
  if (bnWord.startsWith('অ্যা') && primary.startsWith('ae')) {
    add('a' + primary.slice(2));
    add('e' + primary.slice(2));
  }

  // Natural phonetic consonant substitutions (capped carefully!)
  if (primary.includes('bh')) {
    add(primary.replace(/bh/g, 'v'));
  }
  if (primary.includes('sh')) {
    add(primary.replace(/sh/g, 's'));
  }
  if (primary.includes('chh')) {
    add(primary.replace(/chh/g, 'ch'));
  }
  if (primary.includes('ng') && bnWord.includes('ঙ্গ')) {
    add(primary.replace(/ng/g, 'ngg'));
  }
  if (primary.startsWith('f')) {
    add('ph' + primary.slice(1));
  }

  // Cap at 4 variants per word max (primary + up to 3 alternates)
  return Array.from(variants).slice(0, 4);
}

/**
 * Maps `bengali.db` frequency (130..1000) to `banglish.db` frequency (180..3200)
 * so curated entries (3200..5000) always stay above auto-generated dictionary words,
 * while common Bengali words still outrank rare dictionary words cleanly.
 */
function scaleBengaliFreq(bnFreq) {
  const clamped = Math.max(120, Math.min(1000, bnFreq || 130));
  if (clamped >= 700) {
    return Math.round(1600 + ((clamped - 700) / 300) * 1400); // 1600..3000
  }
  if (clamped >= 400) {
    return Math.round(650 + ((clamped - 400) / 300) * 950);   // 650..1600
  }
  return Math.round(180 + ((clamped - 120) / 280) * 470);     // 180..650
}

async function main() {
  const SQL = await initSqlJs();

  // Load existing banglish.db and bengali.db
  const existingBlDb = new SQL.Database(fs.readFileSync(BANGLISH_DB_PATH));
  const bnDb = new SQL.Database(fs.readFileSync(BENGALI_DB_PATH));

  const oldCount = existingBlDb.exec('SELECT COUNT(*) FROM words')[0].values[0][0];
  const oldUniqueBn = existingBlDb.exec('SELECT COUNT(DISTINCT word) FROM words')[0].values[0][0];

  // Deduplicated store: key = `${wordLower}::${word}` -> { word, wordLower, skeleton, firstChar, freq }
  const entries = new Map();
  const upsert = (word, rawKey, freq) => {
    const cleanWord = normalizeBengaliNFC(word);
    const key = (rawKey || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!cleanWord || !key) return;
    const dedupKey = `${key}::${cleanWord}`;
    const existing = entries.get(dedupKey);
    if (!existing || freq > existing.freq) {
      entries.set(dedupKey, {
        word: cleanWord,
        wordLower: key,
        skeleton: normalizeBanglishKey(key),
        firstChar: key[0],
        freq: Math.round(freq),
      });
    }
  };

  // 1. Preserve ALL existing curated high-priority rows (freq >= 4500)
  const curatedOld = existingBlDb.exec('SELECT word, word_lower, freq FROM words WHERE freq >= 4500');
  let keptOldCurated = 0;
  if (curatedOld.length) {
    for (const [w, wl, f] of curatedOld[0].values) {
      upsert(w, wl, f);
      keptOldCurated += 1;
    }
  }

  // 2. Also preserve existing non-buggy medium-freq rows? NO — only keep clean manual-looking ones?
  // Actually re-romanizing ALL of bengali.db with our improved romanizer fixes ojap/bjakap/sjar/somosja/monggl
  // AND keeps the DB compact, clean, and consistent! Keep only old rows that look valid AND are NOT
  // from known buggy patterns (we also don't want duplicate junk like `somosja` or `ojarora`).
  existingBlDb.close();

  // 3. Insert rich curated modern & conversational pack
  let curatedPackPairs = 0;
  for (const [bnWord, keys, freq] of CURATED_PACK) {
    keys.forEach((k, idx) => {
      // Primary key gets full freq, alternates get tiny offset so exact matches still rank top
      upsert(bnWord, k, freq - Math.min(idx * 5, 15));
      curatedPackPairs += 1;
    });
  }

  // 4. Romanize EVERY valid word from `bengali.db` with primary + alternate spellings
  const bnRows = bnDb.exec('SELECT word, freq FROM words ORDER BY freq DESC')[0].values;
  bnDb.close();

  let validBnWords = 0;
  let skippedBnWords = 0;
  let generatedPairs = 0;
  for (const [rawWord, bnFreq] of bnRows) {
    const cleanWord = normalizeBengaliNFC(rawWord);
    if (!isValidBengaliWord(cleanWord)) {
      skippedBnWords += 1;
      continue;
    }
    const primary = romanizeBengali(cleanWord);
    if (!primary || primary.length === 0) {
      skippedBnWords += 1;
      continue;
    }
    validBnWords += 1;
    const baseFreq = scaleBengaliFreq(bnFreq);
    const variants = buildBanglishVariants(cleanWord, primary);
    variants.forEach((v, idx) => {
      // Only add alternate spellings for lower-freq words if they differ meaningfully
      if (idx > 0 && bnFreq < 220 && idx >= 2) return;
      upsert(cleanWord, v, idx === 0 ? baseFreq : Math.max(150, baseFreq - idx * 12));
      generatedPairs += 1;
    });
  }

  // 5. Sort by freq DESC, word_lower ASC for clean locality in B-tree/table scan
  const sorted = Array.from(entries.values()).sort((a, b) => {
    if (b.freq !== a.freq) return b.freq - a.freq;
    if (a.wordLower < b.wordLower) return -1;
    if (a.wordLower > b.wordLower) return 1;
    return a.word.localeCompare(b.word);
  });

  // 6. Write fresh SQLite database with exact required schema + indexes
  const outDb = new SQL.Database();
  outDb.run(`
    CREATE TABLE words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL,
      word_lower TEXT NOT NULL,
      skeleton TEXT NOT NULL,
      first_char TEXT NOT NULL,
      freq INTEGER NOT NULL DEFAULT 100
    );
  `);

  outDb.run('BEGIN TRANSACTION;');
  const insertStmt = outDb.prepare(
    'INSERT INTO words (word, word_lower, skeleton, first_char, freq) VALUES (?, ?, ?, ?, ?)'
  );
  for (const row of sorted) {
    insertStmt.run([row.word, row.wordLower, row.skeleton, row.firstChar, row.freq]);
  }
  insertStmt.free();
  outDb.run('COMMIT;');

  outDb.run('CREATE INDEX idx_words_lower ON words(word_lower);');
  outDb.run('CREATE INDEX idx_words_skel ON words(skeleton);');
  outDb.run('CREATE INDEX idx_words_first ON words(first_char, freq DESC);');
  outDb.run('ANALYZE;');
  outDb.run('VACUUM;');

  const uniqueBn = new Set(sorted.map((r) => r.word)).size;
  const uniqueKeys = new Set(sorted.map((r) => r.wordLower)).size;

  const data = outDb.export();
  outDb.close();
  fs.writeFileSync(BANGLISH_DB_PATH, Buffer.from(data));

  const sizeMB = (data.byteLength / (1024 * 1024)).toFixed(2);
  console.log('=== banglish.db enrichment complete ===');
  console.log(`Old rows:          ${oldCount.toLocaleString()} (${oldUniqueBn.toLocaleString()} unique Bengali words)`);
  console.log(`New rows:          ${sorted.length.toLocaleString()} (${uniqueBn.toLocaleString()} unique Bengali words, ${uniqueKeys.toLocaleString()} unique Banglish keys)`);
  console.log(`Preserved curated: ${keptOldCurated.toLocaleString()} | Curated pack pairs: ${curatedPackPairs.toLocaleString()}`);
  console.log(`bengali.db words:  ${validBnWords.toLocaleString()} valid, ${skippedBnWords.toLocaleString()} filtered out | Generated pairs: ${generatedPairs.toLocaleString()}`);
  console.log(`File size:         ${sizeMB} MB (${BANGLISH_DB_PATH})`);
}

main().catch((err) => {
  console.error('Failed to enrich banglish.db:', err);
  process.exit(1);
});
