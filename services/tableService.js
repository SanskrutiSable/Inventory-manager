/**
 * DynamoDB Table Setup Service
 * Handles table creation and initialization for DynamoDB Local development.
 * In production, tables should be pre-created via IaC (e.g., CloudFormation/Terraform).
 */

'use strict';

const {
  CreateTableCommand,
  DescribeTableCommand,
  ListTablesCommand,
} = require('@aws-sdk/client-dynamodb');
const { dynamoDBClient, TABLE_NAME } = require('../config/database');

/**
 * Checks if the inventory table exists.
 * @returns {Promise<boolean>}
 */
async function tableExists() {
  try {
    const command = new DescribeTableCommand({ TableName: TABLE_NAME });
    await dynamoDBClient.send(command);
    return true;
  } catch (error) {
    if (error.name === 'ResourceNotFoundException') {
      return false;
    }
    throw error;
  }
}

/**
 * Creates the inventory DynamoDB table with the required schema.
 * Uses 'id' as the partition key (String).
 * @returns {Promise<void>}
 */
async function createTable() {
  const command = new CreateTableCommand({
    TableName: TABLE_NAME,
    AttributeDefinitions: [
      { AttributeName: 'id', AttributeType: 'S' },
    ],
    KeySchema: [
      { AttributeName: 'id', KeyType: 'HASH' },
    ],
    BillingMode: 'PAY_PER_REQUEST', // On-demand capacity (no need to set read/write units)
  });

  await dynamoDBClient.send(command);
  console.log(`✅  Table "${TABLE_NAME}" created successfully.`);
}

/**
 * Ensures the inventory table exists; creates it if it does not.
 * Called once at application startup.
 * @returns {Promise<void>}
 */
async function initializeTable() {
  try {
    const exists = await tableExists();
    if (exists) {
      console.log(`✅  Table "${TABLE_NAME}" already exists.`);
    } else {
      console.log(`⚙️   Table "${TABLE_NAME}" not found. Creating...`);
      await createTable();
    }
  } catch (error) {
    console.error('❌  Failed to initialize DynamoDB table:', error.message);
    throw error;
  }
}

module.exports = { initializeTable, tableExists, createTable };
