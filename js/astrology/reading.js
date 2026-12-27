// Turns a chart into a plain-language reading. Every line is written for this page and describes what
// astrology traditionally says; none of it is a scientific finding.
const Reading = (function () {
  const C = typeof module !== 'undefined' ? require('./chart-core.js') : ChartCore;
  const RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'];
  const ELEMENT_TEXT = {
    Fire: 'energy, confidence and a wish to get moving', Earth: 'practicality, patience and results you can touch',
    Air: 'ideas, conversation and seeing several sides', Water: 'feeling, memory and reading the room' };

  const HOUSES = [
    ['Self and first impressions', 'your identity and the image you present'],
    ['Money and what you value', 'money, possessions and self-worth'],
    ['Communication and everyday life', 'talking, learning, siblings and neighbours'],
    ['Home and family', 'home, roots and family'],
    ['Romance, creativity and children', 'romance, play, creative work and children'],
    ['Daily work and health', 'daily work, routines and looking after yourself'],
    ['Marriage and partnerships', 'marriage, close partners and business partners'],
    ['Shared money and deep change', 'shared money, debts, inheritance and major turning points'],
    ['Travel, learning and beliefs', 'travel, higher learning and what you believe'],
    ['Career and reputation', 'career, public standing and long-term aims'],
    ['Friends, groups and hopes', 'friends, communities and hopes for the future'],
    ['Inner life and rest', 'solitude, rest, dreams and what you keep private']];

  // How a sign on the cusp is said to colour that area of life
  const CUSP = [
    'directly and quickly, preferring to act first and adjust later',
    'slowly and steadily, looking for comfort and things that last',
    'with curiosity, keeping options open and talking it through',
    'protectively, guided by feeling and by loyalty to your own people',
    'warmly and with pride, wanting to do it with some style',
    'carefully, noticing details and looking for ways to improve things',
    'diplomatically, weighing both sides and looking for fairness',
    'intensely and privately, wanting the truth rather than the surface',
    'optimistically, looking for freedom and the bigger picture',
    'seriously, with patience, planning and a sense of duty',
    'independently, by your own rules and with an eye on the future',
    'intuitively, with sympathy and sometimes blurry boundaries'];

  const RISING = [
    'You are said to come across as direct, lively and ready to go.',
    'You are said to come across as calm, steady and hard to rush.',
    'You are said to come across as quick, talkative and curious.',
    'You are said to come across as gentle, guarded at first and caring.',
    'You are said to come across as warm, confident and noticeable.',
    'You are said to come across as modest, observant and helpful.',
    'You are said to come across as pleasant, tactful and easy to approach.',
    'You are said to come across as reserved, watchful and strong-willed.',
    'You are said to come across as open, cheerful and frank.',
    'You are said to come across as composed, responsible and a little formal.',
    'You are said to come across as friendly, original and slightly detached.',
    'You are said to come across as soft, imaginative and hard to pin down.'];

  const IN_SIGN = {
    Sun: [
      'Your core is described as bold and independent, happiest with a challenge to start.',
      'Your core is described as steady and loyal, happiest building something solid.',
      'Your core is described as curious and adaptable, happiest when there is something new to learn.',
      'Your core is described as caring and protective, happiest when your people are safe.',
      'Your core is described as generous and expressive, happiest when you can shine and share it.',
      'Your core is described as thoughtful and useful, happiest when things work properly.',
      'Your core is described as fair-minded and sociable, happiest when there is harmony.',
      'Your core is described as determined and private, happiest going deep into something.',
      'Your core is described as adventurous and frank, happiest with room to explore.',
      'Your core is described as disciplined and ambitious, happiest working toward a long-term goal.',
      'Your core is described as independent and inventive, happiest doing things your own way.',
      'Your core is described as compassionate and imaginative, happiest when there is meaning in it.'],
    Moon: [
      'Feelings are said to arrive fast, come out honestly and pass quickly.',
      'Feelings are said to run steady, and comfort, food and familiar places help you settle.',
      'Feelings are said to get sorted out by talking, reading or thinking them through.',
      'Feelings are said to run deep, with a long memory and a strong tie to home.',
      'Feelings are said to be warm and open, with a real need to be appreciated.',
      'Feelings are said to be kept tidy, and you may show care by doing something useful.',
      'Feelings are said to depend on peace around you, and conflict can be tiring.',
      'Feelings are said to be powerful and mostly kept private until trust is earned.',
      'Feelings are said to lift with freedom, humour and something to look forward to.',
      'Feelings are said to be held in check, and you may cope by taking charge.',
      'Feelings are said to be viewed from a small distance, with a need for space.',
      'Feelings are said to be porous, picking up the mood of whoever is nearby.'],
    Mercury: [
      'The mind is said to be fast and blunt, and quick to decide.',
      'The mind is said to be deliberate and practical, and hard to talk out of a conclusion.',
      'The mind is said to be nimble and chatty, able to follow several threads at once.',
      'The mind is said to remember by feeling, and to listen for what is not being said.',
      'The mind is said to be confident and dramatic, with a gift for telling a story.',
      'The mind is said to be precise and analytical, quick to spot the error.',
      'The mind is said to be balanced and tactful, though it can be slow to pick a side.',
      'The mind is said to be probing and strategic, a natural investigator.',
      'The mind is said to be broad and candid, better with the big idea than the fine print.',
      'The mind is said to be organised and realistic, preferring facts and a plan.',
      'The mind is said to be original and logical, drawn to unusual ideas.',
      'The mind is said to be intuitive and visual, thinking in pictures more than lists.'],
    Venus: [
      'In love, tradition describes someone who enjoys the chase and says so plainly.',
      'In love, tradition describes someone loyal and affectionate who enjoys good things.',
      'In love, tradition describes someone won over by wit, conversation and variety.',
      'In love, tradition describes someone tender and devoted who needs to feel secure.',
      'In love, tradition describes someone generous and romantic who enjoys a grand gesture.',
      'In love, tradition describes someone who shows affection through help and attention to detail.',
      'In love, tradition describes someone gracious who truly likes being part of a pair.',
      'In love, tradition describes someone all-or-nothing, with deep loyalty and some jealousy.',
      'In love, tradition describes someone playful who needs a partner to explore with.',
      'In love, tradition describes someone cautious and committed who takes promises seriously.',
      'In love, tradition describes someone friendly and unconventional who needs breathing room.',
      'In love, tradition describes someone romantic and giving who may overlook a few flaws.'],
    Mars: [
      'Drive is said to be quick and competitive, with a temper that flares and fades.',
      'Drive is said to be slow to start and very hard to stop.',
      'Drive is said to be scattered but clever, and arguments are fought with words.',
      'Drive is said to be protective and indirect, strongest when defending someone.',
      'Drive is said to be proud and wholehearted, and it likes an audience.',
      'Drive is said to be careful and skilled, putting its effort into getting it right.',
      'Drive is said to be cooperative, and anger may be smoothed over rather than shown.',
      'Drive is said to be focused and relentless, and it rarely forgets a slight.',
      'Drive is said to be enthusiastic and restless, best with a big target.',
      'Drive is said to be patient and strategic, spending energy where it counts.',
      'Drive is said to be independent and unpredictable, strongest for a cause.',
      'Drive is said to come in waves, following mood and inspiration.'],
    Jupiter: [
      'Luck and growth are said to come from taking the first step.',
      'Luck and growth are said to come from patience and good use of resources.',
      'Luck and growth are said to come from contacts, learning and conversation.',
      'Luck and growth are said to come from family, home and looking after others.',
      'Luck and growth are said to come from confidence and creative risk.',
      'Luck and growth are said to come from skill, service and doing the work well.',
      'Luck and growth are said to come from partnership and fair dealing.',
      'Luck and growth are said to come from research, nerve and shared resources.',
      'Luck and growth are said to come from travel, study and an open mind.',
      'Luck and growth are said to come from discipline and slow, steady building.',
      'Luck and growth are said to come from groups, technology and new ideas.',
      'Luck and growth are said to come from kindness, faith and imagination.'],
    Saturn: [
      'The long lesson is said to be patience, and learning to lead without rushing.',
      'The long lesson is said to be about security, and trusting that you have enough.',
      'The long lesson is said to be focus, and trusting your own mind.',
      'The long lesson is said to be about family duty, and letting others look after you.',
      'The long lesson is said to be about recognition, and enjoying yourself without earning it first.',
      'The long lesson is said to be about perfectionism, and knowing when good is good enough.',
      'The long lesson is said to be about commitment, and fairness that includes you.',
      'The long lesson is said to be about control, and learning whom to trust.',
      'The long lesson is said to be about belief, and testing ideas before relying on them.',
      'The long lesson is said to be about ambition, and responsibility that does not crowd out life.',
      'The long lesson is said to be about belonging without giving up independence.',
      'The long lesson is said to be about boundaries, and giving dreams some structure.']
  };
  // The slow planets stay in a sign for years, so they describe an age group more than a person
  const SLOW = {
    Uranus: 'Everyone born within a few years shares this. Tradition ties it to how your age group breaks with the past',
    Neptune: 'Everyone born within about a decade shares this. Tradition ties it to your generation\'s ideals and blind spots',
    Pluto: 'Your whole generation shares this. Tradition ties it to what your generation tears down and rebuilds' };
  const SLOW_SIGN = ['through action and independence', 'around money, land and security', 'around information and communication', 'around home, family and nation',
    'around self-expression and leadership', 'around work, health and technique', 'around relationships and justice', 'around power, taboo and shared resources',
    'around belief, travel and education', 'around government, business and tradition', 'around technology and community', 'around compassion, art and spirituality'];

  const IN_HOUSE = {
    Sun: ['Being yourself openly is the main theme here, and others tend to notice you.', 'A good part of your pride is tied to earning and to standing on your own feet.',
      'You shine through talking, writing, teaching or simply knowing what is going on.', 'Home and family sit at the centre of who you are.',
      'Creating, playing, romance or children bring out your best.', 'You take pride in doing a job well and being useful.',
      'You find out who you are through close partnership.', 'You are drawn to life\'s serious subjects and tend to come through change stronger.',
      'Learning, travel and big questions give your life direction.', 'Career and reputation matter a great deal to you.',
      'Friends, groups and shared goals bring you to life.', 'You need time alone, and may do your best work out of sight.'],
    Moon: ['Your moods show on your face, and people respond to them.', 'Money in the bank is tied to emotional security, so finances may rise and fall with mood.',
      'You settle your feelings by talking, and siblings or neighbours matter.', 'Home is your anchor, and family patterns run deep.',
      'You need fun and affection, and may be close to children.', 'Your wellbeing follows your routine, so habits matter more than usual.',
      'You need closeness, and may choose partners who feel like family.', 'You sense what others hide, and feel losses and changes strongly.',
      'New places and ideas feed you emotionally.', 'Your working life has an emotional side, and the public may see your caring streak.',
      'Friends can feel like family to you.', 'You keep many feelings to yourself and need quiet to recover.'],
    Mercury: ['You think out loud, and people know you by your words.', 'You think about money often and may earn through words, figures or trade.',
      'This is a natural spot for a quick, busy, always-learning mind.', 'Home is a place of talk, books or work.',
      'You enjoy word play, games and creative ideas.', 'You are good at systems, details and fixing how work gets done.',
      'You want a partner you can really talk to.', 'You like getting to the bottom of things, including other people\'s money and motives.',
      'You enjoy study, languages, travel or teaching.', 'Communication is likely to play a part in your career.',
      'You trade ideas with a wide circle.', 'You think things through privately before you share them.'],
    Venus: ['Charm comes easily, and people warm to you.', 'You enjoy nice things and may have a feel for earning and spending.',
      'You have a pleasant way with words and get along with neighbours and siblings.', 'You want a beautiful, peaceful home.',
      'Romance and creative work are said to be favoured.', 'You like a friendly workplace and get along with co-workers.',
      'Partnership is said to come naturally and matter a lot.', 'You love deeply, and may benefit from shared money.',
      'You are drawn to other cultures, art and learning.', 'Being likeable helps your career, perhaps in a creative or social field.',
      'Friendships are warm, and love may begin as one.', 'You may keep affection private, or love from a distance.'],
    Mars: ['You go at life head-on and people feel your energy.', 'You work hard for money and may spend it just as fast.',
      'You speak your mind and enjoy a debate.', 'Home has plenty of activity, and sometimes friction.',
      'You chase romance, sport and creative projects with passion.', 'You are a hard worker who can push too far without rest.',
      'Partnerships are lively, with sparks and some arguments.', 'You face crises bravely, and shared money may cause disputes.',
      'You will argue for your beliefs and travel for adventure.', 'Ambition is strong, and you want to get there under your own steam.',
      'You get groups moving, and may clash with some of them.', 'You hold anger in, and work hard where nobody sees.'],
    Jupiter: ['You come across as generous and hopeful, and doors tend to open.', 'Money is said to come fairly easily, and go the same way.',
      'You are a lifelong learner with plenty to say.', 'Home and family are said to be a source of support and plenty.',
      'Luck is said to favour creativity, romance and children.', 'Work is said to come your way, though you may take on too much.',
      'Partners are said to bring growth and opportunity.', 'You are said to gain through shared money and to recover well from setbacks.',
      'Travel, study and philosophy are said to be especially rewarding.', 'Success and a good name are said to come with time.',
      'You have helpful friends and big hopes.', 'You are said to have quiet protection, and to gain from time alone.'],
    Saturn: ['You may seem serious or older than your years, and grow lighter with age.', 'Money is a slow build, earned through effort and care.',
      'You choose words carefully, and early learning may have been hard work.', 'Family duties may weigh on you, and a solid home is something you build.',
      'Fun can feel like it must be earned, though creative skill deepens with time.', 'You are dependable at work and should watch for overwork.',
      'Commitment is serious, and may come later or with an older or steadier partner.', 'You are careful with debt and shared money, and handle crises soberly.',
      'You test beliefs before trusting them, and may study seriously later in life.', 'Career success is said to come slowly, through persistence.',
      'You keep a few loyal friends rather than a crowd.', 'You carry worries quietly, and solitude can turn into a strength.'],
    Uranus: ['You stand out as someone who does things differently.', 'Income may come in unusual ways or in ups and downs.',
      'Your mind makes sudden leaps, and you question what you are told.', 'Home life may involve moves or an unusual family.',
      'Romance and creativity take unexpected turns.', 'You need freedom at work and dislike a rigid routine.',
      'You need independence within partnership.', 'Big changes are said to arrive suddenly.',
      'You are drawn to unusual ideas and sudden trips.', 'Your career may change direction or follow no standard path.',
      'Your friends are a varied and original group.', 'You get flashes of insight when you are alone.'],
    Neptune: ['Others may see what they want to see in you.', 'Money can be hazy, so tradition advises clear records.',
      'You have a poetic way of thinking, and may miss practical details.', 'Home may be idealised, or family stories left unclear.',
      'You are imaginative in art and starry-eyed in romance.', 'You are sensitive to your surroundings at work and need gentle routines.',
      'You may idealise partners, so seeing them clearly helps.', 'You are drawn to mystery, and should read the fine print on shared money.',
      'You are drawn to spiritual ideas and faraway places.', 'Your calling may be artistic or caring, though finding it may take time.',
      'You are drawn to idealistic friends and causes.', 'Dreams, music and quiet are said to be strong here.'],
    Pluto: ['You have a strong presence, and reinvent yourself more than once.', 'Money is tied up with power, and may be lost and rebuilt.',
      'Your words carry weight, and you dig for the real story.', 'Family history has a powerful hold, and may need sorting out.',
      'You love and create intensely.', 'You throw yourself into work, sometimes to the point of obsession.',
      'Relationships change you deeply, and power needs to be shared.', 'You are said to have real strength in a crisis.',
      'Your beliefs may be completely remade at some point.', 'You are said to want real influence through your work.',
      'You have a strong effect on groups, and friendships can end or change sharply.', 'You have deep inner reserves, and private fears worth facing.']
  };

  const KEY = { Sun: 'sense of self', Moon: 'feelings', Mercury: 'thinking', Venus: 'affections', Mars: 'drive', Jupiter: 'optimism', Saturn: 'self-discipline', Uranus: 'need for freedom', Neptune: 'imagination', Pluto: 'intensity' };
  const TONE = {
    Conjunction: (a, b) => `your ${a} and ${b} are said to act as one, each making the other stronger.`,
    Sextile: (a, b) => `your ${a} and ${b} are said to help each other when you make the effort.`,
    Square: (a, b) => `your ${a} and ${b} are said to rub against each other, a tension that pushes you to grow.`,
    Trine: (a, b) => `your ${a} and ${b} are said to work together easily, almost without trying.`,
    Opposition: (a, b) => `your ${a} and ${b} are said to pull in opposite directions, so the task is balance.` };
  const SLOW_ONES = ['Uranus', 'Neptune', 'Pluto'];
  const the = b => (b === 'Sun' || b === 'Moon' ? 'the ' + b : b);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const signOf = lon => Math.floor(C.mod(lon) / 30);

  const signText = (body, s) => IN_SIGN[body] ? IN_SIGN[body][s] : `${SLOW[body]}, here ${SLOW_SIGN[s]}.`;
  // Links between two slow planets belong to a generation, so they stay in the table only
  const personal = a => !(SLOW_ONES.includes(a.a) && SLOW_ONES.includes(a.b));
  const aspectText = x => `${cap(the(x.a))} ${x.name.toLowerCase()} ${the(x.b)}: ${TONE[x.name](KEY[x.a], KEY[x.b])}`;

  function reading(c) {
    const timed = !!c.houses, by = Object.fromEntries(c.planets.map(p => [p.body, p]));
    const changed = Object.fromEntries((c.changes || []).map(x => [x.body, x]));
    const usable = c.aspects.filter(a => personal(a) && (timed || (a.a !== 'Moon' && a.b !== 'Moon')));
    const summary = [];

    const big = (body, label) => {
      const x = changed[body];
      if (!x) return [`${label} in ${C.SIGNS[signOf(by[body].lon)]}`, signText(body, signOf(by[body].lon))];
      const [i, j] = [x.before, x.after].map(n => C.SIGNS.indexOf(n));
      return [`${label} in ${x.before} or ${x.after}`, `It changed sign that day. If ${x.before}: ${signText(body, i)} If ${x.after}: ${signText(body, j)}`];
    };
    summary.push(big('Sun', 'Sun'), big('Moon', 'Moon'));
    if (timed) summary.push([`${C.SIGNS[signOf(c.houses.asc)]} rising`, RISING[signOf(c.houses.asc)]]);

    const counted = c.planets.filter(p => !changed[p.body]);
    const tally = ELEMENTS.map((e, i) => ({ e, n: counted.filter(p => signOf(p.lon) % 4 === i).length })).sort((a, b) => b.n - a.n);
    if (tally[0].n >= 4 && tally[0].n > tally[1].n) summary.push([`Mostly ${tally[0].e.toLowerCase()}`, `${tally[0].n} of ${counted.length} planets are in ${tally[0].e.toLowerCase()} signs, which tradition links with ${ELEMENT_TEXT[tally[0].e]}.`]);
    else summary.push(['A mix of elements', 'No single element dominates, which tradition reads as versatile.']);

    if (timed) {
      const per = HOUSES.map((h, i) => ({ i, who: c.planets.filter(p => p.house === i + 1).map(p => p.body) }));
      const most = Math.max(...per.map(h => h.who.length));
      if (most >= 3) per.filter(h => h.who.length === most).forEach(h => summary.push([`Busiest area: ${HOUSES[h.i][0].toLowerCase()}`, `${cap(list(h.who.map(the)))} all fall in house ${h.i + 1}, so ${HOUSES[h.i][1]} should be a major theme.`]));
      const near = (lon, what) => c.planets.filter(p => Math.abs(C.diff(p.lon, lon)) <= 6).forEach(p => summary.push([`${p.body} close to the ${what}`, `Tradition gives extra weight to a planet here, so your ${KEY[p.body]} should be easy for others to see${what === 'midheaven' ? ', especially in your career' : ''}.`]));
      near(c.houses.asc, 'ascendant'); near(c.houses.mc, 'midheaven');
    }
    if (usable[0]) summary.push(['Tightest link', aspectText(usable[0])]);

    const planetEntry = p => ({
      title: changed[p.body] ? `${p.body} in ${changed[p.body].before} or ${changed[p.body].after}` : `${p.body} in ${C.SIGNS[signOf(p.lon)]}`,
      body: p.body,
      lines: [changed[p.body] ? big(p.body, '')[1] : signText(p.body, signOf(p.lon)), ...(timed ? [IN_HOUSE[p.body][p.house - 1]] : [])],
      aspects: usable.filter(a => a.a === p.body || a.b === p.body).slice(0, 3).map(aspectText) });

    if (!timed) return { summary, planets: c.planets.map(planetEntry) };
    return { summary, houses: HOUSES.map(([name, area], i) => {
      const s = signOf(c.houses.cusps[i]), planets = c.planets.filter(p => p.house === i + 1), r = by[RULER[s]];
      const rulerAt = r.house === i + 1 ? '' : ` Its ruling planet, ${the(r.body)}, is in house ${r.house}, which links this area with ${HOUSES[r.house - 1][1]}.`;
      return { number: i + 1, name, sign: C.SIGNS[s],
        intro: `With ${C.SIGNS[s]} here, you are said to approach ${area} ${CUSP[s]}.${rulerAt}`,
        empty: planets.length ? '' : 'No planets here. That is normal and doesn\'t mean anything is missing; tradition reads the sign and its ruling planet instead.',
        planets: planets.map(planetEntry) };
    }) };
  }
  // Short explanations for the pop-ups on the chart wheel
  const PLANET_MEANS = {
    Sun: 'your core self, confidence and sense of purpose', Moon: 'your feelings, habits and what makes you feel safe', Mercury: 'how you think, learn and communicate',
    Venus: 'love, beauty, pleasure and what you value', Mars: 'drive, courage, anger and going after what you want', Jupiter: 'growth, luck, optimism and generosity',
    Saturn: 'discipline, limits, duty and lessons learned slowly', Uranus: 'change, freedom, surprise and originality', Neptune: 'dreams, imagination, ideals and confusion', Pluto: 'power, endings and deep change' };
  const SIGN_MEANS = [
    'the Ram', 'bold, direct and quick to start', 'the Bull', 'steady, patient and fond of comfort', 'the Twins', 'curious, talkative and adaptable', 'the Crab', 'caring, protective and tied to home',
    'the Lion', 'warm, proud and expressive', 'the Maiden', 'careful, practical and helpful', 'the Scales', 'fair, sociable and diplomatic', 'the Scorpion', 'intense, private and determined',
    'the Archer', 'adventurous, frank and hopeful', 'the Goat', 'disciplined, patient and ambitious', 'the Water Bearer', 'independent, inventive and community-minded', 'the Fishes', 'gentle, imaginative and sympathetic'];
  const ASPECT_ANGLE = { Conjunction: 0, Sextile: 60, Square: 90, Trine: 120, Opposition: 180 };
  const RETRO = 'Retrograde: seen from Earth, the planet appeared to be moving backward. It is a trick of perspective as one planet passes another. Astrologers read it as that planet\'s themes turning inward.';
  const symbol = {
    planet: p => `Traditionally stands for ${PLANET_MEANS[p.body]}.`,
    sign: i => [`${C.SIGNS[i]}, ${SIGN_MEANS[2 * i]}`, `${['A fire', 'An earth', 'An air', 'A water'][i % 4]} sign. Traditionally described as ${SIGN_MEANS[2 * i + 1]}.`],
    house: i => [`House ${i + 1}: ${HOUSES[i][0]}`, `The part of the chart tradition links with ${HOUSES[i][1]}.`],
    aspect: x => [`${x.name}: ${the(x.a)} and ${the(x.b)}`, `About ${ASPECT_ANGLE[x.name]}\u00b0 apart in the sky (off by ${x.orb.toFixed(1)}\u00b0). Traditionally, ${TONE[x.name](KEY[x.a], KEY[x.b])}`],
    retro: RETRO,
    angle: {
      ASC: ['Ascendant (ASC)', 'The point rising on the eastern horizon at the moment of birth. Traditionally, how you come across to others.'],
      DSC: ['Descendant (DSC)', 'The point setting in the west, opposite the ascendant. Traditionally, partners and close relationships.'],
      MC: ['Midheaven (MC)', 'The highest point of the zodiac\'s path, due south in Canada. Traditionally, career and public reputation.'],
      IC: ['Imum coeli (IC)', 'The lowest point, opposite the midheaven. Traditionally, home, roots and private life.'] } };
  return { reading, symbol, tables: { HOUSES, CUSP, RISING, IN_SIGN, IN_HOUSE, SLOW_SIGN } };
})();
if (typeof module !== 'undefined') module.exports = Reading;
