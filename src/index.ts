#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';


import { MongoService } from './service/service.ts';
import { mongoTools } from './tools/tools.ts';
import { logger } from './utils/index.ts';
import {
  CreateDocumentSchema,
  CreateDocumentsSchema,
  ReadDocumentsSchema,
  UpdateDocumentSchema,
  DeleteDocumentSchema,
  AggregationSchema,
  CollectionStatsSchema,
  ListCollectionsSchema
} from './types/types.ts';


class MCPMongoServer {
  private server: Server;
  private mongoService: MongoService;

  constructor() {
    this.server = new Server(
      {
        name: process.env.MCP_SERVER_NAME || 'mongodb-mcp-server',
        version: process.env.MCP_SERVER_VERSION || '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.mongoService = new MongoService(
      process.env.MONGODB_URI || 'mongodb://localhost:27017'
    );

    this.setupToolHandlers();
    this.setupErrorHandling();
  }

  private setupToolHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: mongoTools,
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      
      try {
        switch (name) {
          case 'create_document': {
            const validatedArgs = CreateDocumentSchema.parse(args);
            const result = await this.mongoService.createDocument(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          case 'create_documents': {
            const validatedArgs = CreateDocumentsSchema.parse(args);
            const result = await this.mongoService.createDocuments(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          case 'read_documents': {
            const validatedArgs = ReadDocumentsSchema.parse(args);
            const result = await this.mongoService.readDocuments(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          case 'update_document': {
            const validatedArgs = UpdateDocumentSchema.parse(args);
            const result = await this.mongoService.updateDocument(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          case 'delete_document': {
            const validatedArgs = DeleteDocumentSchema.parse(args);
            const result = await this.mongoService.deleteDocument(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          case 'aggregate': {
            const validatedArgs = AggregationSchema.parse(args);
            const result = await this.mongoService.aggregate(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          case 'get_collection_stats': {
            const validatedArgs = CollectionStatsSchema.parse(args);
            const result = await this.mongoService.getCollectionStats(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          case 'list_collections': {
            const validatedArgs = ListCollectionsSchema.parse(args);
            const result = await this.mongoService.listCollections(validatedArgs);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(result, null, 2),
                },
              ],
            };
          }

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`Tool execution error for ${name}:`, error);
        
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                error: errorMessage,
                tool: name,
                timestamp: new Date().toISOString()
              }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  private setupErrorHandling(): void {
    this.server.onerror = (error) => {
      logger.error('MCP Server error:', error);
    };

    process.on('SIGINT', async () => {
      logger.info('Shutting down MCP MongoDB Server...');
      await this.mongoService.disconnect();
      await this.server.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.info('Shutting down MCP MongoDB Server...');
      await this.mongoService.disconnect();
      await this.server.close();
      process.exit(0);
    });
  }

  async start(): Promise<void> {
    try {
      // Initialize MongoDB connection
      await this.mongoService.connect();
      
      // Start MCP server with stdio transport
      const transport = new StdioServerTransport();
      await this.server.connect(transport);
      
      logger.info('MCP MongoDB Server started successfully');
    } catch (error) {
      logger.error('Failed to start MCP MongoDB Server:', error);
      process.exit(1);
    }
  }
}

// Start the server
const server = new MCPMongoServer();
server.start().catch((error) => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});