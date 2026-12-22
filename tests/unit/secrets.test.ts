import { describe, expect, it } from 'vitest';
import { forbiddenTracked, scanText } from '../../scripts/secrets-lib.ts';

describe('forbiddenTracked', () => {
  it('flags env files, keys, private copy and _source, but allows .env.example', () => {
    const files = [
      '.env',
      '.env.local',
      '.env.production',
      'config/.env',
      'certs/site.pem',
      'certs/site.key',
      'copy.private.js',
      '_source/photos/a.jpg',
      '.env.example',
      'src/pages/index.astro',
      'src/keyboard.ts',
    ];
    expect(forbiddenTracked(files)).toEqual(files.slice(0, 8));
  });
});

describe('scanText', () => {
  const rules = (t: string) => scanText('x.ts', t).map((f) => f.rule);

  it('finds secrets and private identifiers', () => {
    expect(rules('-----BEGIN RSA PRIVATE KEY-----')).toContain('private key block');
    expect(rules('key=' + 'AKIA' + 'ABCDEFGHIJKLMNOP')).toContain('AWS access key');
    expect(rules('t = "ghp_' + 'a'.repeat(36) + '"')).toContain('GitHub token');
    expect(rules('https://n8n.example.com/webhook/3f2e1a9c-aaaa-bbbb')).toContain(
      'n8n or hook webhook URL',
    );
    expect(rules('Policy number: ABC-12345')).toContain('policy number');
    expect(rules('mail me at someone@gmail.com')).toContain('personal email address');
    expect(rules('robg@uboss.ai')).toContain('uboss internal address');
  });

  it('reports the line number', () => {
    expect(scanText('a.ts', 'ok\nok\nsomeone@gmail.com')[0]).toMatchObject({
      file: 'a.ts',
      line: 3,
    });
  });

  it('passes ordinary site code', () => {
    const ok = [
      'const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/;',
      'tel:+17814759595',
      'PUBLIC_QUOTE_ENDPOINT=',
      'https://schema.org',
      'Insured',
    ].join('\n');
    expect(scanText('a.ts', ok)).toEqual([]);
  });
});
