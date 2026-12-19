(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ProfileQA = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const topics = [
    {
      id: 'specialty',
      keywords: ['specialize', 'specialty', 'specialise', 'focus', 'role', 'title', 'position', 'job', 'what does he do', 'about'],
      answer: 'Mujtaba is a Senior AI Research & Development Engineer. He designs and ships intelligent products, from applied AI research and production systems through to full-stack web applications and the infrastructure that runs them.'
    },
    {
      id: 'skills',
      keywords: ['technolog', 'tech', 'stack', 'skill', 'tool', 'language', 'framework', 'expertise', 'use', 'work with'],
      answer: 'Three core areas: AI engineering, the MERN stack (MongoDB, Express, React, Node), and DevOps. Day to day that means retrieval and evaluation pipelines, React and Node applications, and containerised CI/CD delivery.'
    },
    {
      id: 'location',
      keywords: ['where', 'based', 'location', 'live', 'country', 'city', 'timezone', 'remote', 'relocat'],
      answer: 'Mujtaba is based in Pakistan and works with teams globally, including fully remote engagements across European and North American time zones.'
    },
    {
      id: 'availability',
      keywords: ['available', 'availability', 'hire', 'hiring', 'contact', 'reach', 'email', 'freelance', 'rate', 'start'],
      answer: 'He is currently available for select projects. The quickest route is the Copy email button above, or the inquiry form, which prepares a message you can paste anywhere.'
    },
    {
      id: 'fit',
      keywords: ['fit', 'suitable', 'suited', 'match', 'right person', 'good for', 'why'],
      answer: 'He is a strong fit for roles that sit between AI research and shipped product, where the same person is expected to prototype a model-backed feature, build the interface around it, and keep it running in production. Try the Industry match section for a role-specific answer.'
    },
    {
      id: 'projects',
      keywords: ['project', 'portfolio', 'built', 'build', 'experience', 'worked', 'case study', 'example'],
      answer: 'The projects, metrics and credentials shown on this page are illustrative placeholders for the layout rather than real engagements. For verified work history, get in touch using the inquiry form.'
    }
  ];

  const fallback = 'This page only covers a short profile summary: Mujtaba is a Senior AI Research & Development Engineer working across AI engineering, the MERN stack and DevOps, based in Pakistan and available for select projects. Ask about his focus, technologies, location or availability, or send an inquiry for anything more specific.';

  function score(question, topic) {
    const text = question.toLowerCase();
    return topic.keywords.reduce((total, keyword) => (text.includes(keyword) ? total + keyword.length : total), 0);
  }

  function answerAbout(question) {
    if (typeof question !== 'string' || !question.trim()) return fallback;
    let best = null;
    let bestScore = 0;
    for (const topic of topics) {
      const value = score(question, topic);
      if (value > bestScore) {
        bestScore = value;
        best = topic;
      }
    }
    return best ? best.answer : fallback;
  }

  return { answerAbout, topics, fallback };
});
