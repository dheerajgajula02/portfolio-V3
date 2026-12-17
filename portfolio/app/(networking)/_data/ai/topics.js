import entries from './topics.json';

export const topics = entries.map((topic, i) => ({...topic, n: i + 1}));
export const bands = [...new Set(topics.map(t => t.label))].map(label => ({
  label,
  units: topics.filter(t => t.label === label).map(({id, n, title}) => ({id, n, title})),
}));
