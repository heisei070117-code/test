# CLAUDE.md - AI Assistant Guide for Tetris Game Repository

## Project Overview

This is a **browser-based Tetris game** built with vanilla JavaScript, HTML5 Canvas, and CSS. The project is written primarily in **Japanese** and implements a classic Tetris game with modern web technologies.

**Tech Stack:**
- Pure JavaScript (ES6+)
- HTML5 Canvas API
- CSS3 (with Flexbox and responsive design)
- No external dependencies or build tools required

## Repository Structure

```
/
├── index.html      # Main HTML structure and layout
├── style.css       # Styling, animations, and responsive design
├── tetris.js       # Complete game logic and rendering
└── README.md       # User-facing documentation (Japanese)
```

### File Responsibilities

#### `index.html` (53 lines)
- **Purpose:** DOM structure for the game interface
- **Key Elements:**
  - Main game canvas (`#tetris`) - 300x600px (10x20 grid at 30px blocks)
  - Next piece preview canvas (`#next`) - 120x120px
  - Score display elements (`#score`, `#level`, `#lines`)
  - Control buttons (start, pause, restart)
  - Instructions panel (keyboard controls)
- **Layout:** Horizontal flex layout (`.game-layout`) with game board and sidebar
- **Language:** Japanese text content

#### `style.css` (175 lines)
- **Purpose:** Visual styling and responsive behavior
- **Key Features:**
  - Purple gradient background (`#667eea` to `#764ba2`)
  - Frosted glass effect on game container
  - Horizontal layout with `.game-layout` flexbox (line 26-31)
  - Responsive breakpoint at 768px (switches to vertical layout)
  - Button hover effects with transform animations
- **Color Scheme:** Purple/blue theme with white text

#### `tetris.js` (365 lines)
- **Purpose:** Complete game implementation
- **Architecture:** Functional programming style with global state
- **Key Components:**

##### Constants (lines 1-48)
- `BLOCK_SIZE`: 30px
- `BOARD_WIDTH`: 10 blocks
- `BOARD_HEIGHT`: 20 blocks
- `SHAPES`: 7 tetromino definitions (I, O, T, S, Z, J, L)
- `COLORS`: Hex colors for each piece type

##### Game State (lines 17-26, 50-52)
- `board`: 2D array (20x10) tracking placed blocks
- `currentPiece`: Active falling piece
- `nextPiece`: Preview piece
- `score`, `lines`, `level`: Game statistics
- `isPaused`, `isGameOver`: Game flow flags
- `dropCounter`, `dropInterval`: Timing mechanics

##### Core Functions
- **Piece Management:**
  - `createPiece(type)`: Factory function for tetromino objects (line 60-66)
  - `randomPiece()`: Random piece generation (line 69-72)
  - `spawnPiece()`: Initialize new piece with next piece system (line 237-249)

- **Rendering:**
  - `drawBoard()`: Render placed blocks (line 90-105)
  - `drawPiece()`: Render active tetromino (line 75-87)
  - `drawNext()`: Render next piece preview (line 108-128)
  - `draw()`: Main render function (line 275-280)

- **Game Logic:**
  - `collide()`: Boundary and collision detection (line 131-143)
  - `merge()`: Fix piece to board (line 146-154)
  - `movePiece(dir)`: Horizontal movement (line 157-162)
  - `rotatePiece()`: 90° clockwise rotation with wall kick (line 165-176)
  - `dropPiece()`: Gravity-based descent (line 179-192)
  - `hardDrop()`: Instant drop to bottom (line 195-208)
  - `clearLines()`: Line clear detection and scoring (line 211-234)

- **Game Loop:**
  - `update(time)`: RequestAnimationFrame loop (line 259-272)
  - Uses delta time for smooth animation
  - Auto-drop based on `dropInterval` (decreases with level)

- **Scoring System:**
  - 1 line: 100 × level
  - 2 lines: 300 × level
  - 3 lines: 500 × level
  - 4 lines: 800 × level
  - Level up every 10 lines cleared
  - Drop speed increases with level (line 231)

