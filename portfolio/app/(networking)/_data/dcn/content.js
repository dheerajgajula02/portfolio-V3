import labs from './labs.json';
import material from './material.json';
import { bands, topics } from './course';

const labMap = new Map(labs.map(lab => [lab.slug, lab]));
export const getLab = slug => labMap.get(slug);
export const labTopic = slug => topics.find(t => t.labs.includes(slug));
export const shortLab = number => number.replace(/\s*\(.*\)/, '');
export { labs };

export function topicContent(topic) {
  return { ...material.topics[topic.id], labs: topic.labs.map(getLab) };
}

export const courseCounts = {
  lectures: material.lectureCount,
  labs: labs.length,
  readings: new Set(Object.values(material.topics).flatMap(t => t.readings.map(r => r.id))).size,
};

export const rackBands = bands.map(({label, topics: ids}) => ({
  label,
  units: ids.map(id => {
    const i = topics.findIndex(t => t.id === id);
    return {id, n: i + 1, title: topics[i].short};
  }),
}));
export const labOwners = Object.fromEntries(labs.map(l => [l.slug, labTopic(l.slug)?.id]));
