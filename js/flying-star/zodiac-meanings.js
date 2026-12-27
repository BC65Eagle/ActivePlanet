// Meaning tables for the Chinese zodiac. Edit the wording here; the calendar maths and display are in zodiac.js.
// Every line is written for this site and describes what tradition says. None of it is a scientific finding.
const ZodiacMeanings = {
  // In order from the Rat. theme: what a year of this animal is said to bring everyone
  animals: [
    { name: 'Rat', icon: '\u{1F400}', nature: 'Described as quick, resourceful and good at spotting a chance before others do.', strengths: 'clever, thrifty, sociable', care: 'worrying, hoarding and keeping too much to yourself', work: 'Said to shine where details and timing matter, such as trade, writing or planning.', love: 'Said to be warm and generous with a small inner circle.', theme: 'fresh starts and quick thinking' },
    { name: 'Ox', icon: '\u{1F402}', nature: 'Described as steady, honest and hard to rush, the one who finishes what was started.', strengths: 'patient, dependable, strong-minded', care: 'stubbornness and saying too little about what is wrong', work: 'Said to do best with long projects, craft and anything built to last.', love: 'Said to be slow to commit and then deeply loyal.', theme: 'hard work and steady results' },
    { name: 'Tiger', icon: '\u{1F405}', nature: 'Described as brave, magnetic and quick to stand up for people.', strengths: 'bold, warm, protective', care: 'impatience and taking on fights that are not yours', work: 'Said to thrive with freedom, a cause and room to lead.', love: 'Said to be passionate, and to need some independence.', theme: 'bold moves and sudden change' },
    { name: 'Rabbit', icon: '\u{1F407}', nature: 'Described as gentle, tactful and careful, with a good eye for beauty.', strengths: 'kind, diplomatic, observant', care: 'avoiding conflict until it grows', work: 'Said to do well in design, care, advice and anything needing tact.', love: 'Said to look for calm, courtesy and a peaceful home.', theme: 'diplomacy, rest and repair' },
    { name: 'Dragon', icon: '\u{1F409}', nature: 'Described as confident, lively and born for big plans. It is the only mythical animal of the twelve.', strengths: 'energetic, generous, inspiring', care: 'pride, and promising more than one person can do', work: 'Said to rise to large goals and public roles.', love: 'Said to attract easily and to want a partner with their own strength.', theme: 'ambition and big plans' },
    { name: 'Snake', icon: '\u{1F40D}', nature: 'Described as wise, private and intuitive, a deep thinker who chooses words with care.', strengths: 'perceptive, elegant, focused', care: 'suspicion and holding on to old hurts', work: 'Said to suit research, strategy, healing and the arts.', love: 'Said to be intense and selective, and to value trust above all.', theme: 'reflection and careful strategy' },
    { name: 'Horse', icon: '\u{1F40E}', nature: 'Described as free-spirited, cheerful and always on the move.', strengths: 'active, witty, open', care: 'restlessness and leaving before the end', work: 'Said to do best with variety, travel and people.', love: 'Said to fall quickly and to need room to run.', theme: 'speed, movement and strong feelings' },
    { name: 'Goat', icon: '\u{1F410}', nature: 'Described as gentle, creative and caring. It is also called the Sheep.', strengths: 'artistic, sympathetic, calm', care: 'worry and leaning too much on others', work: 'Said to flourish in creative or caring work with supportive people.', love: 'Said to be tender, and to need reassurance.', theme: 'family, creativity and a softer pace' },
    { name: 'Monkey', icon: '\u{1F412}', nature: 'Described as clever, playful and able to solve almost anything.', strengths: 'inventive, funny, quick to learn', care: 'trickiness and losing interest halfway', work: 'Said to excel at problem solving, technology and trade.', love: 'Said to be fun and flirtatious, and to need a good sparring partner.', theme: 'invention and surprises' },
    { name: 'Rooster', icon: '\u{1F413}', nature: 'Described as sharp-eyed, frank and proud of doing things properly.', strengths: 'organised, hardworking, honest', care: 'bluntness and fussing over small faults', work: 'Said to do well where accuracy and presentation count.', love: 'Said to be loyal, and to show love by doing.', theme: 'order, polish and plain speaking' },
    { name: 'Dog', icon: '\u{1F415}', nature: 'Described as loyal, fair and the friend people call first.', strengths: 'faithful, honest, protective', care: 'anxiety and expecting the worst', work: 'Said to suit service, law, teaching and teamwork.', love: 'Said to be slow to trust and then devoted.', theme: 'loyalty, fairness and causes' },
    { name: 'Pig', icon: '\u{1F416}', nature: 'Described as generous, sincere and fond of good company and good food.', strengths: 'kind, tolerant, hardworking', care: 'being too trusting or overindulging', work: 'Said to do well in work that looks after people.', love: 'Said to be affectionate and to give wholeheartedly.', theme: 'comfort, generosity and completing the cycle' }
  ],
  // The Vietnamese zodiac changes these. Anything not listed stays as above
  vietnamese: {
    1: { name: 'Buffalo', icon: '\u{1F403}' },
    3: { name: 'Cat', icon: '\u{1F408}', nature: 'Described as gentle, graceful and careful, someone who watches first and always lands on their feet.', strengths: 'tactful, observant, independent', care: 'keeping a distance and avoiding conflict until it grows' }
  },

  elements: {
    Wood: 'Wood is said to add growth, kindness and a wish to build.',
    Fire: 'Fire is said to add warmth, daring and a need to be seen.',
    Earth: 'Earth is said to add patience, good sense and staying power.',
    Metal: 'Metal is said to add willpower, high standards and a firm edge.',
    Water: 'Water is said to add intuition, flexibility and a way with words.'
  },
  polarity: { yang: 'It is a yang year, said to be more outgoing.', yin: 'It is a yin year, said to be more inward.' },

  // How your animal gets on with the animal of the year
  year: {
    same: ['Your own animal\'s year', 'It comes round every 12 years. Many people expect luck, but tradition says the opposite: go carefully, avoid big gambles, and wear something red for protection.'],
    clash: ['A clash year', 'The year\'s animal sits directly opposite yours. Said to bring movement and upheaval, so tradition suggests choosing a change yourself before one chooses you.'],
    friend: ['A secret friend year', 'The year\'s animal is your closest match. Said to bring quiet help from others and good timing for partnerships.'],
    trine: ['A friendly year', 'The year\'s animal is in your group of three. Said to be a year when effort is noticed and plans move more easily.'],
    harm: ['A year for patience', 'The year\'s animal is one yours is said to rub the wrong way. Tradition suggests watching for misunderstandings and keeping promises in writing.'],
    neutral: ['An even year', 'No strong tie, good or bad, between the two animals. Said to give back about what you put in.']
  },
  // How your birth element meets the element of the year
  meets: {
    same: 'The year shares your element, which is said to boost confidence and competition alike.',
    feedsYou: 'The year\'s element feeds yours, which is said to bring support and learning.',
    youFeed: 'Your element feeds the year\'s, which is said to be creative but tiring.',
    youControl: 'Your element controls the year\'s, which is traditionally linked with money that takes work to win.',
    controlsYou: 'The year\'s element controls yours, which is traditionally linked with pressure and responsibility.'
  }
};
