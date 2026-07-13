/**
 * DynamoDB Client Configuration
 * Supports both DynamoDB Local (development) and AWS DynamoDB (production)
 * via environment variables.
 */

'use strict';

const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient } = require('@aws-sdk/lib-dynamodb');

/**
 * Build DynamoDB client configuration from environment variables.
 * If DYNAMODB_ENDPOINT is set, it connects to DynamoDB Local.
 */
function buildClientConfig() {
  const config = {
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
    },
  };

  // Use DynamoDB Local endpoint when provided (development mode)
  if (process.env.DYNAMODB_ENDPOINT) {
    config.endpoint = process.env.DYNAMODB_ENDPOINT;
  }

  return config;
}

// Raw DynamoDB client
const dynamoDBClient = new DynamoDBClient(buildClientConfig());

// Document client with marshalling/unmarshalling handled automatically
const docClient = DynamoDBDocumentClient.from(dynamoDBClient, {
  marshallOptions: {
    // Convert empty strings to null instead of throwing errors
    convertEmptyValues: true,
    // Remove undefined attributes from items
    removeUndefinedValues: true,
  },
  unmarshallOptions: {
    // Automatically convert number strings to numbers
    wrapNumbers: false,
  },
});

module.exports = {
  dynamoDBClient,
  docClient,
  TABLE_NAME: process.env.TABLE_NAME || 'inventory-products',
};
