# DreamWalker 3D - Application Documentation

## Overview
DreamWalker 3D is an interactive web application that combines React, Three.js, and Generative AI. It places the user in a 3D environment where they control a cube avatar to navigate through mazes and rooms generated dynamically by Google's Gemini AI.

## Technical Stack

*   **Frontend Framework**: React 18+
*   **3D Rendering**: [React Three Fiber (R3F)](https://docs.pmnd.rs/react-three-fiber) (a React renderer for Three.js)
*   **Styling**: Tailwind CSS
*   **AI Integration**: Google GenAI SDK (`@google/genai`)
*   **Icons**: Lucide React

## File Structure & Responsibilities

### 1. Core Application (`App.tsx`, `index.tsx`)
*   **`App.tsx`**: The main container. It holds the state for the current `worldConfig` (the level layout) and renders the 3D `Scene` and the 2D `WorldBuilder` UI overlay.
*   **`types.ts`**: Defines the TypeScript interfaces for the application. Key types include:
    *   `Wall`: Describes a single wall (position, scale, color).
    *   `WorldConfig`: Describes the entire level (theme, colors, array of walls).

### 2. 3D Components (`components/`)

#### `Scene.tsx`
*   Sets up the R3F `<Canvas>`.
*   Configures lighting (Ambient, Directional), Environment (fog, background color), and Shadows.
*   Renders the `Player`, the generated `Walls`, and the ground plane.
*   Uses `@react-three/drei` for helpers like `SoftShadows` and `Stars`.

#### `Player.tsx`
*   **Movement**: Listens for Keyboard events (WASD/Arrows) to update velocity.
*   **Collision Detection**: Implements a custom Axis-Aligned Bounding Box (AABB) collision system.
    *   It treats the player as a 1x1x1 cube.
    *   Before moving the player on the X or Z axis, it checks if the new position intersects with any `Wall` in the `walls` array.
    *   If an intersection is detected, movement on that axis is blocked.
*   **Camera Follow**: Updates the camera position every frame to follow the player smoothly using linear interpolation (`lerp`).

### 3. AI Service (`services/geminiService.ts`)
*   **Model**: Uses `gemini-2.5-flash` for fast, low-latency generation.
*   **Schema**: Defines a strict JSON schema that forces the AI to return data matching the `WorldConfig` interface.
*   **Prompt Engineering**:
    *   Asks the model to act as a "level designer".
    *   Explicitly requests that the center `(0,0,0)` remains empty to prevent the player from spawning inside a wall.
    *   Requests specific ranges for wall counts (8-20) to ensure playable levels.

### 4. UI (`components/WorldBuilder.tsx`)
*   Provides a text input for the user to describe the world they want (e.g., "A stone dungeon").
*   Calls `generateWorld` from the service layer.
*   Updates the App state with the new configuration upon success.

## Core Concepts

### Coordinate System
*   **Y-Axis**: Up/Down. The ground is at `Y=0`. The player sits at `Y=0.5` (half height).
*   **X/Z-Axis**: The ground plane. Movement happens on these axes.

### Collision Logic
The collision logic in `Player.tsx` is "AABB" (Axis-Aligned Bounding Box). This is efficient for non-rotated boxes.
1.  **Calculate Wall Bounds**: `minX`, `maxX`, `minZ`, `maxZ` based on the wall's position and scale.
2.  **Calculate Player Bounds**: `pMinX`, `pMaxX`, etc., based on the *intended* future position.
3.  **Check Overlap**: If the player's X range overlaps the wall's X range AND the player's Z range overlaps the wall's Z range, a collision is detected.

### Data Flow
1.  User enters prompt -> `WorldBuilder`.
2.  `geminiService` sends prompt to Gemini API.
3.  Gemini returns JSON matching `WorldConfig`.
4.  `App` updates state -> passes new config to `Scene`.
5.  `Scene` re-renders `Walls` and updates `Player`'s collision data.
