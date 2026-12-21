import type { JobType } from './services';

/**
 * Photo manifest. `name` is the file in src/assets/photos/ (copied in PR 2),
 * `sourceFolder` + `sourceFile` point into _source/photos/.
 * Alt text describes only what is visible: no towns, prices or client names.
 * TODO (PR 2): confirm the tier/file name of photos marked `unverified`.
 */
export type PhotoCategory = JobType | 'before';

export interface PhotoEntry {
  name: string;
  sourceFolder: string;
  sourceFile: string;
  alt: string;
  category: PhotoCategory;
  credit: string;
  unverified?: boolean;
}

const credit = 'Ocean View job photo';

export const photos: readonly PhotoEntry[] = [
  {
    name: 'hero-outdoor-living-fire-pit.jpg',
    sourceFolder: 'outdoor-kitchen-fire-pit-patio',
    sourceFile: 'T1 after - A92 - Unknown-92.jpeg',
    alt: 'Stone fire-pit seating area, outdoor kitchen and lawn on a paver patio',
    category: 'patios',
    credit,
  },
  {
    name: 'outdoor-kitchen-island-pavers.jpg',
    sourceFolder: 'outdoor-kitchen-fire-pit-patio',
    sourceFile: 'T2 after - A90 - Unknown-90.jpeg',
    alt: 'Outdoor kitchen island with a grill on large-format pavers',
    category: 'patios',
    credit,
  },
  {
    name: 'fire-pit-table-adirondack-chairs.jpg',
    sourceFolder: 'outdoor-kitchen-fire-pit-patio',
    sourceFile: 'T1 after - A89 - Unknown-89.jpeg',
    alt: 'Fire-pit table surrounded by Adirondack chairs',
    category: 'patios',
    credit,
    unverified: true,
  },
  {
    name: 'curved-paver-walk-planting-bed.jpg',
    sourceFolder: 'outdoor-kitchen-fire-pit-patio',
    sourceFile: 'T1 after - A91 - Unknown-91.jpeg',
    alt: 'Curved paver walk beside a lawn and planting bed',
    category: 'walkways',
    credit,
    unverified: true,
  },
  {
    name: 'flagstone-patio-curved-wall.jpg',
    sourceFolder: 'blue-house-patio-wall-steps',
    sourceFile: 'T1 after - A65 - Unknown-65.jpeg',
    alt: 'Irregular flagstone patio with a curved stone wall',
    category: 'patios',
    credit,
  },
  {
    name: 'blue-house-paver-patio-stone-wall-after.jpg',
    sourceFolder: 'blue-house-patio-wall-steps',
    sourceFile: 'T1 after - A63 - Unknown-63.jpeg',
    alt: 'Paver patio and stone-veneer wall with a bluestone cap',
    category: 'patios',
    credit,
  },
  {
    name: 'blue-house-graded-yard-before.jpg',
    sourceFolder: 'blue-house-patio-wall-steps',
    sourceFile: 'T2 before - A61 - Unknown-61.jpeg',
    alt: 'Bare graded dirt yard behind a navy house, before construction',
    category: 'before',
    credit,
  },
  {
    name: 'front-entry-stone-walls-steps.jpg',
    sourceFolder: 'front-entry-stone-walls-steps',
    sourceFile: 'T1 after - A59 - Unknown-59.jpeg',
    alt: 'Bluestone-capped stone walls framing stone steps to the front entry',
    category: 'walls',
    credit,
  },
  {
    name: 'stacked-stone-wall-driveway.jpg',
    sourceFolder: 'front-entry-stone-walls-steps',
    sourceFile: 'T1 after - A55 - Unknown-55.jpeg',
    alt: 'Stacked-stone wall with a bluestone cap along a driveway',
    category: 'walls',
    credit,
    unverified: true,
  },
  {
    name: 'stone-front-steps-straight-on.jpg',
    sourceFolder: 'front-entry-stone-walls-steps',
    sourceFile: 'T1 after - A60 - Unknown-60.jpeg',
    alt: 'Stone front steps seen straight on',
    category: 'walls',
    credit,
    unverified: true,
  },
  {
    name: 'gray-paver-driveway.jpg',
    sourceFolder: 'gray-paver-driveway',
    sourceFile: 'T2 after - B3 - Unknown-03.jpeg',
    alt: 'Gray paver driveway seen from the street',
    category: 'walkways',
    credit,
  },
  {
    name: 'curved-paver-walkway-border.jpg',
    sourceFolder: 'curved-paver-walkway',
    sourceFile: 'T2 after - A32 - Unknown-32.jpeg',
    alt: 'Curved paver walkway with a contrasting border',
    category: 'walkways',
    credit,
  },
  {
    name: 'front-yard-turf-flagstone.jpg',
    sourceFolder: 'front-yard-turf-flagstone',
    sourceFile: 'T2 after - A85 - Unknown-85.jpeg',
    alt: 'Curved turf lawn meeting a flagstone patio',
    category: 'turf',
    credit,
  },
  {
    name: 'modern-patio-water-feature-dusk.jpg',
    sourceFolder: 'modern-ranch-patio-water-feature',
    sourceFile: 'T1 after - B24 - Unknown-024.jpeg',
    alt: 'Long modern paver patio with a raised linear water and planter feature at dusk',
    category: 'patios',
    credit,
  },
  {
    name: 'modern-ranch-curved-paver-walk.jpg',
    sourceFolder: 'modern-ranch-patio-water-feature',
    sourceFile: 'T1 after - B21 - Unknown-021.jpeg',
    alt: 'Curved paver walk beside a low stone wall',
    category: 'walkways',
    credit,
    unverified: true,
  },
  {
    name: 'modern-ranch-large-format-patio.jpg',
    sourceFolder: 'modern-ranch-patio-water-feature',
    sourceFile: 'T1 after - B26 - Unknown-026.jpeg',
    alt: 'Light large-format paver patio with a dark border and steps',
    category: 'patios',
    credit,
    unverified: true,
  },
  {
    name: 'gallery-paver-patio-wood-deck.jpg',
    sourceFolder: 'paver-patio-screened-porch-deck',
    sourceFile: 'T2 after - A54 - Unknown-54.jpeg',
    alt: 'Paver patio beside a wood deck with a table and chairs',
    category: 'patios',
    credit,
  },
  {
    name: 'gallery-pool-paver-surround.jpg',
    sourceFolder: 'pool-patio-cabana-fence',
    sourceFile: 'T2 after - A17 - Unknown-17.jpeg',
    alt: 'Swimming pool with a paver surround',
    category: 'patios',
    credit,
  },
  {
    name: 'gallery-fieldstone-wall-wide-steps.jpg',
    sourceFolder: 'fieldstone-retaining-wall-steps',
    sourceFile: 'T2 after - A40 - Unknown-40.jpeg',
    alt: 'Fieldstone retaining wall with wide stone steps',
    category: 'walls',
    credit,
  },
  {
    name: 'gallery-fieldstone-wall-above-patio.jpg',
    sourceFolder: 'stone-boulder-retaining-wall-patio',
    sourceFile: 'T2 after - B32 - Unknown-032.jpeg',
    alt: 'Fieldstone wall rising above a paver patio',
    category: 'walls',
    credit,
  },
  {
    name: 'gallery-stone-stairway.jpg',
    sourceFolder: 'stone-stairway',
    sourceFile: 'T2 after - A14 - Unknown-14.jpeg',
    alt: 'Stone stair treads between stone side walls',
    category: 'walls',
    credit,
  },
  {
    name: 'gallery-block-retaining-wall.jpg',
    sourceFolder: 'block-retaining-wall',
    sourceFile: 'T2 after - A25 - Unknown-25.jpeg',
    alt: 'Segmental block retaining wall with a gravel bed',
    category: 'walls',
    credit,
  },
  {
    name: 'gallery-herringbone-paver-court.jpg',
    sourceFolder: 'herringbone-paver-driveway',
    sourceFile: 'T2 after - B8 - Unknown-08.jpeg',
    alt: 'Herringbone-pattern paver driveway court',
    category: 'walkways',
    credit,
  },
  {
    name: 'gallery-turf-paver-walk-side-yard.jpg',
    sourceFolder: 'side-yard-turf-paver-walk',
    sourceFile: 'T2 after - B4 - Unknown-04.jpeg',
    alt: 'Turf panels and a paver walk beside a house',
    category: 'turf',
    credit,
  },
  {
    name: 'gallery-backyard-turf-curved-edge.jpg',
    sourceFolder: 'backyard-turf-pool',
    sourceFile: 'T2 after - A46 - Unknown-46.jpeg',
    alt: 'Clean turf lawn with a curved stone edge',
    category: 'turf',
    credit,
  },
];
