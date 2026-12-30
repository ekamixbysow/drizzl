const img = n => `./img/${n}.webp`
export { img }

// Each flavour: its photo, its colours, and only toppings that belong to it.
// `split` is how the lettering breaks over two lines on a phone.
// `pieces` fill the eight floating positions in SLOTS, in order.
export const FLAVOURS = [
  {
    id: 'strawberry', name: 'Strawberry', split: ['Straw', 'berry'], w: 646, h: 703,
    bg: '#ff8fa6', letters: '#fff1ee',
    line: 'Whole strawberries on piped cream, in a crisp baked bowl.',
    taste: { Chocolate: 2, Crunch: 3, Cream: 5 },
    pieces: ['slice', 'curl0', 'berry2', 'curl2', 'berry1', 'curl1', 'bigberry', 'slice'],
    ingredients: [['Strawberries', 'berry2'], ['Piped cream', 'cream-mini'], ['Strawberry sauce', 'slice'], ['Chocolate curls', 'curl0'], ['Icing sugar', 'bigberry']]
  },
  {
    id: 'pistachio', name: 'Pistachio', split: ['Pista', 'chio'], w: 1185, h: 968,
    bg: '#b3cc69', letters: '#fbfde6',
    line: 'Pistachio cream rolls and golden kunafa over warm chocolate cake.',
    taste: { Chocolate: 5, Crunch: 4, Cream: 2 },
    pieces: ['nut0', 'roll2', 'nut1', 'roll1', 'kunafa', 'nut0', 'curl2', 'nut1'],
    ingredients: [['Pistachio cream rolls', 'roll2'], ['Chopped pistachios', 'nut0'], ['Crisp kunafa', 'kunafa'], ['Chocolate sauce', 'drop0'], ['Chocolate cake', 'curl1']]
  },
  {
    id: 'caramel', name: 'Caramel', split: ['Cara', 'mel'], w: 1104, h: 1132,
    bg: '#eba550', letters: '#fff4dc',
    line: 'A waffle stack under caramel sauce and caramelised biscuit.',
    taste: { Chocolate: 1, Crunch: 5, Cream: 1 },
    pieces: ['biscuit', 'drop1', 'curl0', 'biscuit', 'drop1', 'curl2', 'drop1', 'biscuit'],
    ingredients: [['Belgian waffles', 'waffle-mini'], ['Caramel sauce', 'drop1'], ['Caramelised biscuit', 'biscuit'], ['Biscuit crumb', 'biscuit']]
  },
  {
    id: 'blueberry', name: 'Blueberry', split: ['Blue', 'berry'], w: 1051, h: 1070,
    bg: '#8ea8ee', letters: '#f2f5ff',
    line: 'Blueberries, strawberries and whipped cream with syrup running down.',
    taste: { Chocolate: 1, Crunch: 4, Cream: 4 },
    pieces: ['blue2', 'slice', 'blue1', 'berry1', 'blue2', 'blue1', 'blue1', 'berry2'],
    ingredients: [['Belgian waffles', 'waffle-mini'], ['Blueberries', 'blue2'], ['Strawberries', 'berry1'], ['Whipped cream', 'cream-mini'], ['Syrup', 'drop1']]
  },
  {
    id: 'cookies', name: 'Cookies', split: ['Cook', 'ies'], w: 1100, h: 1008,
    bg: '#ab93d6', letters: '#f8f3ff',
    line: 'Cookies and cream ice cream with a whole cookie on top.',
    taste: { Chocolate: 3, Crunch: 3, Cream: 5 },
    pieces: ['chunk1', 'oreo1', 'scoop', 'oreo2', 'chunk2', 'chunk1', 'chunk2', 'scoop'],
    ingredients: [['Cookies and cream ice cream', 'scoop'], ['Chocolate cookies', 'oreo1'], ['Cookie pieces', 'chunk1']]
  },
  {
    id: 'banana', name: 'Banana', split: ['Bana', 'na'], w: 1080, h: 1067,
    bg: '#f4bf38', letters: '#fffae3',
    line: 'Thick banana slices on golden waffles, with caramel poured over.',
    taste: { Chocolate: 1, Crunch: 4, Cream: 1 },
    pieces: ['banana-slice', 'drop1', 'banana-slice', 'curl0', 'drop1', 'banana-slice', 'banana-slice', 'curl2'],
    ingredients: [['Belgian waffles', 'waffle-mini'], ['Banana', 'banana-slice'], ['Caramel sauce', 'drop1']]
  }
]

