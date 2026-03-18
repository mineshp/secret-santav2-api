import { DynamoDB } from 'aws-sdk';

export interface DeleteKey {
  [key: string]: DynamoDB.DocumentClient.AttributeValue;
}

const dynamodbOptions = process.env.MOCK_DYNAMODB_ENDPOINT
  ? {
      endpoint: process.env.MOCK_DYNAMODB_ENDPOINT,
      sslEnabled: false,
      region: 'local',
    }
  : {
      region: 'eu-west-1',
    };

const docClient = new DynamoDB.DocumentClient(dynamodbOptions);

export async function getItem<T>(
  params: DynamoDB.DocumentClient.GetItemInput,
): Promise<T | undefined> {
  const { Item } = await docClient.get(params).promise();
  return Item as T | undefined;
}

export async function queryItems<T>(
  params: DynamoDB.DocumentClient.QueryInput,
): Promise<T[]> {
  const { Items } = await docClient.query(params).promise();
  return (Items ?? []) as T[];
}

export async function scanItems<T>(
  params: DynamoDB.DocumentClient.ScanInput,
): Promise<T[]> {
  const { Items } = await docClient.scan(params).promise();
  return (Items ?? []) as T[];
}

export async function putItem(
  params: DynamoDB.DocumentClient.PutItemInput,
): Promise<void> {
  await docClient.put(params).promise();
}

export async function deleteItem(
  params: DynamoDB.DocumentClient.DeleteItemInput,
): Promise<void> {
  await docClient.delete(params).promise();
}

export async function updateItem(
  params: DynamoDB.DocumentClient.UpdateItemInput,
): Promise<void> {
  await docClient.update(params).promise();
}

export async function deleteMultiple(
  tableName: string,
  keys: DeleteKey[],
): Promise<void> {
  if (keys.length === 0) return;

  const BATCH_SIZE = 25;

  for (let i = 0; i < keys.length; i += BATCH_SIZE) {
    const batch = keys.slice(i, i + BATCH_SIZE);

    let request: DynamoDB.DocumentClient.BatchWriteItemInput = {
      RequestItems: {
        [tableName]: batch.map((Key) => ({
          DeleteRequest: { Key },
        })),
      },
    };

    // Retry unprocessed items
    let unprocessed = request.RequestItems?.[tableName] ?? [];

    while (unprocessed && unprocessed.length > 0) {
      const response = await docClient.batchWrite(request).promise();

      unprocessed = response.UnprocessedItems?.[tableName] ?? [];

      if (unprocessed && unprocessed.length > 0) {
        request = {
          RequestItems: {
            [tableName]: unprocessed,
          },
        };
      }
    }
  }
}
