// Meaning tables for today's reading on the Astrology page. Edit the wording here; the logic is in daily.js.
// House topics come from reading.js. Every line describes what tradition says, not a scientific finding.
const DailyMeanings = {
  dates: ['Mar 21 to Apr 19', 'Apr 20 to May 20', 'May 21 to Jun 20', 'Jun 21 to Jul 22', 'Jul 23 to Aug 22', 'Aug 23 to Sep 22', 'Sep 23 to Oct 22', 'Oct 23 to Nov 21', 'Nov 22 to Dec 21', 'Dec 22 to Jan 19', 'Jan 20 to Feb 18', 'Feb 19 to Mar 20'],
  glyphs: '\u2648\u2649\u264a\u264b\u264c\u264d\u264e\u264f\u2650\u2651\u2652\u2653',
  ruler: ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'],

  // The Moon moves through a sign in about two and a half days, so it sets the mood of the day
  moonMood: ['quick and impatient', 'slow and comfortable', 'chatty and curious', 'tender and home-loving', 'warm and showy', 'tidy and practical', 'sociable and agreeable', 'intense and private', 'restless and hopeful', 'serious and businesslike', 'cool and independent', 'dreamy and sensitive'],
  // By house, counted from the reader's own sign
  moon: [
    'Feelings are said to sit close to the surface. A good day to put yourself first for once.',
    'Tradition points to money and comfort. Check what you have before adding to it.',
    'Messages, errands and chats are said to go further than usual.',
    'Home is said to have the stronger pull. A quiet evening counts as time well spent.',
    'Tradition favours play, romance and making something for the fun of it.',
    'Small jobs and routines are said to settle the mind. Clear one thing off the list.',
    'Other people set the tone. Listening is said to get you further than pushing.',
    'Tradition points to what is under the surface: shared money, trust and honest talks.',
    'The mind is said to want more room. Read, plan a trip or ask a bigger question.',
    'You are said to be more visible than usual. Finish what others are waiting for.',
    'Friends and groups are said to lift the day. Say yes to company.',
    'Tradition suggests slowing down. Rest and time alone are the point, not a delay.'],
  // The Sun stays about a month, so it is the background theme
  sun: [
    'This month\'s background theme is you: a fresh start and a clearer direction.',
    'This month\'s background theme is money and what you value.',
    'This month\'s background theme is learning, talking and people nearby.',
    'This month\'s background theme is home and family.',
    'This month\'s background theme is creativity, romance and fun.',
    'This month\'s background theme is work habits and looking after yourself.',
    'This month\'s background theme is partnership, in love or in business.',
    'This month\'s background theme is change, and money you share with others.',
    'This month\'s background theme is travel, study and new points of view.',
    'This month\'s background theme is career and reputation.',
    'This month\'s background theme is friends, groups and plans for the future.',
    'This month\'s background theme is rest, and finishing things before a new cycle.'],

  planet: { Sun: 'confidence', Moon: 'feeling', Mercury: 'thinking and talking', Venus: 'affection and pleasure', Mars: 'drive', Jupiter: 'luck and growth', Saturn: 'patience and duty', Uranus: 'surprise', Neptune: 'imagination', Pluto: 'deep change' },
  retro: 'It is retrograde, which tradition reads as a time to review rather than launch.',
  aspect: {
    Conjunction: 'joining forces', Sextile: 'offering each other a small opening', Square: 'rubbing against each other', Trine: 'working together easily', Opposition: 'pulling in opposite directions' }
};
