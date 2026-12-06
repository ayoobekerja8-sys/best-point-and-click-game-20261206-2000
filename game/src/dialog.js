// Every word the game says, in one place: Mira's narration, the gull's kraas, and the small hints
// that answer a wrong object. world.js decides which line to show; this file only holds the copy,
// so the story reads as one voice and a line is easy to change without touching a rule.

export const SPEAKERS = {
  mira: 'Mira',
  narrator: 'Narrator',
  gull: 'Gull',
};

export const DIALOGUE = {
  intro: `Dusk on the cove. My lantern's dry, the tide is rising, and that gull has been staring at my fish since I landed.`,

  lanternDark: `The great lantern's dark and the wick is bone dry. It needs oil before it will take a flame.`,
  lanternFilled: `The reservoir is full and the wick is glossy with oil. One match now, and the cove has its light.`,
  lanternLit: `The tide lantern burns steady. Its beam swings out over the water, and the dark leans back.`,
  lanternAlreadyLit: `It's lit and holding. Let it burn.`,
  lanternFull: `The reservoir is brim-full already. It only wants a flame now.`,
  lanternDryMatch: `A match would only char a dry wick. The lantern needs oil first.`,
  lanternWrongFish: `The lantern won't eat fish. It wants oil, and then a flame.`,
  lanternWrongKey: `A brass key won't light a wick. The lantern needs oil.`,

  chestLocked: `A stout sea chest, bound in iron and locked tight. That's a brass keyhole if ever I saw one.`,
  chestOpenEmpty: `The chest stands open — salt, sailcloth, and the smell of old rope. Nothing else.`,
  chestAlreadyOpen: `It's already open. I took what was inside.`,
  chestWrongFish: `The chest won't eat fish. It wants the brass key.`,
  chestWrongMatches: `A match won't spring an iron lock. I need the key.`,
  chestWrongOil: `Oil on the lock won't help. This wants a key.`,

  gullHungry: `A grey gull on the post, one eye on my pockets. It wants that fish and it won't budge for less.`,
  gullRemembers: `"Kraa — keeper!" It bobs its head the way it did after the fish. It remembers me, and it follows at my heel.`,
  gullFedAgain: `It's had its fish. Now it only wants to follow me about.`,
  gullWrong: `It turns its beak up at that. The gull only wants the fish.`,

  poolCatch: `The tide pool is clear as glass — a silver fish flicks under the weed, quick, but not quicker than my hands. Got it.`,
  poolHasFish: `Only weed and one stubborn crab left in the pool. I've already got a fish.`,
  poolWrong: `My hands are full. The pool can wait.`,

  boatIdle: `The old rowboat, oars shipped. Its sailor sits and watches the harbour for a light that isn't there.`,
  boatHeld: `I shouldn't try that on the boat.`,

  feed: `The gull snaps the fish from my fingers, bolts it down — and drops a small brass key at my feet. "Kraa — keeper!"`,
  unlock: `The brass key turns. The lid creaks back — and there, still full, is an oil can.`,
  pour: `I tip the oil can into the reservoir. The wick drinks it up, dark and glossy.`,
  light: `The match catches. The wick blooms gold, the beam leaps out across the sea — and the sailor in the rowboat waves.`,

  winTitle: 'The light is home',
  winBody: `Mira's lantern sweeps the cove, the sailor waves, and the tide has somewhere to come home to.`,
  playAgain: 'Play again',
  carrying: 'Carrying',
  hint: 'Click to walk. Click an object to use or look. Pick an object from the strip to offer it.',
  muteOn: 'Sound off',
  muteOff: 'Sound on',
};
