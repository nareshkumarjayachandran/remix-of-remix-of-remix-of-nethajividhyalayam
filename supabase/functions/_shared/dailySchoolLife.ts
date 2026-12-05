// Shared by Studio and the unattended broadcaster; dates are India civil YYYY-MM-DD.
export const SCHOOL_LIFE_WEEK = [
  {day:'Sunday', title:'Family, Gratitude & Caring for Nature', message:'Together We Learn and Grow', focus:'Enjoy family reading, express gratitude and care for plants at home.', focusTa:'குடும்பத்துடன் வாசித்து, நன்றி தெரிவித்து, வீட்டில் செடிகளைப் பராமரிப்போம்.', scene:'Children reading with their families and watering home garden plants, a relaxed Sunday at home, no school assembly.'},
  {day:'Monday', title:'Monday Values & Morning Assembly', message:'Every Child Deserves a Place to Shine', focus:'Begin the week with kindness, discipline and a positive thought.', focusTa:'அன்பு, ஒழுக்கம், நல்ல சிந்தனையுடன் வாரத்தைத் தொடங்குவோம்.', scene:'Primary school morning assembly, pupils listening attentively to a teacher sharing a positive thought, inclusive and encouraging.'},
  {day:'Tuesday', title:'Phonics, Rhymes & Language Fun', message:'Kindness Makes Our School Stronger', focus:'Explore sounds, rhymes and friendly conversations through joyful language activities.', focusTa:'ஒலிகள், பாடல்கள், இனிய உரையாடல்கள் மூலம் மகிழ்ச்சியாக மொழியைக் கற்போம்.', scene:'Young children practising phonics with picture cards, singing action rhymes and reading picture books with a teacher.'},
  {day:'Wednesday', title:'Curious Minds: Math & Nature Discovery', message:'Curious Minds, Bright Futures', focus:'Discover numbers and nature through counting games and hands-on exploration.', focusTa:'எண்ணும் விளையாட்டுகள், நேரடி செயல்பாடுகள் மூலம் கணிதத்தையும் இயற்கையையும் அறிந்துகொள்வோம்.', scene:'Pupils sorting colourful counting objects and observing seedlings with magnifying glasses, age-appropriate hands-on discovery.'},
  {day:'Thursday', title:'Active Child – Active Bharat: Yoga & Play', message:'Healthy Children, Happy Learning', focus:'Build balance, teamwork and healthy habits with gentle yoga and active play.', focusTa:'எளிய யோகா, விளையாட்டுகள் மூலம் சமநிலை, குழு ஒற்றுமை, நல்ல பழக்கங்களை வளர்ப்போம்.', scene:'Supervised primary-school children doing gentle age-appropriate yoga and cooperative outdoor games on a safe campus.'},
  {day:'Friday', title:'Heritage, Culture & Moral Values', message:'Protect Our Soil, Grow Our Future', focus:'Share moral stories, respect our heritage and practise kindness towards people and nature.', focusTa:'நீதிக் கதைகளைப் பகிர்ந்து, மரபைப் போற்றி, மனிதர்களிடமும் இயற்கையிடமும் அன்பு காட்டுவோம்.', scene:'Teacher telling a moral story with Indian cultural picture cards, children listening in a colourful reading circle, care for nature.'},
  {day:'Saturday', title:'Creative Arts, Crafts & Library Hour', message:'Read, Imagine, Discover', focus:'Read, draw and make simple crafts to nurture imagination and creativity.', focusTa:'வாசிப்பு, ஓவியம், எளிய கைவினைகள் மூலம் கற்பனையையும் படைப்பாற்றலையும் வளர்ப்போம்.', scene:'Children creating clay models and colourful paper crafts beside a library picture-book corner, cheerful creative learning.'},
] as const;

