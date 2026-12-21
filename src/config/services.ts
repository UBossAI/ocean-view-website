/** The four photo-proven services, in locked display order. */
export type JobType = 'patios' | 'walls' | 'walkways' | 'turf';

export interface Service {
  id: JobType;
  title: string;
  summary: string;
}

export const services: readonly Service[] = [
  {
    id: 'patios',
    title: 'Patios & outdoor living',
    summary: 'Paver and flagstone patios, fire pits and outdoor kitchens built for everyday use.',
  },
  {
    id: 'walls',
    title: 'Stone walls, steps & retaining walls',
    summary: 'Hand-set stone walls and steps that hold the grade and frame the entry.',
  },
  {
    id: 'walkways',
    title: 'Walkways & paver driveways',
    summary: 'Clean paver walks and driveways on a base made to last.',
  },
  {
    id: 'turf',
    title: 'Artificial turf & lawns',
    summary: 'Green, low-care lawns with crisp edges against stone and pavers.',
  },
] as const;
