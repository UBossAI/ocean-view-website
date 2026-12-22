import { business } from '../config/business';
import { services } from '../config/services';

/** Plain-text summary for AI crawlers, generated from the config. */
export function buildLlmsTxt(url: string): string {
  return `# ${business.name}

> Landscape construction company based in ${business.basedIn.locality}, ${business.basedIn.region}. ${business.credential}.

## Services

${services.map((s) => `- ${s.title}: ${s.summary}`).join('\n')}

## Towns served

${business.towns.join(', ')}

## Contact

- Phone or text: ${business.phone.display} (${business.phone.e164})
- Free estimate request form: ${url}/#quote
- Website: ${url}/
`;
}
