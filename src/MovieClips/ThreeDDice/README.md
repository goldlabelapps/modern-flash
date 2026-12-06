# ThreeDDice

`ThreeDDice` combines a six-card interactive grid menu with a projected 3D SVG die powered by the `PokerDice` cube engine.

## States

- **`unrolled`**: Displays the six character cards (`Biker`, `Chix`, `Hippy`, `Mumma`, `Punk`, `Rocker`) in a responsive grid (`2x3` on narrow viewports, `3x2` at `640px` and above). Clicking any card opens its detail overlay; closing the overlay returns to the `unrolled` grid.
- **`wrapping`**: Transitional GSAP timeline triggered when switching from `unrolled` to `die`. Each card animates from its grid slot towards the stage centre, folding into a die silhouette before handing off to the 3D SVG stage.
- **`die`**: Renders all six character SVGs on the faces of a 3D projected cube (`front`, `right`, `back`, `left`, `top`, `bottom`) with slow randomised auto-spin and pointer drag inspection.
- **`rolling`**: Triggered by clicking the die or pressing `Enter` while in `die` or `rolling` mode. The die lifts, tumbles through multiple rotations, and settles squarely on a randomly selected face. Clicking or pressing `Enter` again rolls to a new face.

## Controls & Keyboard Shortcuts

- **Top Toggle Button**: Switches between `Unrolled Grid` and `3D Die` modes.
- **Arrow Keys** (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`): Moves focus across the six cards in `unrolled` mode.
- **`Enter`**: Opens the focused card in `unrolled` mode (or closes it if already open), and rolls the die in `die` or `rolling` mode.
- **`Escape`**: Steps back one level:
  - Open card overlay -> closes back to `unrolled` grid.
  - `unrolled` grid (no open card) -> no action.
  - `rolling` -> returns to `die` auto-spin.
  - `die` -> returns to `unrolled` grid.

## Usage

```tsx
import { ThreeDDice } from './MovieClips/ThreeDDice';

export function Example() {
  return (
    <ThreeDDice
      initialState="unrolled"
      onStateChange={(state) => console.log('State:', state)}
      onCardSelect={(cardId) => console.log('Selected:', cardId)}
    />
  );
}
```

Or via `<Flash />`:

```tsx
import { Flash } from './Flash';

export function StageExample() {
  return <Flash movie="three-d-dice" width="100%" height="100%" />;
}
```

## Files

- [ThreeDDice.tsx](ThreeDDice.tsx): Stage state machine, grid layout, card overlay, wrapping timeline, and keyboard handlers.
- [DieStage.tsx](DieStage.tsx): 3D SVG cube renderer using `cubeEngine.ts` with GSAP ticker auto-spin and roll physics.
- [characters.ts](characters.ts): Six character card definitions (`THREE_D_DICE_CARDS`) backed by `assets/characters/*.svg`.
- [types.ts](types.ts): Public TypeScript interfaces (`ThreeDDiceProps`, `ThreeDDiceMode`, `ThreeDDiceState`).
- [index.ts](index.ts): Barrel exports.
