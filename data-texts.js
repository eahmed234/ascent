// Hanafi Texts — from the 3-page organized notes.
// g: zr = Zahir al-Riwaya, mm = Mutun Mu'tabara, ls = list-style, ww = "who wrote what" page, cm = commentary/gloss named in a note
const BOOKS = [
  { t: "al-Mabsūṭ / al-Aṣl", ar: "المبسوط / الأصل", au: "Imām Muḥammad", auAr: "إمام محمد", d: 189, g: "zr", n: "The original (\"OG\"), overarching work" },
  { t: "al-Jāmiʿ al-Ṣaghīr", ar: "الجامع الصغير", au: "Imām Muḥammad", auAr: "إمام محمد", d: 189, g: "zr", n: "About 95% from al-Mabsūṭ; written by Imām Muḥammad for Imām Abū Yūsuf specifically" },
  { t: "al-Jāmiʿ al-Kabīr", ar: "الجامع الكبير", au: "Imām Muḥammad", auAr: "إمام محمد", d: 189, g: "zr", n: "Shows Imām Muḥammad's prowess in naḥw (grammar)" },
  { t: "al-Ziyādāt / Ziyādāt al-Ziyādāt", ar: "الزيادات / الزيادات على الزيادات", au: "Imām Muḥammad", auAr: "إمام محمد", d: 189, g: "zr", n: "We don't have these" },
  { t: "al-Siyar al-Kabīr", ar: "السير الكبير", au: "Imām Muḥammad", auAr: "إمام محمد", d: 189, g: "zr", n: "On jihad; we don't have these" },

  { t: "al-Mukhtār", ar: "المختار", au: "al-Mawṣilī", auAr: "الموصلي", d: 683, g: "mm", n: "" },
  { t: "Kanz al-Daqāʾiq", ar: "كنز الدقائق", au: "Ḥāfiẓ al-Dīn al-Nasafī", auAr: "حافظ الدين النسفي", d: 710, g: "mm", n: "Primer" },
  { t: "Mukhtaṣar al-Qudūrī", ar: "مختصر القدوري", au: "Abū al-Ḥusayn al-Qudūrī", auAr: "أبو الحسين القدوري", d: 428, g: "mm", n: "" },
  { t: "Multaqā al-Abḥur", ar: "ملتقى الأبحر", au: "Ibrāhīm al-Ḥalabī", auAr: "إبراهيم الحلبي", d: 956, g: "mm", n: "" },

  { t: "Khizānat al-Fiqh", ar: "خزانة الفقه", au: "Abū Layth al-Samarqandī (Imām al-Hudā)", auAr: "أبو ليث السمرقندي (إمام الهدى)", d: 373, g: "ls", n: "List form for everything (very organized)" },
  { t: "al-Nutaf fī al-Fatāwā", ar: "النتف في الفتاوى", au: "Abū al-Ḥasan al-Sughdī", auAr: "أبو الحسن السغدي", d: 461, g: "ls", n: "Very similar to Khizānat al-Fiqh: list-heavy but a little more extensive" },

  { t: "Nūr al-Īḍāḥ", ar: "نور الإيضاح", au: "Ḥasan ibn ʿAmmār al-Shurunbulālī", auAr: "حسن بن عمار الشرنبلالي", d: 1069, g: "ww", n: "Commentary: Imdād al-Fattāḥ → concise version: Marāqī al-Falāḥ → gloss: Ḥāshiyat al-Ṭaḥṭāwī" },
  { t: "Marāqī al-Saʿādāt", ar: "مراقي السعادات", au: "Ḥasan ibn ʿAmmār al-Shurunbulālī", auAr: "حسن بن عمار الشرنبلالي", d: 1069, g: "ww", n: "" },
  { t: "Tanwīr al-Abṣār", ar: "تنوير الأبصار", au: "Shihāb al-Dīn al-Timurtāshī al-Ghazzī", auAr: "شهاب الدين التمرتاشي الغزي", d: 1005, star: 1, g: "ww", n: "Base text of al-Durr al-Mukhtār and Radd al-Muḥtār" },
  { t: "al-Durr al-Mukhtār", ar: "الدر المختار", au: "ʿAlāʾ al-Dīn al-Ḥaṣkafī", auAr: "علاء الدين الحصكفي", d: 1088, star: 1, g: "ww", n: "Commentary on Tanwīr al-Abṣār" },
  { t: "Radd al-Muḥtār", ar: "رد المحتار", au: "Ibn ʿĀbidīn al-Shāmī", auAr: "ابن عابدين الشامي", d: 1252, g: "ww", n: "Gloss on al-Durr al-Mukhtār" },
  { t: "Badāʾiʿ al-Ṣanāʾiʿ", ar: "بدائع الصنائع", au: "ʿAlāʾ al-Dīn al-Kāsānī", auAr: "علاء الدين الكاساني", d: 587, g: "ww", n: "Proofs + underpinnings of rulings" },
  { t: "Majmaʿ al-Anhur", ar: "مجمع الأنهر", au: "ʿAbd al-Raḥmān Shaykhī Zādah", auAr: "عبد الرحمن شيخي زاده", d: 1078, g: "ww", n: "Commentary on Multaqā al-Abḥur" },
  { t: "al-Hadiyya al-ʿAlāʾiyya", ar: "الهدية العلائية", au: "ʿAlāʾ al-Dīn ibn ʿĀbidīn", auAr: "علاء الدين ابن عابدين", d: 1306, g: "ww", n: "" },
  { t: "Mukhtaṣar al-Ṭaḥāwī", ar: "مختصر", au: "Imām al-Ṭaḥāwī", auAr: "إمام طحاوي", d: 321, g: "ww", n: "On fiqhī issues in the madhhab" },
  { t: "Sharḥ Maʿānī al-Āthār", ar: "شرح معاني الآثار", au: "Imām al-Ṭaḥāwī", auAr: "إمام طحاوي", d: 321, g: "ww", n: "Hadith related to the issues, ordered by issue" },
  { t: "al-Ikhtiyār", ar: "الاختيار", au: "al-Mawṣilī", auAr: "إمام الموصلي", d: 683, g: "ww", n: "Commentary on al-Mukhtār" },
  { t: "Tabyīn al-Ḥaqāʾiq", ar: "تبيين الحقائق", au: "Fakhr al-Dīn ʿUthmān al-Zaylaʿī", auAr: "فخر الدين عثمان الزيلعي", d: 743, g: "ww", n: "Commentary on the Kanz (Sharḥ al-Kanz)" },
];

