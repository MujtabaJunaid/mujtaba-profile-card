(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.IndustryMatcher = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const matches = {
    IT: {
      name: 'AI Engineering, MERN Stack & DevOps',
      detail: 'Relevant expertise: AI engineering, the MERN stack, and DevOps delivery.'
    },
    Design: {
      name: 'Product collaboration',
      detail: 'Mujtaba builds polished, accessible interfaces and works closely with product designers.'
    },
    Analytics: {
      name: 'AI research & development',
      detail: 'Relevant expertise: AI research and development, including evaluation and retrieval pipelines.'
    },
    Healthcare: {
      name: 'AI research & development',
      detail: 'Relevant expertise: AI research and development, applied to domain-specific document and record workflows.'
    }
  };

  const roles = {
    'AI Engineer': 'IT',
    'Full-Stack Engineer': 'IT',
    'DevOps Engineer': 'IT',
    'Product Designer': 'Design',
    'Data Analyst': 'Analytics',
    'Healthcare Researcher': 'Healthcare'
  };

  function industryFor(role) {
    return roles[role] || null;
  }

  return { matches, roles, industryFor };
});