##### Event Handlers (lines 319-360)
- **Keyboard Controls:**
  - Arrow Left/Right: Move horizontally
  - Arrow Down: Soft drop (faster descent)
  - Arrow Up: Rotate piece
  - Spacebar: Hard drop (instant placement)
- **Button Controls:**
  - Start: Initialize game
  - Pause: Toggle pause state
  - Restart: Reset and start new game

## Code Conventions

### Language and Comments
- **All code comments, variable names, and UI text are in Japanese**
- Function names use camelCase (English-style naming)
- No JSDoc or inline documentation

### Coding Style
- **No semicolons** - relies on ASI (Automatic Semicolon Insertion)
- **Arrow functions** for event handlers and array methods
- **Template literals** avoided (uses string concatenation where needed)
- **Global scope** for all variables and functions (no modules)
- **Imperative style** with mutable state

### Canvas Rendering Pattern
```javascript
// Standard pattern used throughout:
ctx.fillStyle = color;
ctx.fillRect(x, y, width, height);
ctx.strokeStyle = '#000';
ctx.lineWidth = 0.05;
ctx.strokeRect(x, y, width, height);
```

### Collision Detection Pattern
```javascript
// Check before move, undo if collision
piece.pos.x += dir;
if (collide(board, piece)) {
    piece.pos.x -= dir;  // Undo
}
```

### Array Operations
- Uses `Array.from()` for board creation
- Uses `splice()` and `unshift()` for line clearing
- Uses `map()` and `reverse()` for rotation algorithm

## Development Workflow

### Running the Application
1. Open `index.html` directly in a modern browser
2. No build process, bundler, or local server required
3. Works offline (no external resources)

### Testing Changes
- Refresh browser after editing files
- Test keyboard controls (arrow keys, space)
- Verify responsive behavior at different screen sizes
- Check scoring logic by clearing multiple lines

### Git Workflow
- **Main branch:** Not explicitly defined in current state
- **Current branch:** `claude/add-claude-documentation-s6g5U`
- Recent commits focus on layout and feature additions
- Commit messages in Japanese

## Key Technical Details

### Canvas Coordinate System
- Uses **scaled canvas context** (line 13-14)
- Scale factor: `BLOCK_SIZE` (30px)
- All drawing coordinates are in block units (0-10 for X, 0-20 for Y)
- Actual pixel coordinates = block units × 30

### Rotation Algorithm
```javascript
// Transpose + reverse each row = 90° clockwise rotation
const rotated = currentPiece.shape[0].map((_, i) =>
    currentPiece.shape.map(row => row[i]).reverse()
);
```

### Game Speed Progression
- Base speed: 1000ms (1 second per drop)
- Formula: `dropInterval = max(100, 1000 - (level - 1) × 100)`
- Caps at 100ms minimum (level 10+)

### State Management
- **No framework** - uses global variables
- State updates trigger immediate re-renders
- No formal state machine (uses boolean flags)

## Common Modification Patterns

### Adding New Tetromino Shapes
1. Add shape matrix to `SHAPES` object (line 29-37)
2. Add color to `COLORS` object (line 40-48)
3. Shape format: 2D array where `1` = filled, `0` = empty

### Adjusting Difficulty
- Modify `dropInterval` calculation (line 231)
- Change level threshold in `clearLines()` (line 230)
- Adjust scoring multipliers (line 229)

### Customizing Visuals
- Board colors: Modify `drawBoard()` background (line 91-92)
- Piece colors: Update `COLORS` object
- UI theme: Edit CSS variables and gradients in `style.css`

### Adding New Controls
- Add event listener in keyboard handler (line 319-337)
- Call appropriate game function
- Update instructions in `index.html` (line 35-40)

## Performance Considerations

### Optimization Notes
- Uses `requestAnimationFrame` for smooth 60fps rendering
- Canvas cleared and redrawn every frame (no dirty rectangles)
- Collision detection is O(n) where n = piece block count (max 4×4)
- Line clearing is O(rows) operation

