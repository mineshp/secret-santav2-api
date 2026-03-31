// Block AWS usage but allow module loading
export const mockDocumentClient = {
  get: jest.fn(),
  put: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  query: jest.fn(),
  scan: jest.fn(),
};

process.env.SENDER_EMAIL = 'test@example.com';
process.env.REPLY_TO_EMAIL = 'reply@example.com';

export const mockLambda = {
  invoke: jest.fn(),
};

jest.mock('aws-sdk', () => ({
  DynamoDB: {
    DocumentClient: jest.fn(() => mockDocumentClient),
  },
  // Lambda: jest.fn(() => mockLambda),
  Lambda: jest.fn().mockImplementation(() => ({
    invoke: jest
      .fn()
      .mockReturnValue({ promise: jest.fn().mockResolvedValue({}) }),
  })),
}));

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  jest.restoreAllMocks();
});
