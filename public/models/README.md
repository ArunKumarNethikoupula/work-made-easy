# Model assets

The `Hero3D` component (`src/components/landing/Hero3D.tsx`) currently renders a
procedural torus-knot "genie gem" built from Three.js primitives, so no binary
model file is required to run.

To swap in a custom glTF model, drop a `.glb` here (e.g. `genie-lamp.glb`) and
load it with `useGLTF('/models/genie-lamp.glb')` from `@react-three/drei`,
keeping the DPR cap and reduced-motion handling intact.
