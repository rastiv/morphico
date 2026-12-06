// The <svg> of a face: brows, eyes and mouth in one path (CSS color), the pupils clipped to the eyes. Transparent pupils
// are not drawn but cut out of the eyes with a mask, so whatever is behind the face shows through them.
import { createSvgElement } from '../svg.ts';
import type { FacePaths } from './paths.ts';

export interface FaceSvg {
  svg: SVGSVGElement;
  /** Everything reactions squash and tilt (the clip path and mask follow: they are in its coordinates). */
  facePieces: SVGGElement;
  draw(paths: FacePaths): void;
}

/** Far enough around the 24 × 24 face for any reaction (as for a clip(): the region is not the bounding box). */
const MASK_REGION = { x: -24, y: -24, width: 72, height: 72 };

let faceSvgCount = 0;

export const createFaceSvg = (size: string, pupilColor: string): FaceSvg => {
  const id = `morphico-face-${++faceSvgCount}`;
  const svg = createSvgElement('svg', { viewBox: '0 0 24 24', fill: 'currentColor', role: 'img' });
  svg.style.width = size;
  svg.style.height = size;
  svg.style.overflow = 'visible';
  const clipPath = svg.appendChild(createSvgElement('clipPath', { id: `${id}-eyes` }));
  const eyesPath = clipPath.appendChild(createSvgElement('path'));
  const facePieces = svg.appendChild(createSvgElement('g'));
  const featuresPath = facePieces.appendChild(createSvgElement('path'));
  const pupilsPath = createSvgElement('path', { 'clip-path': `url(#${id}-eyes)` });

  if (pupilColor === 'transparent') {
    // white keeps the features, the black pupils cut holes in the eyes
    const mask = svg.insertBefore(createSvgElement('mask', { id: `${id}-pupils`, maskUnits: 'userSpaceOnUse', ...MASK_REGION }), facePieces);
    mask.appendChild(createSvgElement('rect', { ...MASK_REGION, fill: 'white' }));
    mask.appendChild(pupilsPath).setAttribute('fill', 'black');
    featuresPath.setAttribute('mask', `url(#${id}-pupils)`);
  } else {
    facePieces.appendChild(pupilsPath).setAttribute('fill', pupilColor);
  }

  return {
    svg,
    facePieces,
    draw(paths) {
      featuresPath.setAttribute('d', paths.features);
      eyesPath.setAttribute('d', paths.eyes);
      pupilsPath.setAttribute('d', paths.pupils);
    },
  };
};
