declare namespace NodeJS {
  interface ProcessEnv {
    AWS_REGION: string;
    NODE_ENV: 'development' | 'production';
  }
}
