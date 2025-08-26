import { z } from 'zod';
export const CreateDocumentSchema = z.object({
  database: z.string().min(1),
  collection: z.string().min(1),
  document: z.record(z.any()),
  options: z.record(z.any()).optional().default({})
});
export const CreateDocumentsSchema = z.object({
  database: z.string().min(1),
  collection: z.string().min(1),
  documents: z.array(z.record(z.any())).min(1),
  options: z.record(z.any()).optional().default({})
});

export const ReadDocumentsSchema = z.object({
  database: z.string().min(1),
  collection: z.string().min(1),
  query: z.record(z.any()).optional().default({}),
  options: z.object({
    limit: z.number().optional(),
    skip: z.number().optional(),
    sort: z.record(z.union([z.literal(1), z.literal(-1)])).optional(),
    projection: z.record(z.union([z.literal(0), z.literal(1)])).optional()
  }).optional().default({})
});
export const UpdateDocumentSchema = z.object({
  database: z.string().min(1),
  collection: z.string().min(1),
  filter: z.record(z.any()),
  update: z.record(z.any()),
  options: z.object({
    upsert: z.boolean().optional(),
    multi: z.boolean().optional().default(false)
  }).optional().default({})
});
export const DeleteDocumentSchema = z.object({
  database: z.string().min(1),
  collection: z.string().min(1),
  filter: z.record(z.any()),
  options: z.object({
    multi: z.boolean().optional().default(false)
  }).optional().default({})
});

export const AggregationSchema = z.object({
  database: z.string().min(1),
  collection: z.string().min(1),
  pipeline: z.array(z.record(z.any())).min(1),
  options: z.object({
    allowDiskUse: z.boolean().optional(),
    maxTimeMS: z.number().optional(),
    batchSize: z.number().optional()
  }).optional().default({})
});

export const CollectionStatsSchema = z.object({
  database: z.string().min(1),
  collection: z.string().min(1)
});

export const ListCollectionsSchema = z.object({
  database: z.string().min(1)
});

// Type definitions
export type CreateDocumentArgs = z.infer<typeof CreateDocumentSchema>;
export type CreateDocumentsArgs = z.infer<typeof CreateDocumentsSchema>;
export type ReadDocumentsArgs = z.infer<typeof ReadDocumentsSchema>;
export type UpdateDocumentArgs = z.infer<typeof UpdateDocumentSchema>;
export type DeleteDocumentArgs = z.infer<typeof DeleteDocumentSchema>;
export type AggregationArgs = z.infer<typeof AggregationSchema>;
export type CollectionStatsArgs = z.infer<typeof CollectionStatsSchema>;
export type ListCollectionsArgs = z.infer<typeof ListCollectionsSchema>;