// Where toppings float: x/y in % of the hero, s = size, z = depth
// (below 1 sits behind the dessert, above 1 in front and out of focus).
// mx/my move it clear of the dessert on a phone.
export const SLOTS = [
  { x: 14, y: 17, s: 12, z: .7, r: -18, mx: 9, my: 31 }, { x: 87, y: 18, s: 12, z: .8, r: 22, mx: 90, my: 32 },
  { x: 24, y: 64, s: 14, z: 1.25, r: 14, mx: 9, my: 63 }, { x: 77, y: 66, s: 15, z: 1.35, r: -20, mx: 92, my: 64 },
  { x: 35, y: 11, s: 7, z: .4, r: 40, mx: 43, my: 14.5 }, { x: 58, y: 15, s: 8, z: .45, r: -35, mx: 70, my: 16 },
  { x: 0, y: 63, s: 17, z: 2.1, r: 30, blur: 5, mx: -4, my: 48 }, { x: 100, y: 60, s: 17, z: 2, r: -12, blur: 4, mx: 104, my: 47 }
]

export const STEPS = [
  ['Start with the waffle', 'Deep pockets and crisp edges, baked to order.'],
  ['Pour the chocolate', 'It fills every pocket, then runs over the side.'],
  ['Pipe the cream', 'One tall swirl while the chocolate is still warm.'],
  ['Add the fruit', 'Strawberries first, blueberries where they land.'],
  ['Finish with curls', 'Shaved chocolate and pistachio. Now eat it.']
]

export const MAX_TOPPINGS = 4
export const SAUCES = [
  { id: 'chocolate', name: 'Chocolate', img: 'sauce', color: '#4a1d0f' },
  { id: 'caramel', name: 'Caramel', img: 'sauce-caramel', color: '#dd8427' },
  { id: 'pistachio', name: 'Pistachio', img: 'sauce-pistachio', color: '#a9bf55' },
  { id: 'berry', name: 'Strawberry', img: 'sauce-berry', color: '#d6213a' }
]
// at: [image, x %, y %, width %, turn]. Cream has its own full-size layer.
export const TOPPINGS = [
  { id: 'cream', name: 'Cream', thumb: 'cream-mini', at: [] },
  { id: 'cookies', name: 'Cookies', thumb: 'oreo1', at: [['oreo1', 33, 31, 19, -14], ['chunk1', 70, 57, 7, 0], ['chunk2', 32, 60, 7, 30]] },
  { id: 'biscuit', name: 'Biscuit', thumb: 'biscuit', at: [['biscuit', 68, 33, 25, -28]] },
  { id: 'banana', name: 'Banana', thumb: 'banana-slice', at: [['banana-slice', 23, 49, 12, 0], ['banana-slice', 75, 47, 12, 40], ['banana-slice', 57, 66, 12, 80]] },
  { id: 'strawberry', name: 'Strawberries', thumb: 'berry2', at: [['berry2', 38, 38, 16, -14], ['bigberry', 60, 44, 14, 16], ['slice', 48, 50, 13.5, 6]] },
  { id: 'blueberry', name: 'Blueberries', thumb: 'blue2', at: [['blue1', 49, 31, 7, 0], ['blue2', 28, 55, 7.5, 0], ['blue1', 68, 53, 7.5, 20], ['blue2', 60, 60, 7, -30], ['blue1', 40, 61, 7.5, 10]] },
  { id: 'pistachio', name: 'Pistachios', thumb: 'nut0', at: [['nut0', 72, 44, 5, 20], ['nut1', 36, 66, 5, 60], ['nut0', 25, 46, 5, -40], ['nut1', 63, 67, 5, 10], ['nut0', 46, 70, 4.5, 80], ['nut1', 52, 59, 4.5, 0]] },
  { id: 'curls', name: 'Chocolate curls', thumb: 'curl0', at: [['curl0', 62, 30, 17, 24], ['curl2', 25, 43, 13, -30], ['curl1', 50, 67, 12, 38]] }
]

export const STORY = [
  { title: 'We put the drizzle first', bg: '#ffd3da', side: '#ff8fa6', img: 'blueberry', text: 'Most desserts treat sauce as the last touch. We start there. DRIZZL makes Belgian waffles with pockets deep enough to hold a proper pour, and chocolate bowls that stay glossy to the last spoon.' },
  { title: 'Built in front of you', bg: '#dbe7a8', side: '#a9c45c', img: 'pistachio', text: 'Hot waffle, warm chocolate, cold cream, then fruit, nuts or biscuit on top. Nothing waits under a lamp, and nothing is hidden behind a counter.' },
  { title: 'You say when', bg: '#ffdca6', side: '#eba550', img: 'caramel', text: 'Choose the flavour, then watch the pour. It stops when you tell us to. Most people let it run a little longer than they planned.' }
]
