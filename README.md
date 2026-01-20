# Sokoban Architect Studio !
![Screenshot of the design tool](images/designarea.png)

## Run Locally
**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`
3. Browse http://localhost:3001/
4. Paint the level you want, when done - click "Show code"
5. Copy the javascript map and use it in your gameplay

Gameplay example
```
# file: levels.tsx

// Classic Sokoban levels
// Legend:
// # = Wall
// . = Floor
// x = Target/Goal
// o = Box
// O = Box on target
// p = Player
// P = Player on target
// (space) = Empty/void

export const LEVELS = [
  // Level 1
  {
    name: "Floor 1",
    map: [
      "    #####          ",
      "    #...#          ",
      "    #o..#          ",
      "  ###..o##         ",
      "  #..o.o.#         ",
      "###.#.##.#...######",
      "#...#.##.#####..xx#",
      "#.o..o..........xx#",
      "#####.###.#p##..xx#",
      "    #.....#########",
      "    #######        "
    ]
  },
    ... etc ..
]
```


