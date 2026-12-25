import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

export interface Experiment { id: string; name: string; note: string; madeWith: string; View: LazyExoticComponent<ComponentType> }

/** To add an experiment: one component in this folder and one entry here. Its code loads when the visitor scrolls near it. */
export const experiments: Experiment[] = [
  { id: 'mask', name: 'Mask', madeWith: 'Three.js, GSAP', note: 'My mask, built as 3D geometry entirely in code: no model file. Drag to turn it, or take it apart.', View: lazy(() => import('./MaskStudio')) },
  { id: 'pile', name: 'Tools with weight', madeWith: 'Matter.js, JavaScript', note: 'Everything I work with, with real weight and friction. Pick one up and throw it.', View: lazy(() => import('./Pile')) },
  { id: 'letters', name: 'Heavy letters', madeWith: 'Variable font, JavaScript', note: 'Type a word and move across it. Letters gain weight as you get close.', View: lazy(() => import('./HeavyLetters')) },
  { id: 'needles', name: 'Needles', madeWith: 'Canvas, JavaScript', note: 'Every needle points at you. Press to send a wave through them.', View: lazy(() => import('./Needles')) },
]

export const nextExperiments = [
  { name: 'Automation', note: 'A small tool that takes over one repetitive job from start to finish.' },
  { name: 'Modelling in Blender', note: 'A version of the mask sculpted by hand, to compare with the coded one.' },
]
