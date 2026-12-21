/** Which version is live. Rendered as <meta name="build"> so a later dashboard can read it. */
export const buildInfo = {
  sha: (process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || 'dev').slice(0, 7),
  time: new Date().toISOString(),
};
