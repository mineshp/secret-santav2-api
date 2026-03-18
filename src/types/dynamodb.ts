import { DynamoDB } from 'aws-sdk';

export interface GetParams {
  TableName: string;
  Key: DynamoDB.Key;
}

export interface QueryParams {
  TableName: string;
  KeyConditionExpression: string;
  ExpressionAttributeValues: DynamoDB.ExpressionAttributeValueMap;
}

export interface ScanParams {
  TableName: string;
}

export interface PutParams {
  TableName: string;
  Item: DynamoDB.PutItemInputAttributeMap;
}

export interface DeleteParams {
  TableName: string;
  Key: DynamoDB.Key;
}

export interface BatchWriteParams {
  RequestItems: DynamoDB.BatchWriteItemRequestMap;
}

export interface UpdateParams {
  TableName: string;
  Key: DynamoDB.Key;
  UpdateExpression: string;
  ExpressionAttributeValues: DynamoDB.ExpressionAttributeValueMap;
}