// Tamil original checked against numbered source pages. Meanings are our child-friendly paraphrases, not quoted translations.
export const SCHOOL_LIFE_KURALS = [
  {number:100, lines:['இனிய உளவாக இன்னாத கூறல்','கனிஇருப்பக் காய்கவர்ந் தற்று.'], meaningTa:'இனிமையாகப் பேச முடிந்தும் கடுமையாகப் பேசுவது, பழுத்த கனியை விடுத்துக் காயைத் தேர்வது போன்றது.', meaningEn:'Choose kind words over harsh ones, as you would choose ripe fruit over unripe fruit.'},
  {number:108, lines:['நன்றி மறப்பது நன்றன்று நன்றல்லது','அன்றே மறப்பது நன்று.'], meaningTa:'நமக்குச் செய்த நன்மையை நினைவில் கொள்ள வேண்டும்; தீமையை விரைவில் மறப்பது நல்லது.', meaningEn:'Remember kindness received; let go of hurtful things.'},
  {number:129, lines:['தீயினால் சுட்டபுண் உள்ளாறும் ஆறாதே','நாவினால் சுட்ட வடு.'], meaningTa:'நெருப்பால் ஏற்பட்ட காயம் ஆறலாம்; கடுஞ்சொல் ஏற்படுத்திய காயம் எளிதில் ஆறாது.', meaningEn:'A burn may heal, but hurtful words can leave a lasting wound.'},
  {number:200, lines:['சொல்லுக சொல்லிற் பயனுடைய சொல்லற்க','சொல்லிற் பயனிலாச் சொல்.'], meaningTa:'பயனுள்ள சொற்களைப் பேசுங்கள்; பயனில்லாத சொற்களைத் தவிருங்கள்.', meaningEn:'Speak words that are useful, not words that serve no purpose.'},
  {number:391, lines:['கற்க கசடறக் கற்பவை கற்றபின்','நிற்க அதற்குத் தக.'], meaningTa:'கற்க வேண்டியவற்றைத் தெளிவாகக் கற்று, அதன்படி வாழுங்கள்.', meaningEn:'Learn carefully, then live by what you have learned.'},
  {number:396, lines:['தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக்','கற்றனைத் தூறும் அறிவு.'], meaningTa:'மணற்கிணற்றைத் தோண்டத் தோண்ட நீர் ஊறும்; கற்கக் கற்க அறிவு பெருகும்.', meaningEn:'As digging reveals water, continued learning brings more wisdom.'},
  {number:400, lines:['கேடில் விழுச்செல்வம் கல்வி ஒருவற்கு','மாடல்ல மற்றை யவை.'], meaningTa:'கல்வி அழியாத சிறந்த செல்வம்; மற்ற செல்வங்கள் அதற்கு இணை அல்ல.', meaningEn:'Learning is lasting wealth, greater than other possessions.'},
  {number:595, lines:['வெள்ளத் தனைய மலர்நீட்டம் மாந்தர்தம்','உள்ளத் தனையது உயர்வு.'], meaningTa:'நீரின் ஆழத்துக்கு ஏற்ப தாமரை உயரும்; மன உறுதிக்கு ஏற்ப மனிதர் உயர்வர்.', meaningEn:'Like a lotus rising with the water, a person rises through inner strength.'},
  {number:611, lines:['அருமை உடைத்தென்று அசாவாமை வேண்டும்','பெருமை முயற்சி தரும்.'], meaningTa:'ஒரு செயல் கடினம் என்று தளர வேண்டாம்; முயற்சி பெருமையைத் தரும்.', meaningEn:'Do not give up because something is difficult; effort brings achievement.'},
  {number:667, lines:['உருவுகண்டு எள்ளாமை வேண்டும் உருள்பெருந்தேர்க்கு','அச்சாணி அன்னார் உடைத்து.'], meaningTa:'தோற்றத்தை வைத்து யாரையும் இகழாதீர்கள்; பெரிய தேருக்கும் சிறிய அச்சாணி தேவை.', meaningEn:'Do not judge by appearance; even a great chariot needs a small pin.'},
] as const;

function civilDay(date:string) {
  const value=new Date(`${date}T00:00:00Z`);
  if(!Number.isFinite(value.getTime()) || value.toISOString().slice(0,10)!==date) throw new Error('Choose a valid school-life date');
  return value;
}
export function schoolLifeForDate(date:string) {
  const value=civilDay(date);
  const index=Math.floor(value.getTime()/86400000);
  const kural=SCHOOL_LIFE_KURALS[((index%SCHOOL_LIFE_KURALS.length)+SCHOOL_LIFE_KURALS.length)%SCHOOL_LIFE_KURALS.length];
  return {theme:SCHOOL_LIFE_WEEK[value.getUTCDay()], kural:{...kural, source:`https://www.thirukkural.net/ta/kural/kural-${String(kural.number).padStart(4,'0')}.html`}};
}
export function schoolLifeWisdomCaption(date:string, language:'en'|'ta') {
  const {kural}=schoolLifeForDate(date);
  return `${language==='ta'?'இன்றைய திருக்குறள்':'Daily Thirukkural'} • ${kural.number}\n${kural.lines.join('\n')}\n\nஎளிய பொருள்: ${kural.meaningTa}\nSimple meaning: ${kural.meaningEn}\n${language==='ta'?'மூலம்':'Verse source'}: ${kural.source}`;
}
// Refresh regenerates edited captions without losing wisdom, even when the banner date strip is hidden.
export function retainSchoolLifeWisdom(captions:{captionEn:string;captionTa:string}, presetId:string) {
  const match=/^daily-(\d{4}-\d{2}-\d{2})$/.exec(presetId);
  if(!match) return captions;
  return {captionEn:`${captions.captionEn}\n\n${schoolLifeWisdomCaption(match[1],'en')}`,captionTa:`${captions.captionTa}\n\n${schoolLifeWisdomCaption(match[1],'ta')}`};
}
