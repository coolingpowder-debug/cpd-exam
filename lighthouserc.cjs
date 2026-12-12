const siteUrl = 'http://localhost';

module.exports = {
  ci: {
    collect: {
      staticDistDir: '.',
      url: [
        siteUrl,
        ...Array.from({ length: 20 }, (_, index) => `${siteUrl}/ep${index + 1}.html`),
      ],
      numberOfRuns: 1,
      settings: {
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        maxWaitForLoad: 60000,
        blockedUrlPatterns: [
          '*google-analytics.com/g/collect*',
          '*analytics.google.com/g/collect*',
        ],
      },
    },
    assert: {
      assertions: {
        'categories:seo': ['warn', { minScore: 0.9 }],
        'categories:performance': ['warn', { minScore: 0.5 }],
        'categories:accessibility': ['warn', { minScore: 0.8 }],
        'categories:best-practices': ['warn', { minScore: 0.8 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: 'lighthouseci-results',
    },
  },
};