### Known Limitations
- No piece preview beyond next piece
- No hold/swap piece feature
- No ghost piece (shadow showing drop position)
- No persistent high scores (resets on page reload)
- No mobile touch controls

## Responsive Design

### Breakpoints
- **Desktop (>768px):** Horizontal layout with sidebar
- **Mobile (≤768px):** Vertical stacked layout (line 152-174)

### Mobile Considerations
- Canvas size remains fixed (not scaled for mobile)
- Buttons expand to full width on mobile
- Sidebar becomes full-width below game board
- No touch controls implemented (keyboard only)

## Testing Strategy

### Manual Testing Checklist
- [ ] All 7 piece types spawn and render correctly
- [ ] Rotation works for all pieces (including wall kicks)
- [ ] Collision detection prevents out-of-bounds movement
- [ ] Line clearing works for 1-4 simultaneous lines
- [ ] Scoring matches specification (README.md line 29-34)
- [ ] Level progression triggers every 10 lines
- [ ] Game over triggers when new piece collides
- [ ] Pause/resume maintains game state
- [ ] Hard drop awards bonus points (2 per row)
- [ ] Next piece preview updates correctly

### Browser Compatibility
- Requires Canvas API support (all modern browsers)
- Requires ES6 features (arrow functions, const/let, template strings)
- No polyfills included
- Target: Chrome/Firefox/Safari/Edge (latest versions)

## Extending the Codebase

### Recommended Additions
1. **Local Storage:** Persist high scores
2. **Ghost Piece:** Show drop preview
3. **Hold Feature:** Swap current piece
4. **Touch Controls:** Mobile swipe/tap support
5. **Sound Effects:** Audio feedback
6. **Themes:** Multiple color schemes
7. **Multiplayer:** WebSocket-based competitive mode

### Architecture Recommendations
- Consider modularizing code (ES6 modules)
- Extract game state into a class/object
- Implement event-driven architecture
- Add unit tests for game logic
- Use TypeScript for type safety

## Important Notes for AI Assistants

### When Modifying Code
1. **Preserve Japanese language** in comments and UI text
2. **Maintain coding style** (no semicolons, global scope pattern)
3. **Test canvas rendering** changes carefully (coordinate system is scaled)
4. **Verify collision detection** after physics changes
5. **Update README.md** if user-facing features change
6. **Keep responsive design** working on mobile

### Common Pitfalls
- ❌ Don't add semicolons (breaks style consistency)
- ❌ Don't use modules (file expects global scope)
- ❌ Don't translate Japanese text without explicit request
- ❌ Don't add external dependencies (keep it vanilla)
- ❌ Don't modify canvas size without adjusting scale factor

### Git Practices
- Commit messages should be in Japanese (follow existing pattern)
- Always work on feature branches (never push to main)
- Current development branch: `claude/add-claude-documentation-s6g5U`
- Use descriptive commit messages matching existing style

### Before Making Changes
1. Read existing code to understand current patterns
2. Test in browser (open index.html locally)
3. Check responsive behavior
4. Verify game logic integrity
5. Ensure no regressions in existing features

## Deployment

### Production Checklist
- [ ] Test in multiple browsers (Chrome, Firefox, Safari, Edge)
- [ ] Verify mobile responsive layout
- [ ] Check keyboard controls work
- [ ] Ensure no console errors
- [ ] Validate HTML/CSS
- [ ] Optimize assets (if images added)

### Hosting Options
- Static file hosting (GitHub Pages, Netlify, Vercel)
- No server-side requirements
- No build step required
- No environment variables needed

## Project Metadata

- **Language:** Japanese (comments, UI text)
- **Codebase Size:** ~600 lines total
- **Complexity:** Low-medium (single-file architecture)
- **Dependencies:** None (pure vanilla stack)
- **Browser Support:** Modern browsers only (ES6+)
- **Last Updated:** December 2025 (based on recent commits)

---

**Document Version:** 1.0
**Created:** 2025-12-19
**Purpose:** Guide AI assistants working on this codebase
