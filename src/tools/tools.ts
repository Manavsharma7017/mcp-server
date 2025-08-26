import type { Tool } from '@modelcontextprotocol/sdk/types.js';

export const mongoTools: Tool[] = [
  {
    name: 'create_document',
    description: 'Create a single document in a MongoDB collection',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        },
        collection: {
          type: 'string',
          description: 'Collection name'
        },
        document: {
          type: 'object',
          description: 'Document to insert'
        },
        options: {
          type: 'object',
          description: 'Additional options for the insert operation',
          properties: {},
          additionalProperties: true
        }
      },
      required: ['database', 'collection', 'document'],
      additionalProperties: false
    }
  },
  {
    name: 'create_documents',
    description: 'Create multiple documents in a MongoDB collection',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        },
        collection: {
          type: 'string',
          description: 'Collection name'
        },
        documents: {
          type: 'array',
          items: {
            type: 'object'
          },
          description: 'Array of documents to insert'
        },
        options: {
          type: 'object',
          description: 'Additional options for the insert operation',
          properties: {},
          additionalProperties: true
        }
      },
      required: ['database', 'collection', 'documents'],
      additionalProperties: false
    }
  },
  {
    name: 'read_documents',
    description: 'Read documents from a MongoDB collection with optional filtering and pagination',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        },
        collection: {
          type: 'string',
          description: 'Collection name'
        },
        query: {
          type: 'object',
          description: 'MongoDB query filter',
          additionalProperties: true
        },
        options: {
          type: 'object',
          description: 'Query options',
          properties: {
            limit: {
              type: 'number',
              description: 'Limit number of results'
            },
            skip: {
              type: 'number',
              description: 'Skip number of documents'
            },
            sort: {
              type: 'object',
              description: 'Sort specification',
              additionalProperties: true
            },
            projection: {
              type: 'object',
              description: 'Fields to include/exclude',
              additionalProperties: true
            }
          },
          additionalProperties: true
        }
      },
      required: ['database', 'collection'],
      additionalProperties: false
    }
  },
  {
    name: 'update_document',
    description: 'Update document(s) in a MongoDB collection',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        },
        collection: {
          type: 'string',
          description: 'Collection name'
        },
        filter: {
          type: 'object',
          description: 'Filter to match documents',
          additionalProperties: true
        },
        update: {
          type: 'object',
          description: 'Update operations',
          additionalProperties: true
        },
        options: {
          type: 'object',
          description: 'Update options',
          properties: {
            upsert: {
              type: 'boolean',
              description: 'Create document if not found'
            },
            multi: {
              type: 'boolean',
              description: 'Update multiple documents'
            }
          },
          additionalProperties: true
        }
      },
      required: ['database', 'collection', 'filter', 'update'],
      additionalProperties: false
    }
  },
  {
    name: 'delete_document',
    description: 'Delete document(s) from a MongoDB collection',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        },
        collection: {
          type: 'string',
          description: 'Collection name'
        },
        filter: {
          type: 'object',
          description: 'Filter to match documents to delete',
          additionalProperties: true
        },
        options: {
          type: 'object',
          description: 'Delete options',
          properties: {
            multi: {
              type: 'boolean',
              description: 'Delete multiple documents'
            }
          },
          additionalProperties: true
        }
      },
      required: ['database', 'collection', 'filter'],
      additionalProperties: false
    }
  },
  {
    name: 'aggregate',
    description: 'Execute MongoDB aggregation pipeline',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        },
        collection: {
          type: 'string',
          description: 'Collection name'
        },
        pipeline: {
          type: 'array',
          items: {
            type: 'object'
          },
          description: 'Aggregation pipeline stages'
        },
        options: {
          type: 'object',
          description: 'Aggregation options',
          properties: {
            allowDiskUse: {
              type: 'boolean',
              description: 'Allow disk usage for large datasets'
            },
            maxTimeMS: {
              type: 'number',
              description: 'Maximum execution time in milliseconds'
            },
            batchSize: {
              type: 'number',
              description: 'Batch size for cursor'
            }
          },
          additionalProperties: true
        }
      },
      required: ['database', 'collection', 'pipeline'],
      additionalProperties: false
    }
  },
  {
    name: 'get_collection_stats',
    description: 'Get statistics for a MongoDB collection',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        },
        collection: {
          type: 'string',
          description: 'Collection name'
        }
      },
      required: ['database', 'collection'],
      additionalProperties: false
    }
  },
  {
    name: 'list_collections',
    description: 'List all collections in a MongoDB database',
    inputSchema: {
      type: 'object',
      properties: {
        database: {
          type: 'string',
          description: 'Database name'
        }
      },
      required: ['database'],
      additionalProperties: false
    }
  }
];