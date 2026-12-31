import { defineRecords } from '@/core/data';

/** Two people can tick and rename at the same time, so the last change wins. */
export const lists = defineRecords('lists', { columns: ['name'], whenChangedByOthers: 'last-wins' });
