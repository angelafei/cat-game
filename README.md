# 🐱 3D Cat Game
 
A virtual pet game built with React, React Three Fiber, and custom 3D models. Take care of your cat by feeding, playing, grooming, and letting it sleep!
 
## Features
 
- Interactive 3D cat model with idle, eating, playing, grooming, and sleeping animations
- Real-time stat tracking: hunger, happiness, energy, and cleanliness
- Custom 3D props (fish snack, comb, sleeping cat bed) animated with `useFrame`
- Camera auto-reset for consistent prop positioning during actions
- Responsive layout with CSS Modules for clean, themeable styling
## Tech Stack
 
- **React** (Vite)
- **Three.js** via `@react-three/fiber`
- **@react-three/drei** for model loading and camera controls
- **CSS Modules** for component-scoped styling
- 3D models created with **Meshy**
## Project Structure
 
```
src/
├── App.jsx                 # Main layout (3D scene + UI panels)
├── App.module.css
├── CatModel.jsx             # Cat model + idle/eat/play/groom animations
├── SnackModel.jsx            # Fish snack flying animation
├── CombModel.jsx              # Comb grooming animation
├── SleepModel.jsx               # Cat bed + sleeping cat model
├── CameraReset.jsx                # Resets camera angle per action
├── GameUI.jsx                       # Left side panel (stats, mood)
├── GameUI.module.css
├── ActionBar.jsx                       # Bottom action buttons
├── ActionBar.module.css
├── useGameStore.jsx                       # Game state (Context API)
└── styles/
    └── theme.css                            # Shared CSS variables
public/
├── cat.glb
├── snack.glb
├── comb.glb
└── sleep.glb
```