const GROUP_NAMES = {
  zr: "Ẓāhir al-Riwāya (ظاهر الرواية)",
  mm: "Mutūn Muʿtabara (متون معتبرة) — relied-upon texts",
  ls: "Other list-style works",
  ww: "Who wrote what",
};

const CHAINS = [
  ["Nūr al-Īḍāḥ", "Imdād al-Fattāḥ", "Marāqī al-Falāḥ", "Ḥāshiyat al-Ṭaḥṭāwī"],
  ["Tanwīr al-Abṣār", "al-Durr al-Mukhtār", "Radd al-Muḥtār"],
  ["Multaqā al-Abḥur", "Majmaʿ al-Anhur"],
  ["Kanz al-Daqāʾiq", "Tabyīn al-Ḥaqāʾiq"],
  ["al-Mukhtār", "al-Ikhtiyār"],
];

function buildTextsTopic() {
  const uniq = (a) => [...new Set(a)];
  const authors = uniq(BOOKS.map((b) => b.au));
  const titles = BOOKS.map((b) => b.t);
  const years = uniq(BOOKS.map((b) => b.d + " AH"));
  const byAuthor = {};
  BOOKS.forEach((b) => (byAuthor[b.au] = byAuthor[b.au] || []).push(b));
  const mcq = [], blanks = [], cards = [];

  BOOKS.forEach((b) => {
    mcq.push({ q: `Who wrote ${b.t}?`, a: b.au, o: authors.filter((x) => x !== b.au), x: `${b.t} (${b.ar}) — ${b.au}, d. ${b.d} AH.` });
    mcq.push({ q: `Which work is this?  <span class="ar">${b.ar}</span>`, a: b.t, o: titles.filter((x) => x !== b.t) });
    if (b.g !== "zr")
      mcq.push({ q: `Which of these was written by ${b.au}?`, a: b.t, o: BOOKS.filter((x) => x.au !== b.au).map((x) => x.t) });
    if (b.n && !/^Primer$/.test(b.n) && b.t !== "al-Ziyādāt / Ziyādāt al-Ziyādāt")
      mcq.push({ q: `Which work do the notes describe like this?<br><em>“${b.n.replace(b.t, "this work")}”</em>`, a: b.t, o: titles.filter((x) => x !== b.t && !b.n.includes(x)) });
    cards.push({ f: `${b.t}<div class="ar">${b.ar}</div>`, b: `<strong>${b.au}</strong><div class="ar">${b.auAr}</div>d. ${b.d} AH${b.n ? `<br><small>${b.n}</small>` : ""}` });
  });
  authors.forEach((au) => {
    const b = byAuthor[au][0];
    mcq.push({ q: `In what year (AH) did ${au} die?`, a: b.d + " AH", o: years.filter((y) => y !== b.d + " AH"), x: `${au} — d. ${b.d} AH.` });
    mcq.push({ q: `Which author died in ${b.d} AH?`, a: au, o: authors.filter((x) => x !== au) });
    blanks.push({ t: `${au} died in the year ___ AH.`, a: [String(b.d)] });
  });

  // Hand-written questions about the relationships and descriptions
  const H = [
    ["The Ẓāhir al-Riwāya books are the works of which imam?", "Imām Muḥammad (d. 189)", "Imām Abū Yūsuf", "Imām Abū Ḥanīfa", "Imām al-Ṭaḥāwī"],
    ["What is the purpose of the Mutūn Muʿtabara (relied-upon texts)?", "To state the issues found in Ẓāhir al-Riwāya", "To give the hadith proofs for every ruling", "To comment on Nūr al-Īḍāḥ", "To list the differences between the four schools"],
    ["Which Ẓāhir al-Riwāya book is the original, overarching work?", "al-Mabsūṭ / al-Aṣl", "al-Jāmiʿ al-Kabīr", "al-Jāmiʿ al-Ṣaghīr", "al-Siyar al-Kabīr"],
    ["For whom did Imām Muḥammad write al-Jāmiʿ al-Ṣaghīr?", "Imām Abū Yūsuf", "Imām Abū Ḥanīfa", "Imām al-Ṭaḥāwī", "His students in general"],
    ["Roughly how much of al-Jāmiʿ al-Ṣaghīr comes from al-Mabsūṭ?", "About 95%", "About 50%", "About 75%", "None of it"],
    ["Which book shows Imām Muḥammad's prowess in naḥw (grammar)?", "al-Jāmiʿ al-Kabīr", "al-Jāmiʿ al-Ṣaghīr", "al-Mabsūṭ", "al-Siyar al-Kabīr"],
    ["Which Ẓāhir al-Riwāya book is on jihad?", "al-Siyar al-Kabīr", "al-Ziyādāt", "al-Jāmiʿ al-Kabīr", "al-Mabsūṭ"],
    ["According to the notes, which Ẓāhir al-Riwāya works do we not have?", "al-Ziyādāt and al-Siyar al-Kabīr", "al-Mabsūṭ and al-Jāmiʿ al-Ṣaghīr", "al-Jāmiʿ al-Kabīr and al-Jāmiʿ al-Ṣaghīr", "al-Mabsūṭ and al-Siyar al-Kabīr"],
    ["In the notes, what do “IM” and “IAY” stand for?", "Imām Muḥammad and Imām Abū Yūsuf", "Imām Mālik and Imām Abū Yaʿlā", "Imām al-Mawṣilī and Imām Abū Yūsuf", "Imām Muḥammad and Ibn ʿĀbidīn"],
    ["Which of these is NOT one of the four Mutūn Muʿtabara in the notes?", "Nūr al-Īḍāḥ", "al-Mukhtār", "Kanz al-Daqāʾiq", "Multaqā al-Abḥur"],
    ["Which two works are the “list-style” works?", "Khizānat al-Fiqh and al-Nutaf fī al-Fatāwā", "al-Mukhtār and al-Ikhtiyār", "Kanz al-Daqāʾiq and Tabyīn al-Ḥaqāʾiq", "Nūr al-Īḍāḥ and Marāqī al-Saʿādāt"],
    ["Who is known as Imām al-Hudā?", "Abū Layth al-Samarqandī", "Abū al-Ḥasan al-Sughdī", "Imām al-Ṭaḥāwī", "ʿAlāʾ al-Dīn al-Kāsānī"],
    ["How does al-Nutaf fī al-Fatāwā compare to Khizānat al-Fiqh?", "Very similar and list-heavy, but a little more extensive", "It is a commentary on it", "It is a shorter summary of it", "It is its base text"],
    ["Imdād al-Fattāḥ is a commentary on which text?", "Nūr al-Īḍāḥ", "Tanwīr al-Abṣār", "Kanz al-Daqāʾiq", "Multaqā al-Abḥur"],
    ["What is Marāqī al-Falāḥ?", "The concise version of Imdād al-Fattāḥ", "A gloss on Radd al-Muḥtār", "A commentary on al-Mukhtār", "The base text of Nūr al-Īḍāḥ"],
    ["Ḥāshiyat al-Ṭaḥṭāwī is a gloss on which work?", "Marāqī al-Falāḥ", "al-Durr al-Mukhtār", "Majmaʿ al-Anhur", "Tabyīn al-Ḥaqāʾiq"],
    ["Which chain is in the correct order (base text → commentary → gloss)?", "Tanwīr al-Abṣār → al-Durr al-Mukhtār → Radd al-Muḥtār", "al-Durr al-Mukhtār → Tanwīr al-Abṣār → Radd al-Muḥtār", "Radd al-Muḥtār → al-Durr al-Mukhtār → Tanwīr al-Abṣār", "Tanwīr al-Abṣār → Radd al-Muḥtār → al-Durr al-Mukhtār"],
    ["al-Durr al-Mukhtār is a commentary on which text?", "Tanwīr al-Abṣār", "al-Mukhtār", "Nūr al-Īḍāḥ", "Kanz al-Daqāʾiq"],
    ["Radd al-Muḥtār is a gloss on which work?", "al-Durr al-Mukhtār", "Tanwīr al-Abṣār", "Marāqī al-Falāḥ", "Multaqā al-Abḥur"],
    ["Majmaʿ al-Anhur is a commentary on which text?", "Multaqā al-Abḥur", "Kanz al-Daqāʾiq", "al-Mukhtār", "Mukhtaṣar al-Qudūrī"],
    ["Tabyīn al-Ḥaqāʾiq is a commentary on which text?", "Kanz al-Daqāʾiq", "Multaqā al-Abḥur", "al-Mukhtār", "Tanwīr al-Abṣār"],
    ["al-Ikhtiyār is a commentary on which text?", "al-Mukhtār", "Kanz al-Daqāʾiq", "Mukhtaṣar al-Qudūrī", "Nūr al-Īḍāḥ"],
    ["What is special about al-Mukhtār and al-Ikhtiyār?", "The same author (al-Mawṣilī) wrote both the text and its commentary", "Both were written by Imām Muḥammad", "Both are glosses on Radd al-Muḥtār", "Both are books of hadith"],
    ["Which work gives the proofs and underpinnings of rulings?", "Badāʾiʿ al-Ṣanāʾiʿ", "Khizānat al-Fiqh", "Nūr al-Īḍāḥ", "al-Hadiyya al-ʿAlāʾiyya"],
    ["Which work gives the hadith related to the issues, ordered by issue?", "Sharḥ Maʿānī al-Āthār", "Mukhtaṣar al-Ṭaḥāwī", "Badāʾiʿ al-Ṣanāʾiʿ", "Tabyīn al-Ḥaqāʾiq"],
    ["Which two works did Imām al-Ṭaḥāwī write?", "Mukhtaṣar and Sharḥ Maʿānī al-Āthār", "al-Mukhtār and al-Ikhtiyār", "Nūr al-Īḍāḥ and Marāqī al-Saʿādāt", "Kanz al-Daqāʾiq and Tabyīn al-Ḥaqāʾiq"],
    ["Which two base texts did al-Shurunbulālī write?", "Nūr al-Īḍāḥ and Marāqī al-Saʿādāt", "Tanwīr al-Abṣār and al-Durr al-Mukhtār", "al-Mukhtār and al-Ikhtiyār", "Multaqā al-Abḥur and Majmaʿ al-Anhur"],
    ["Which work is described simply as a “primer”?", "Kanz al-Daqāʾiq", "Badāʾiʿ al-Ṣanāʾiʿ", "Radd al-Muḥtār", "al-Mabsūṭ"],
    ["Who wrote al-Hadiyya al-ʿAlāʾiyya — and how is he different from the author of Radd al-Muḥtār?", "ʿAlāʾ al-Dīn ibn ʿĀbidīn (d. 1306); Radd al-Muḥtār is by Ibn ʿĀbidīn al-Shāmī (d. 1252)", "Ibn ʿĀbidīn al-Shāmī (d. 1252); they are the same person", "ʿAlāʾ al-Dīn al-Kāsānī (d. 587)", "ʿAlāʾ al-Dīn al-Ḥaṣkafī (d. 1088)"],
    ["Three authors share the name ʿAlāʾ al-Dīn. Which one wrote Badāʾiʿ al-Ṣanāʾiʿ?", "al-Kāsānī", "al-Ḥaṣkafī", "Ibn ʿĀbidīn", "al-Nasafī"],
    ["Which is the earliest of these works' authors?", "Imām Muḥammad (d. 189)", "Imām al-Ṭaḥāwī (d. 321)", "Abū Layth al-Samarqandī (d. 373)", "al-Qudūrī (d. 428)"],
    ["Which author died most recently?", "ʿAlāʾ al-Dīn ibn ʿĀbidīn (d. 1306)", "Ibn ʿĀbidīn al-Shāmī (d. 1252)", "al-Ḥaṣkafī (d. 1088)", "Shaykhī Zādah (d. 1078)"],
    ["Which of the four Mutūn Muʿtabara is the oldest?", "Mukhtaṣar al-Qudūrī (428)", "al-Mukhtār (683)", "Kanz al-Daqāʾiq (710)", "Multaqā al-Abḥur (956)"],
  ];
  H.forEach((r) => mcq.push({ q: r[0], a: r[1], o: r.slice(2) }));

  [
    ["Imdād al-Fattāḥ is a commentary on ___.", "Nur al-Idah"],
    ["The concise version of Imdād al-Fattāḥ is ___.", "Maraqi al-Falah|Maraqi l-Falah|Maraqi Falah"],
    ["The gloss on Marāqī al-Falāḥ is Ḥāshiyat ___.", "al-Tahtawi|Tahtawi"],
    ["al-Durr al-Mukhtār is a commentary on ___.", "Tanwir al-Absar"],
    ["Radd al-Muḥtār is a gloss on ___.", "al-Durr al-Mukhtar|Durr al-Mukhtar|al-Durr|Durr"],
    ["Majmaʿ al-Anhur is a commentary on ___.", "Multaqa al-Abhur|Multaqa"],
    ["Tabyīn al-Ḥaqāʾiq is a commentary on ___.", "Kanz al-Daqa'iq|Kanz al-Daqaiq|Kanz|the Kanz"],
    ["al-Ikhtiyār is a commentary on ___.", "al-Mukhtar|Mukhtar"],
    ["About ___% of al-Jāmiʿ al-Ṣaghīr comes from al-Mabsūṭ.", "95"],
    ["al-Jāmiʿ al-Ṣaghīr was written by Imām Muḥammad for Imām ___.", "Abu Yusuf|Abi Yusuf"],
    ["al-Jāmiʿ al-Kabīr shows Imām Muḥammad's prowess in ___.", "nahw|grammar|nahu"],
    ["al-Siyar al-Kabīr is on the topic of ___.", "jihad"],
    ["The other name of al-Mabsūṭ is al-___.", "Asl"],
    ["Abū Layth al-Samarqandī is known as Imām al-___.", "Huda"],
    ["The purpose of the Mutūn Muʿtabara is to state the issues found in ___.", "Zahir al-Riwaya|Zahir al-Riwayah|Zahir Riwaya"],
    ["Badāʾiʿ al-Ṣanāʾiʿ was written by ʿAlāʾ al-Dīn al-___.", "Kasani"],
    ["Kanz al-Daqāʾiq was written by Ḥāfiẓ al-Dīn al-___.", "Nasafi"],
    ["Nūr al-Īḍāḥ was written by Ḥasan ibn ʿAmmār al-___.", "Shurunbulali|Shurunbulaali|Shurunbulaly"],
    ["Multaqā al-Abḥur was written by Ibrāhīm al-___.", "Halabi"],
    ["Tanwīr al-Abṣār was written by Shihāb al-Dīn al-___.", "Timurtashi|Tumurtashi|Timurtashi al-Ghazzi"],
    ["Tabyīn al-Ḥaqāʾiq was written by Fakhr al-Dīn ʿUthmān al-___.", "Zayla'i|Zaylai|Zaylaee"],
    ["al-Nutaf fī al-Fatāwā was written by Abū al-Ḥasan al-___.", "Sughdi"],
    ["Majmaʿ al-Anhur was written by ʿAbd al-Raḥmān ___.", "Shaykhi Zadah|Shaykhi Zada|Shaykhizadah|Shaykh Zada|Shaykhi Zadeh"],
    ["Sharḥ Maʿānī al-Āthār was written by Imām al-___.", "Tahawi"],
  ].forEach((r) => blanks.push({ t: r[0], a: r[1].split("|") }));

  const pairs = [
    { p: "Match each work to its author", items: BOOKS.filter((b) => b.g !== "zr").map((b) => [b.t, b.au]) },
    { p: "Match each author to the year he died (AH)", items: authors.map((au) => [au, byAuthor[au][0].d + " AH"]) },
    { p: "Match the Arabic title to its transliteration", items: BOOKS.map((b) => [`<span class="ar">${b.ar}</span>`, b.t]), nocard: 1, noq: 1 },
    { p: "Match each commentary or gloss to the text it explains", items: [
      ["Imdād al-Fattāḥ", "Nūr al-Īḍāḥ"], ["Ḥāshiyat al-Ṭaḥṭāwī", "Marāqī al-Falāḥ"], ["al-Durr al-Mukhtār", "Tanwīr al-Abṣār"],
      ["Radd al-Muḥtār", "al-Durr al-Mukhtār"], ["Majmaʿ al-Anhur", "Multaqā al-Abḥur"], ["Tabyīn al-Ḥaqāʾiq", "Kanz al-Daqāʾiq"], ["al-Ikhtiyār", "al-Mukhtār"]], noq: 1 },
    { p: "Match each work to its description in the notes", items: [
      ["al-Mabsūṭ / al-Aṣl", "The original, overarching work"], ["al-Jāmiʿ al-Ṣaghīr", "Written for Imām Abū Yūsuf"], ["al-Jāmiʿ al-Kabīr", "Shows prowess in naḥw"],
      ["al-Siyar al-Kabīr", "On jihad"], ["Khizānat al-Fiqh", "List form for everything"], ["Badāʾiʿ al-Ṣanāʾiʿ", "Proofs + underpinnings of rulings"],
      ["Sharḥ Maʿānī al-Āthār", "Hadith ordered by issue"], ["Mukhtaṣar al-Ṭaḥāwī", "Fiqhī issues in the madhhab"], ["Kanz al-Daqāʾiq", "Primer"]], noq: 1, nocard: 1 },
  ];
  const sorts = [
    { p: "Which group does the work belong to?", b: {
      "Ẓāhir al-Riwāya": BOOKS.filter((b) => b.g === "zr").map((b) => b.t),
      "Mutūn Muʿtabara": BOOKS.filter((b) => b.g === "mm").map((b) => b.t),
      "List-style works": BOOKS.filter((b) => b.g === "ls").map((b) => b.t),
      "Commentary / gloss": ["Imdād al-Fattāḥ", "Marāqī al-Falāḥ", "Ḥāshiyat al-Ṭaḥṭāwī", "al-Durr al-Mukhtār", "Radd al-Muḥtār", "Majmaʿ al-Anhur", "al-Ikhtiyār", "Tabyīn al-Ḥaqāʾiq"] } },
    { p: "Who is the author?", b: {
      "Imām Muḥammad": ["al-Mabsūṭ", "al-Jāmiʿ al-Ṣaghīr", "al-Jāmiʿ al-Kabīr", "al-Siyar al-Kabīr", "al-Ziyādāt"],
      "al-Shurunbulālī": ["Nūr al-Īḍāḥ", "Marāqī al-Saʿādāt"],
      "al-Ṭaḥāwī": ["Mukhtaṣar (on fiqhī issues)", "Sharḥ Maʿānī al-Āthār"],
      "al-Mawṣilī": ["al-Mukhtār", "al-Ikhtiyār"] }, noq: 1 },
    { p: "Before or after the year 700 AH?", b: {
      "Died before 700": ["Imām Muḥammad", "al-Ṭaḥāwī", "Abū Layth al-Samarqandī", "al-Qudūrī", "al-Sughdī", "al-Kāsānī", "al-Mawṣilī"],
      "Died after 700": ["al-Nasafī", "al-Zaylaʿī", "Ibrāhīm al-Ḥalabī", "al-Timurtāshī", "al-Shurunbulālī", "Shaykhī Zādah", "al-Ḥaṣkafī", "Ibn ʿĀbidīn al-Shāmī"] }, noq: 1, nocard: 1 },
  ];

  CHAINS.forEach((c) => cards.push({ f: `Commentary chain starting from<br><strong>${c[0]}</strong>`, b: c.join(" → ") }));
  cards.push({ f: "What are the Ẓāhir al-Riwāya books?", b: "The works of Imām Muḥammad (d. 189): al-Mabsūṭ / al-Aṣl, al-Jāmiʿ al-Ṣaghīr, al-Jāmiʿ al-Kabīr, al-Ziyādāt / Ziyādāt al-Ziyādāt, al-Siyar al-Kabīr" });
  cards.push({ f: "What are the four Mutūn Muʿtabara, and what is their purpose?", b: "al-Mukhtār, Kanz al-Daqāʾiq, Mukhtaṣar al-Qudūrī, Multaqā al-Abḥur — they state the issues found in Ẓāhir al-Riwāya" });

  // Reference table for the cheat sheet
  let sheet = "";
  ["zr", "mm", "ls", "ww"].forEach((g) => {
    sheet += `<h3>${GROUP_NAMES[g]}</h3>`;
    if (g === "zr") sheet += `<p class="muted">The works of Imām Muḥammad (d. 189 AH). “IM” = Imām Muḥammad, “IAY” = Imām Abū Yūsuf.</p>`;
    if (g === "mm") sheet += `<p class="muted">Purpose: to state the issues found in Ẓāhir al-Riwāya.</p>`;
    sheet += `<div class="tablewrap"><table><thead><tr><th>Book</th><th>Author</th><th>Died</th><th>Notes</th></tr></thead><tbody>`;
    BOOKS.filter((b) => b.g === g).forEach((b) => {
      sheet += `<tr><td><span class="ar">${b.ar}</span><br>${b.t}</td><td><span class="ar">${b.auAr}</span><br>${b.au}</td><td>${b.d}${b.star ? "*" : ""}</td><td>${b.n}</td></tr>`;
    });
    sheet += `</tbody></table></div>`;
  });
  sheet += `<p class="muted">*Written as “P.” rather than “D.” in the notes.</p><h3>Commentary chains</h3><ul>${CHAINS.map((c) => `<li>${c.join(" → ")}</li>`).join("")}</ul>`;

  return { id: "texts", group: "Ḥanafī Texts", title: "Books & Authors", sub: "The 3-page notes", mcq, blanks, cards, pairs, sorts, sheet, raw: true };
}
