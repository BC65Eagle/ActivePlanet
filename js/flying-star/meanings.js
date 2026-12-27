// Meaning tables for Flying Star and Nine Star Ki. Edit the wording here; the maths is in core.js.
// Every line is written for this site and describes what tradition says. None of it is a scientific finding.
const StarMeanings = {
  // person: Nine Star Ki character. home: what the star is linked with in a building
  stars: {
    1: { name: '1 White', element: 'Water', person: 'Described as adaptable, thoughtful and private, with more going on underneath than people see. Said to do best with time to reflect.', home: 'study, career and wisdom' },
    2: { name: '2 Black', element: 'Earth', person: 'Described as patient, supportive and practical, the one who quietly keeps things going. Said to do best working alongside others.', home: 'illness and worry, or land and property when it is in season' },
    3: { name: '3 Jade', element: 'Wood', person: 'Described as energetic, frank and quick to start, like a young tree in spring. Said to do best with something new to launch.', home: 'arguments, legal trouble and impatience' },
    4: { name: '4 Green', element: 'Wood', person: 'Described as gentle, persuasive and changeable, like wind through a grown tree. Said to do best through trust and good contacts.', home: 'writing, learning and romance' },
    5: { name: '5 Yellow', element: 'Earth', person: 'Described as strong-willed and central, drawn into the middle of things. Said to do best when that force is used for others.', home: 'obstacles and misfortune, the star tradition most wants left undisturbed' },
    6: { name: '6 White', element: 'Metal', person: 'Described as principled, organised and a natural leader. Said to do best with responsibility and high standards.', home: 'authority, leadership and help from people in charge' },
    7: { name: '7 Red', element: 'Metal', person: 'Described as sociable, charming and fond of good things. Said to do best around people, celebration and talk.', home: 'rivalry, theft and sharp words now that its own period has passed' },
    8: { name: '8 White', element: 'Earth', person: 'Described as steady, independent and determined, like a mountain. Said to do best saving, building and handling change.', home: 'wealth, property and steady gains' },
    9: { name: '9 Purple', element: 'Fire', person: 'Described as bright, expressive and quick, someone who gets noticed. Said to do best when seen, and to need rest from the heat.', home: 'celebration, recognition and future plans' }
  },

  // How season decides luck. "current" is the running 20-year period; the next two are on their way in
  luck: {
    current: { label: 'In season', good: 2, text: 'the star of the current period, said to be at its strongest' },
    next: { label: 'Coming in', good: 2, text: 'the star of the next period, already said to be helpful' },
    later: { label: 'Mixed', good: 0, text: 'timely by the usual rule, though many teachers still treat it with care' },
    past: { label: 'Fading', good: 1, text: 'the star of the period just ended, said to be fading but still gentle' },
    out: { label: 'Out of season', good: -1, text: 'out of season, so its difficult side is said to show' },
    five: { label: 'Leave alone', good: -2, text: 'the 5 Yellow, which tradition says to leave quiet' }
  },

  // Nine Star Ki: the place your number lands in for the year (the number is the place's home star)
  places: {
    1: ['North, the place of water', 'Rest, adapt and stay flexible. Said to be a quiet year that builds something underneath.'],
    2: ['Southwest, the place of soil', 'Prepare and nurture. Said to be a slow year where small efforts pile up.'],
    3: ['East, the place of thunder', 'Begin things. Said to be a lively year with surprises and fresh starts.'],
    4: ['Southeast, the place of wind', 'Grow and connect. Said to be a year of trust, trade and getting things in order.'],
    5: ['The centre', 'Your own character is said to come out at full strength. Traditionally a year to stay steady rather than force change.'],
    6: ['Northwest, the place of heaven', 'Take charge. Said to be a busy year of responsibility and constant motion.'],
    7: ['West, the place of the lake', 'Harvest and enjoy. Said to be a sociable year, with an eye needed on spending.'],
    8: ['Northeast, the place of the mountain', 'Pause and turn. Said to be a year of saving and of change from old to new.'],
    9: ['South, the place of fire', 'Be seen. Said to be a year of success and attention that can feel a little unstable.']
  },

  // Nine Star Ki month by month: Michio Kushi's 1985 rule for where your star sits. kind sets the tile colour
  months: {
    S: { kind: 'best', label: 'Very good', note: 'Fire, be seen' },
    E: { kind: 'start', label: 'Start things', note: 'Sunrise, begin' },
    W: { kind: 'quiet', label: 'Stay quiet', note: 'Sunset, quiet' },
    NW: { kind: 'quiet', label: 'Stay quiet', note: 'Sunset, quiet' },
    N: { kind: 'quiet', label: 'Stay quiet', note: 'Water, rest' },
    C: { kind: 'own', label: 'Your month', note: 'You, full strength' },
    NE: { kind: 'okay', label: 'Okay' }, SE: { kind: 'okay', label: 'Okay' }, SW: { kind: 'okay', label: 'Okay' }
  },

  // Star pairs sharing a square. The order does not matter, so the smaller number is first
  pairs: {
    11: ['Double Water', 'Linked with clear thinking, travel and career moves, or with restlessness when overdone.'],
    12: ['Water and Earth', 'Said to strain partners and drain energy. Tradition suggests keeping life simple here.'],
    13: ['Water feeds Wood', 'Said to bring drive and new projects, with some quick tempers.'],
    14: ['The study pair', 'One of the best-known good pairs: writing, exams, learning and romance.'],
    15: ['Water meets the Yellow', 'Said to cloud wellbeing and plans. Traditionally kept quiet.'],
    16: ['Metal feeds Water', 'Linked with study, sound judgement and promotion.'],
    17: ['Metal feeds Water', 'Linked with charm and travel, and with overspending on fun.'],
    18: ['Earth holds Water', 'Money may grow slowly, though partners or siblings are said to disagree.'],
    19: ['Water meets Fire', 'Said to swing between success and quarrels, brilliant one day and heated the next.'],
    22: ['Double Earth', 'Linked with fatigue and worry out of season, and with property when in season.'],
    23: ['The bull fight', 'A famous difficult pair: arguments, disputes and stubbornness on both sides.'],
    24: ['Wood presses Earth', 'Said to cause friction between the women of a household.'],
    25: ['The illness pair', 'The pair tradition warns about most. Usually left still, with no renovation or noise.'],
    26: ['Earth feeds Metal', 'Linked with property and savings, along with some loneliness or fussing.'],
    27: ['The fire pair', 'Old texts pair these two as a hidden fire: quick money, quick quarrels.'],
    28: ['Earth on Earth', 'Linked with land, property and slow, solid wealth.'],
    29: ['Fire feeds Earth', 'Said to warm the household and favour family, but to dull clear thinking.'],
    33: ['Double Wood', 'Linked with noise, impatience and disputes.'],
    34: ['Two Woods', 'Said to bring mixed signals, restlessness and muddled romance.'],
    35: ['Wood stirs the Yellow', 'Linked with money risks and sudden setbacks.'],
    36: ['Metal cuts Wood', 'Said to bring pressure on the young or on new ventures.'],
    37: ['Piercing the heart', 'A traditional warning about theft, betrayal and sharp disagreements.'],
    38: ['Wood presses Earth', 'Said to test children and siblings, though effort can still pay.'],
    39: ['Wood feeds Fire', 'Linked with brightness, quick wit and recognition, with a short fuse.'],
    44: ['Double Wind', 'Linked with romance, writing and travel, or with drifting when overdone.'],
    45: ['Wind stirs the Yellow', 'Said to cloud judgement, so gambles are discouraged.'],
    46: ['Metal cuts Wind', 'Said to begin well and tire later, with stress around work.'],
    47: ['Lake and wind', 'Linked with flirtation and tangled relationships.'],
    48: ['Wind on the mountain', 'Linked with property gains, and with distance from the young.'],
    49: ['Wood feeds Fire', 'Linked with creativity, good looks and learning that gets noticed.'],
    55: ['Double Yellow', 'The most cautious reading in the system. Tradition says leave it empty and quiet.'],
    56: ['The Yellow under Metal', 'Said to block plans and wear down the person in charge.'],
    57: ['The Yellow under the lake', 'Linked with careless words and unhealthy habits.'],
    58: ['The Yellow under the mountain', 'Said to slow money and strain the young, softened by the 8.'],
    59: ['Fire feeds the Yellow', 'Said to feed trouble, so tradition calls for calm and no bright red.'],
    66: ['Double Heaven', 'Linked with authority and recognition, and with stubborn pride.'],
    67: ['Crossed swords', 'A classic clash pair: rivalry, competition and power struggles.'],
    68: ['Mountain and heaven', 'One of the best money pairs: savings, property and steady standing.'],
    69: ['Fire at heaven\'s gate', 'Said to set the young against the head of the house, with short tempers.'],
    77: ['Double Lake', 'Linked with parties, talk and competition, and with loss through carelessness.'],
    78: ['Lake and mountain', 'Linked with quick gains and young love. Tradition says to watch what is spent.'],
    79: ['The heated pair', 'Said to bring romance and argument in equal measure, and an old warning about fire.'],
    88: ['Double Mountain', 'The top pair of the last period: wealth and stability, now fading gently.'],
    89: ['Celebration', 'One of the happiest pairs: good news, weddings and money that follows recognition.'],
    99: ['Double Fire', 'The top pair of this period: recognition, energy and good news, if it does not burn too hot.']
  },

  // What each half of a pair is said to support
  use: {
    both: 'Tradition would use this area for almost anything: a main door, a desk, a bed or a living room.',
    water: 'The front star is the helpful one, so tradition suits this area to doors, movement and work.',
    mountain: 'The back star is the helpful one, so tradition suits this area to sleep, rest and quiet.',
    avoid: 'The 5 is here, so whatever the other star says, tradition would leave this area quiet: no renovation, noise or heavy use.',
    none: 'Neither star is clearly helpful now, so tradition would keep this area calm, as storage or a room used little.'
  },

  // Where the home's own period star landed at the front and back
  patterns: {
    good: ['Stars in their places', 'The period\'s mountain star is at the back and its water star is at the front. Tradition calls this the best pattern, good for both people and money.'],
    reversed: ['Stars swapped', 'The period\'s mountain star is at the front and its water star is at the back. Tradition calls this the hardest pattern, for people and money alike.'],
    front: ['Both at the front', 'Both of the period\'s stars are at the front. Said to favour money over health and relationships.'],
    back: ['Both at the back', 'Both of the period\'s stars are at the back. Said to favour health and relationships over money.']
  }
};
