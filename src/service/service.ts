import { MongoClient, Db, Collection } from 'mongodb';
import { logger } from '../utils/index.ts';
import type {
  CreateDocumentArgs,
  CreateDocumentsArgs,
  ReadDocumentsArgs,
  UpdateDocumentArgs,
  DeleteDocumentArgs,
  AggregationArgs,
  CollectionStatsArgs,
  ListCollectionsArgs
} from '../types/types.ts';

export class MongoService {
  private client: MongoClient | null = null;
  private isConnected: boolean = false;

  constructor(private connectionUri: string) {}

  async connect(): Promise<void> {
    try {
      if (this.isConnected && this.client) {
        return;
      }

      this.client = new MongoClient(this.connectionUri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      await this.client.connect();
      this.isConnected = true;
      
      logger.info('Successfully connected to MongoDB');
    } catch (error) {
      logger.error('MongoDB connection failed:', error);
      throw new Error(`Database connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.client && this.isConnected) {
        await this.client.close();
        this.isConnected = false;
        logger.info('Disconnected from MongoDB');
      }
    } catch (error) {
      logger.error('Error disconnecting from MongoDB:', error);
    }
  }

  private getDatabase(dbName: string): Db {
    if (!this.client || !this.isConnected) {
      throw new Error('Database not connected');
    }
    return this.client.db(dbName);
  }

  private getCollection(dbName: string, collectionName: string): Collection {
    return this.getDatabase(dbName).collection(collectionName);
  }

  // CRUD Operations
  async createDocument(args: CreateDocumentArgs) {
    try {
      const collection = this.getCollection(args.database, args.collection);
      const result = await collection.insertOne(args.document, args.options);
      
      logger.info(`Document created in ${args.database}.${args.collection}`, {
        insertedId: result.insertedId
      });
      
      return {
        success: true,
        insertedId: result.insertedId,
        acknowledged: result.acknowledged
      };
    } catch (error) {
      logger.error('Create document error:', error);
      throw new Error(`Failed to create document: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async createDocuments(args: CreateDocumentsArgs) {
    try {
      const collection = this.getCollection(args.database, args.collection);
      const result = await collection.insertMany(args.documents, args.options);
      
      logger.info(`${args.documents.length} documents created in ${args.database}.${args.collection}`);
      
      return {
        success: true,
        insertedIds: result.insertedIds,
        insertedCount: result.insertedCount,
        acknowledged: result.acknowledged
      };
    } catch (error) {
      logger.error('Create documents error:', error);
      throw new Error(`Failed to create documents: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async readDocuments(args: ReadDocumentsArgs) {
    try {
      const collection = this.getCollection(args.database, args.collection);
      const { limit, skip, sort, projection } = args.options;
      
      let cursor = collection.find(args.query);
      
      if (projection) cursor = cursor.project(projection);
      if (sort) cursor = cursor.sort(sort);
      if (skip) cursor = cursor.skip(skip);
      if (limit) cursor = cursor.limit(limit);
      
      const documents = await cursor.toArray();
      const totalCount = await collection.countDocuments(args.query);
      
      logger.info(`Read ${documents.length} documents from ${args.database}.${args.collection}`);
      
      return {
        success: true,
        documents,
        count: documents.length,
        totalCount
      };
    } catch (error) {
      logger.error('Read documents error:', error);
      throw new Error(`Failed to read documents: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async updateDocument(args: UpdateDocumentArgs) {
    try {
      const collection = this.getCollection(args.database, args.collection);
      
      const result = args.options.multi 
        ? await collection.updateMany(args.filter, args.update, args.options)
        : await collection.updateOne(args.filter, args.update, args.options);
      
      logger.info(`Updated documents in ${args.database}.${args.collection}`, {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount
      });
      
      return {
        success: true,
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
        acknowledged: result.acknowledged,
        upsertedId: result.upsertedId || null
      };
    } catch (error) {
      logger.error('Update document error:', error);
      throw new Error(`Failed to update document: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async deleteDocument(args: DeleteDocumentArgs) {
    try {
      const collection = this.getCollection(args.database, args.collection);
      
      const result = args.options.multi
        //@ts-ignore
        ? await collection.deleteMany(args.filter, args?.options)
        //@ts-ignore
        : await collection.deleteOne(args.filter, args?.options);

      logger.info(`Deleted documents from ${args.database}.${args.collection}`, {
        deletedCount: result.deletedCount
      });
      
      return {
        success: true,
        deletedCount: result.deletedCount,
        acknowledged: result.acknowledged
      };
    } catch (error) {
      logger.error('Delete document error:', error);
      throw new Error(`Failed to delete document: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Aggregation Pipeline
  async aggregate(args: AggregationArgs) {
    try {
      const collection = this.getCollection(args.database, args.collection);
      const result = await collection.aggregate(args.pipeline, args.options).toArray();
      
      logger.info(`Aggregation completed on ${args.database}.${args.collection}`, {
        pipelineStages: args.pipeline.length,
        resultCount: result.length
      });
      
      return {
        success: true,
        result,
        count: result.length
      };
    } catch (error) {
      logger.error('Aggregation error:', error);
      throw new Error(`Aggregation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Utility Methods
  async getCollectionStats(args: CollectionStatsArgs) {
    try {
      const db = this.getDatabase(args.database);
      const collection = this.getCollection(args.database, args.collection);
      
      const stats = await db.command({ collStats: args.collection });
      const count = await collection.countDocuments();
      
      return {
        success: true,
        stats: {
          count,
          size: stats.size || 0,
          storageSize: stats.storageSize || 0,
          indexes: stats.nindexes || 0,
          avgObjSize: stats.avgObjSize || 0
        }
      };
    } catch (error) {
      logger.error('Get collection stats error:', error);
      throw new Error(`Failed to get collection stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async listCollections(args: ListCollectionsArgs) {
    try {
      const db = this.getDatabase(args.database);
      const collections = await db.listCollections().toArray();
      
      return {
        success: true,
        collections: collections.map(c => ({
          name: c.name,
          type: c.type || 'collection'
        }))
      };
    } catch (error) {
      logger.error('List collections error:', error);
      throw new Error(`Failed to list collections: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}