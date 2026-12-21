/** Featured project cards. Captions describe only what is visible. */
export interface FeaturedProject {
  title: string;
  caption: string;
  cover: string;
  supporting: [string, string];
}

export const featuredProjects: readonly FeaturedProject[] = [
  {
    title: 'Outdoor Living Patio',
    caption:
      'A paver patio with a stone fire pit and seating, a curved paver walk, lawn and planting beds.',
    // Hero already uses the fire-pit shot, so the cover here is the seating close-up.
    cover: 'fire-pit-table-adirondack-chairs.jpg',
    supporting: ['curved-paver-walk-planting-bed.jpg', 'hero-outdoor-living-fire-pit.jpg'],
  },
  {
    title: 'Front Entry in Stone',
    caption:
      'Bluestone-capped stone walls frame stone steps to the front door, with a stacked-stone wall along the drive.',
    cover: 'front-entry-stone-walls-steps.jpg',
    supporting: ['stacked-stone-wall-driveway.jpg', 'stone-front-steps-straight-on.jpg'],
  },
  {
    title: 'Modern Patio & Water Feature',
    caption:
      'A long, clean paver patio with a raised linear water and planter feature, a curved paver walk and a large-format patio with a dark border.',
    cover: 'modern-patio-water-feature-dusk.jpg',
    supporting: ['modern-ranch-curved-paver-walk.jpg', 'modern-ranch-large-format-patio.jpg'],
  },
];
