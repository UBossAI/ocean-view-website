/** Featured project cards. Captions describe only what is visible. */
export interface ProjectPhoto {
  name: string;
  /** CSS object-position, to frame the finished work. */
  position?: string;
  /** Zoom (1 = none) and its origin, used to crop out equipment at the edges. */
  zoom?: number;
  origin?: string;
}

export interface FeaturedProject {
  title: string;
  caption: string;
  cover: ProjectPhoto;
  supporting: [ProjectPhoto, ProjectPhoto];
}

export const featuredProjects: readonly FeaturedProject[] = [
  {
    title: 'Outdoor Living Patio',
    caption:
      'A paver patio with a stone fire pit and seating, a curved paver walk, lawn and planting beds.',
    // Hero already uses the fire-pit shot, so the cover here is the seating close-up.
    cover: { name: 'fire-pit-table-adirondack-chairs.jpg' },
    supporting: [
      { name: 'curved-paver-walk-planting-bed.jpg' },
      { name: 'hero-outdoor-living-fire-pit.jpg' },
    ],
  },
  {
    title: 'Front Entry in Stone',
    caption:
      'Granite front steps, bluestone-capped stone walls and a stacked-stone wall along the drive.',
    // Services leads with the wide wall shot, so this card leads with the steps.
    cover: { name: 'stone-front-steps-straight-on.jpg' },
    supporting: [
      { name: 'front-entry-stone-walls-steps.jpg' },
      { name: 'stacked-stone-wall-driveway.jpg' },
    ],
  },
  {
    title: 'Modern Patio & Water Feature',
    caption:
      'A long, clean large-format paver patio with a dark border and a raised linear water and planter feature.',
    // Framed tight on the finished patio so equipment at the edges stays out of the crop.
    cover: {
      name: 'modern-patio-water-feature-dusk.jpg',
      position: '70% 100%',
      zoom: 1.45,
      origin: '70% 100%',
    },
    supporting: [
      { name: 'modern-ranch-curved-paver-walk.jpg', zoom: 1.5, origin: '55% 35%' },
      { name: 'modern-ranch-large-format-patio.jpg', zoom: 1.5, origin: '25% 30%' },
    ],
  },
];
