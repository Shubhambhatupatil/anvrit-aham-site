// Sanskrit entered from an AI model's memory: verify against a scholarly edition before relying on it.
// Meanings are original summaries, not published translations.
export const PASSAGES = [
 { ref:'Bhagavad Gita 2.47', keys:'gita karma duty कर्म गीता', sa:'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥', iast:'karmaṇy evādhikāras te mā phaleṣu kadācana',
   en:'Your claim is to the action, not its results. Do not act only for reward, and do not cling to inaction.', hi:'तुम्हारा अधिकार कर्म पर है, फल पर नहीं। केवल फल के लिए कर्म न करो और अकर्म से भी आसक्त न हो।', mr:'तुझा अधिकार कर्मावर आहे, फळावर नाही. केवळ फळासाठी कर्म करू नकोस आणि अकर्मातही अडकू नकोस.' },
 { ref:'Chandogya Upanishad 6.8.7', keys:'atman brahman advaita dvaita vedanta tat tvam asi आत्मा', sa:'तत्त्वमसि', iast:'tat tvam asi',
   en:'“That you are.” Advaita reads it as identity of self and Brahman; Vishishtadvaita as the self depending on Brahman as its body does on it; Madhva’s Dvaita reads the text so that self and God remain distinct.', hi:'“वह तुम हो।” अद्वैत इसे आत्मा और ब्रह्म की एकता मानता है; विशिष्टाद्वैत आत्मा को ब्रह्म पर आश्रित अंश; मध्व का द्वैत आत्मा और ईश्वर को भिन्न मानता है।', mr:'“ते तू आहेस.” अद्वैत याला आत्मा-ब्रह्म ऐक्य मानते; विशिष्टाद्वैत आत्म्याला ब्रह्मावर अवलंबून मानते; मध्वांचे द्वैत आत्मा व ईश्वर भिन्न मानते.' },
 { ref:'Brihadaranyaka Upanishad 1.4.10', keys:'aham brahman self अहं ब्रह्म', sa:'अहं ब्रह्मास्मि', iast:'ahaṃ brahmāsmi',
   en:'“I am Brahman.” A statement about the deepest self, interpreted differently by Vedanta schools. It is not a claim about this software.', hi:'“मैं ब्रह्म हूँ।” यह गहनतम आत्मा के बारे में कथन है, जिसकी व्याख्या वेदांत के मत अलग-अलग करते हैं। यह इस सॉफ़्टवेयर के बारे में दावा नहीं है।', mr:'“मी ब्रह्म आहे.” हे अंतरात्म्याविषयीचे विधान आहे; वेदांत संप्रदाय त्याचे वेगवेगळे अर्थ लावतात. हा या सॉफ्टवेअरविषयी दावा नाही.' },
 { ref:'Yoga Sutra 1.2', keys:'yoga patanjali mind meditation योग', sa:'योगश्चित्तवृत्तिनिरोधः', iast:'yogaś citta-vṛtti-nirodhaḥ',
   en:'Yoga is the stilling of the movements of the mind.', hi:'योग चित्त की वृत्तियों का निरोध है।', mr:'योग म्हणजे चित्ताच्या वृत्तींचा निरोध.' },
 { ref:'Rigveda 1.1.1', keys:'veda rigveda agni वेद अग्नि', sa:'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम्। होतारं रत्नधातमम्॥', iast:'agnim īḷe purohitaṃ yajñasya devam ṛtvijam',
   en:'The opening praise of Agni as priest of the sacrifice and bestower of treasures.', hi:'यज्ञ के पुरोहित और रत्न देने वाले अग्नि की आरंभिक स्तुति।', mr:'यज्ञाचा पुरोहित व रत्ने देणाऱ्या अग्नीची आरंभीची स्तुती.' }
];
export const search = q => {
  const words = q.toLowerCase().split(/[\s,.?]+/).filter(w => w.length > 2);
  return PASSAGES.filter(p => words.some(w => `${p.ref} ${p.keys} ${p.iast}`.toLowerCase().includes(w)));
};
