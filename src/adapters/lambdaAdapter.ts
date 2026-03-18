import { Lambda } from 'aws-sdk';

const lambda = new Lambda({
  endpoint: 'https://lambda.eu-west-1.amazonaws.com',
  region: 'eu-west-1',
});

async function invoke(
  params: Lambda.InvocationRequest,
): Promise<Lambda.InvocationResponse> {
  return lambda.invoke(params).promise();
}

export { invoke };
