export type DailyCategory = 'global' | 'leaders' | 'festivals' | 'daily';
export interface DailyOccasion { id: string; monthDay: string; title: string; category: DailyCategory; description: string; source: string }
export const DAILY_CATEGORIES: {id: DailyCategory; label: string}[] = [
 {id:'global',label:'Student & Global Days'}, {id:'leaders',label:'Freedom Fighters & Icons'},
 {id:'festivals',label:'Festivals & Campus'}, {id:'daily',label:'Daily School Life'},
];
export const DAILY_SCHEDULE_UTC = '30 3 * * *';
export const DAILY_TIME_LABEL = '9:00 AM • India time';
export function schoolDate(now = new Date()): string {
 const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const value=(key:string)=>parts.find(p=>p.type===key)?.value ?? '';
 return `${value('year')}-${value('month')}-${value('day')}`;
}
// Fixed civil dates only. Lunar festivals and campus events require a staff-confirmed date for that year.
const leaderRows: [string,string,string,string?][] = [
 ['01-03','Savitribai Phule','Birth anniversary','Savitribai_Phule'],['01-03','Rani Velu Nachiyar','Birth anniversary','Velu_Nachiyar'],
 ['01-04','Louis Braille','Birth anniversary','Louis_Braille'],['01-06','Veerapandiya Kattabomman','Birth anniversary','Veerapandiya_Kattabomman'],
 ['01-12','Swami Vivekananda','Birth anniversary','Swami_Vivekananda'],['01-23','Netaji Subhas Chandra Bose','Birth anniversary','Subhas_Chandra_Bose'],
 ['01-28','Lala Lajpat Rai','Birth anniversary','Lala_Lajpat_Rai'],['01-30','Mahatma Gandhi','Death anniversary','Mahatma_Gandhi'],
 ['02-04','Rosa Parks','Birth anniversary','Rosa_Parks'],['02-11','Thomas Edison','Birth anniversary','Thomas_Edison'],
 ['02-12','Abraham Lincoln','Birth anniversary','Abraham_Lincoln'],['02-13','Sarojini Naidu','Birth anniversary','Sarojini_Naidu'],
 ['02-19','Chhatrapati Shivaji Maharaj','Birth anniversary','Shivaji'],['02-22','George Washington','Birth anniversary','George_Washington'],
 ['02-27','Chandra Shekhar Azad','Death anniversary','Chandra_Shekhar_Azad'],
 ['03-03','Alexander Graham Bell','Birth anniversary','Alexander_Graham_Bell'],['03-10','Savitribai Phule','Death anniversary','Savitribai_Phule'],
 ['03-14','Albert Einstein','Birth anniversary','Albert_Einstein'],['03-23','Bhagat Singh, Rajguru & Sukhdev','Martyrs’ Day','Bhagat_Singh'],
 ['04-11','Jyotirao Phule','Birth anniversary','Jyotirao_Phule'],['04-14','Dr. B. R. Ambedkar','Birth anniversary','B._R._Ambedkar'],
 ['04-18','Albert Einstein','Death anniversary','Albert_Einstein'],['04-23','William Shakespeare','Traditional birthday observance','William_Shakespeare'],
 ['05-07','Rabindranath Tagore','Birth anniversary (Gregorian calendar)','Rabindranath_Tagore'],['05-12','Florence Nightingale','Birth anniversary','Florence_Nightingale'],
 ['05-27','Jawaharlal Nehru','Death anniversary','Jawaharlal_Nehru'],
 ['06-18','Rani Lakshmibai','Death anniversary','Rani_of_Jhansi'],['06-23','Alan Turing','Birth anniversary','Alan_Turing'],
 ['06-27','Helen Keller','Birth anniversary','Helen_Keller'],
 ['07-04','Swami Vivekananda','Death anniversary','Swami_Vivekananda'],['07-10','Nikola Tesla','Birth anniversary','Nikola_Tesla'],
 ['07-15','K. Kamaraj','Birth anniversary','K._Kamaraj'],['07-18','Nelson Mandela','Birth anniversary','Nelson_Mandela'],
 ['07-23','Bal Gangadhar Tilak','Birth anniversary','Bal_Gangadhar_Tilak'],['07-23','Chandra Shekhar Azad','Birth anniversary','Chandra_Shekhar_Azad'],
 ['07-27','Dr. A. P. J. Abdul Kalam','Death anniversary','A._P._J._Abdul_Kalam'],
 ['08-02','Pingali Venkayya','Birth anniversary','Pingali_Venkayya'],['08-07','Rabindranath Tagore','Death anniversary','Rabindranath_Tagore'],
 ['08-12','Vikram Sarabhai','Birth anniversary','Vikram_Sarabhai'],['08-15','Sri Aurobindo','Birth anniversary','Sri_Aurobindo'],
 ['08-26','Mother Teresa','Birth anniversary','Mother_Teresa'],['08-29','Major Dhyan Chand','Birth anniversary','Dhyan_Chand'],
 ['09-05','Dr. Sarvepalli Radhakrishnan','Birth anniversary','Sarvepalli_Radhakrishnan'],['09-05','V. O. Chidambaram Pillai','Birth anniversary','V._O._Chidambaram_Pillai'],
 ['09-11','Subramania Bharati','Death anniversary','Subramania_Bharati'],['09-15','Sir M. Visvesvaraya','Birth anniversary','M._Visvesvaraya'],
 ['09-28','Bhagat Singh','Birth anniversary','Bhagat_Singh'],
 ['10-02','Mahatma Gandhi','Birth anniversary','Mahatma_Gandhi'],['10-02','Lal Bahadur Shastri','Birth anniversary','Lal_Bahadur_Shastri'],
 ['10-05','Vallalar (Ramalinga Adigal)','Birth anniversary','Ramalinga_Swamigal'],['10-15','Dr. A. P. J. Abdul Kalam','Birth anniversary','A._P._J._Abdul_Kalam'],
 ['10-30','Homi J. Bhabha','Birth anniversary','Homi_J._Bhabha'],['10-31','Sardar Vallabhbhai Patel','Birth anniversary','Vallabhbhai_Patel'],
 ['11-07','Sir C. V. Raman','Birth anniversary','C._V._Raman'],['11-07','Marie Curie','Birth anniversary','Marie_Curie'],
 ['11-14','Jawaharlal Nehru','Birth anniversary','Jawaharlal_Nehru'],['11-15','Birsa Munda','Birth anniversary','Birsa_Munda'],
 ['11-19','Rani Lakshmibai','Birth anniversary','Rani_of_Jhansi'],['11-24','Lachit Borphukan','Birth anniversary observance','Lachit_Borphukan'],
 ['11-30','Jagadish Chandra Bose','Birth anniversary','Jagadish_Chandra_Bose'],
 ['12-03','Dr. Rajendra Prasad','Birth anniversary','Rajendra_Prasad'],['12-03','Khudiram Bose','Birth anniversary','Khudiram_Bose'],
 ['12-06','Dr. B. R. Ambedkar','Death anniversary','B._R._Ambedkar'],['12-11','Mahakavi Subramania Bharati','Birth anniversary','Subramania_Bharati'],
 ['12-22','Srinivasa Ramanujan','Birth anniversary','Srinivasa_Ramanujan'],['12-25','Atal Bihari Vajpayee','Birth anniversary','Atal_Bihari_Vajpayee'],
];
const dayRows: [string,string,string?][] = [
 ['01-04','World Braille Day','https://www.un.org/en/observances/braille-day'],['01-12','National Youth Day'],['01-24','International Day of Education','https://www.un.org/en/observances/education-day'],['01-24','National Girl Child Day'],['01-25','National Voters’ Day'],['01-30','Martyrs’ Day (India)'],
 ['02-02','World Wetlands Day','https://www.un.org/en/observances/world-wetlands-day'],['02-04','World Cancer Day'],['02-11','International Day of Women and Girls in Science','https://www.un.org/en/observances/women-and-girls-in-science-day'],['02-13','World Radio Day'],['02-21','International Mother Language Day','https://www.un.org/en/observances/mother-language-day'],['02-28','National Science Day'],
 ['03-03','World Wildlife Day','https://www.un.org/en/observances/world-wildlife-day'],['03-08','International Women’s Day','https://www.un.org/en/observances/womens-day'],['03-14','International Day of Mathematics'],['03-20','International Day of Happiness','https://www.un.org/en/observances/happiness-day'],['03-21','International Day of Forests','https://www.un.org/en/observances/forests-and-trees-day'],['03-21','World Poetry Day'],['03-22','World Water Day','https://www.un.org/en/observances/water-day'],['03-23','World Meteorological Day'],['03-24','World Tuberculosis Day'],
 ['04-02','World Autism Awareness Day','https://www.un.org/en/observances/autism-day'],['04-06','International Day of Sport for Development and Peace'],['04-07','World Health Day'],['04-18','International Day for Monuments and Sites'],['04-22','International Mother Earth Day','https://www.un.org/en/observances/earth-day'],['04-23','World Book and Copyright Day'],['04-24','National Panchayati Raj Day'],
 ['05-01','International Workers’ Day'],['05-03','World Press Freedom Day'],['05-08','World Red Cross and Red Crescent Day'],['05-11','National Technology Day'],['05-12','International Nurses Day'],['05-15','International Day of Families','https://www.un.org/en/observances/international-day-of-families'],['05-20','World Bee Day','https://www.un.org/en/observances/bee-day'],['05-21','World Day for Cultural Diversity for Dialogue and Development'],['05-22','International Day for Biological Diversity'],['05-31','World No Tobacco Day'],
 ['06-01','Global Day of Parents'],['06-05','World Environment Day','https://www.un.org/en/observances/environment-day'],['06-07','World Food Safety Day'],['06-08','World Oceans Day'],['06-12','World Day Against Child Labour'],['06-14','World Blood Donor Day'],['06-21','International Day of Yoga','https://www.un.org/en/observances/yoga-day'],['06-21','World Music Day'],['06-26','International Day against Drug Abuse and Illicit Trafficking'],
 ['07-01','National Doctors’ Day (India)'],['07-11','World Population Day'],['07-15','World Youth Skills Day'],['07-18','Nelson Mandela International Day'],['07-20','World Chess Day','https://www.un.org/en/observances/world-chess-day'],['07-26','Kargil Vijay Diwas'],['07-28','World Hepatitis Day'],['07-29','International Tiger Day'],['07-30','International Day of Friendship','https://www.un.org/en/observances/friendship-day'],
 ['08-07','National Handloom Day'],['08-09','International Day of the World’s Indigenous Peoples'],['08-12','International Youth Day'],['08-19','World Humanitarian Day'],['08-20','Sadbhavana Diwas'],['08-29','National Sports Day (India)'],
 ['09-05','Teachers’ Day (India)'],['09-05','International Day of Charity'],['09-08','International Literacy Day'],['09-14','Hindi Diwas'],['09-15','Engineers’ Day (India)'],['09-16','International Day for the Preservation of the Ozone Layer'],['09-21','International Day of Peace','https://www.un.org/en/observances/international-day-peace'],['09-23','International Day of Sign Languages'],['09-27','World Tourism Day'],['09-29','World Heart Day'],
 ['10-01','International Day of Older Persons'],['10-02','International Day of Non-Violence','https://www.un.org/en/observances/non-violence-day'],['10-04','World Animal Day'],['10-05','World Teachers’ Day'],['10-08','Indian Air Force Day'],['10-10','World Mental Health Day'],['10-11','International Day of the Girl Child'],['10-13','International Day for Disaster Risk Reduction'],['10-16','World Food Day'],['10-17','International Day for the Eradication of Poverty'],['10-24','United Nations Day'],['10-31','National Unity Day (India)'],
 ['11-07','National Cancer Awareness Day'],['11-10','World Science Day for Peace and Development'],['11-11','National Education Day (India)'],['11-14','Children’s Day (India)'],['11-14','World Diabetes Day'],['11-15','Janjatiya Gaurav Divas'],['11-16','International Day for Tolerance'],['11-19','World Toilet Day'],['11-20','World Children’s Day'],['11-21','World Television Day'],['11-26','Constitution Day (India)'],
 ['12-01','World AIDS Day'],['12-02','National Pollution Control Day'],['12-03','International Day of Persons with Disabilities','https://www.un.org/en/observances/day-of-persons-with-disabilities'],['12-04','Indian Navy Day'],['12-05','World Soil Day','https://www.un.org/en/observances/world-soil-day'],['12-07','Armed Forces Flag Day (India)'],['12-10','Human Rights Day'],['12-11','International Mountain Day'],['12-14','National Energy Conservation Day'],['12-16','Vijay Diwas'],['12-18','International Migrants Day'],['12-22','National Mathematics Day (India)'],['12-23','National Farmers’ Day (India)'],
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const DAILY_OCCASIONS: DailyOccasion[] = [
 ...leaderRows.map(([monthDay,name,anniversary,page])=>({id:slug(`${monthDay}-${name}-${anniversary}`),monthDay,title:`${name} — ${anniversary}`,category:'leaders' as const,description:`Honouring ${name}; inspiring young minds to learn, serve and contribute with integrity.`,source:`https://en.wikipedia.org/wiki/${page}`})),
 ...dayRows.map(([monthDay,title,source])=>({id:slug(`${monthDay}-${title}`),monthDay,title,category:'global' as const,description:`Learning together through ${title}, with kindness, curiosity and respect for everyone.`,source:source ?? `https://en.wikipedia.org/wiki/${title.replace(/ /g,'_')}`})),
 ...[['01-26','Republic Day'],['08-15','Independence Day'],['12-25','Christmas']].map(([monthDay,title])=>({id:slug(title),monthDay,title,category:'festivals' as const,description:`Nethaji Vidhyalayam joins in the spirit of ${title}, nurturing unity, joy and respect.`,source:`https://en.wikipedia.org/wiki/${title.replace(/ /g,'_')}`})),
];
const dailyThemes = ['Every Child Deserves a Place to Shine','Kindness Makes Our School Stronger','Curious Minds, Bright Futures','Healthy Children, Happy Learning','Protect Our Soil, Grow Our Future','Read, Imagine, Discover','Together We Learn and Grow'];
export function occasionsForDate(date:string, categories:DailyCategory[]=DAILY_CATEGORIES.map(c=>c.id), extras:DailyOccasion[]=[]):DailyOccasion[] {
 const monthDay=date.slice(5);
 const matches=[...DAILY_OCCASIONS.filter(o=>o.monthDay===monthDay),...extras].filter(o=>categories.includes(o.category));
 if(matches.length || !categories.includes('daily')) return matches;
 const day=Math.floor(Date.parse(`${date}T00:00:00Z`)/86400000);
 const title=dailyThemes[((day%7)+7)%7];
 return [{id:`daily-${date}`,monthDay,title,category:'daily',description:'Nurturing values, creativity, care for nature and joyful learning at Nethaji Vidhyalayam.',source:''}];
}
export function dailyRunDecision(settings:{enabled:boolean;pause_reason:string}, manual:boolean):'run'|'off'|'paused' {
 if(settings.pause_reason) return 'paused';
 return settings.enabled || manual ? 'run' : 'off';
}
export function dailyPosterContent(date:string, occasions:DailyOccasion[]) {
 const primary=occasions[0];
 if(!primary) throw new Error('No occasion selected');
 const titles=occasions.map(o=>o.title);
 const title=primary.title.slice(0,100);
 const subtitle=occasions.length>1?`Today we honour ${occasions.length} leaders & occasions`:'Learn • Celebrate • Inspire';
 const greeting=occasions.length>1?`${primary.description} Also today: ${titles.slice(1).join('; ')}.`.slice(0,400):primary.description;
 const footer='NETHAJI VIDHYALAYAM NURSERY AND PRIMARY SCHOOL\n5/325, Rajiv Nagar, S.Kolathur Main Road, S.Kolathur Post, Kovilambakkam, Chennai - 600129\n9841594945 / 6380967675\nhttps://nethajividhyalayam.org';
 const captionEn=`${date} • Today's leaders & occasions\n\n${occasions.map(o=>`${o.title}\n${o.description}`).join('\n\n')}\n\n${footer}\n\n#NethajiVidhyalayam #Kovilambakkam #LearningTogether`;
 const captionTa=`${date} • இன்றைய தலைவர்கள் மற்றும் சிறப்பு நாட்கள்\n\n${titles.join('\n')}\n\nஅறிவு, அன்பு, ஒற்றுமை மற்றும் சேவை உணர்வுடன் நம் குழந்தைகளின் எதிர்காலத்தை வளர்ப்போம்.\n\nநேதாஜி வித்யாலயம் நர்சரி மற்றும் பிரைமரி பள்ளி\n${footer}\n\n#NethajiVidhyalayam #Kovilambakkam`;
 const scene=primary.category==='leaders'?`Dignified fine-art portrait tribute to ${primary.title.split(' — ')[0]}, accurate respectful historical likeness, with young Indian pupils respectfully learning about the leader, calm school assembly.`:primary.category==='global'?`Bright editorial Indian primary school classroom scene celebrating ${primary.title}, children engaged in age-appropriate inclusive activities, clear subjects, natural light.`:`Joyful Indian primary school children enjoying ${primary.title}, warm daylight, clean school campus and garden.`;
 return {title,subtitle,greeting,captionEn,captionTa,presetId:primary.id,themeId:'patriotic-tri',eventDate:date,eventTime:'9:00 AM IST',location:'School Campus, Kovilambakkam',aiPrompt:scene};
}
