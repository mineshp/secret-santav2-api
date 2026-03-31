# Secret Santa API v2

Version 2 uses typescript and nodejs v20 with integration and deployment into AWS

## Run unit tests

```bash
npm run test
```

## Deploy api to AWS

### Ensure env variable token for JWT_SECRET is set

```bash
export JWT_SECRET=myfaketoken
```

### Deploy API

```bash
AWS_PROFILE=min-aws npx sls deploy
```
