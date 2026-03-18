import { Lambda } from 'aws-sdk';

import { invoke } from '@adapters/lambdaAdapter';

interface MailConfig {
  from: string | undefined;
  replyTo: string | undefined;
  subject: string;
}

interface EmailParams {
  mailConfig: MailConfig;
  groupName: string;
  members: unknown[];
}

const buildSubject = (groupName: string): string =>
  `Secret Santa ${new Date().getFullYear()} group ${
    groupName.charAt(0).toUpperCase() + groupName.slice(1)
  }  - The wait is over!`;

export async function sendEmail(
  groupName: string,
  members: unknown[], // TODO: Fix this type
): Promise<Lambda.InvocationResponse> {
  const emailParams: EmailParams = {
    mailConfig: {
      from: process.env.SENDER_EMAIL,
      replyTo: process.env.SENDER_EMAIL,
      subject: buildSubject(groupName),
    },
    groupName,
    members,
  };

  return invoke({
    FunctionName: process.env.SEND_EMAIL_FUNCTION ?? 'sendEmail-dev',
    Payload: JSON.stringify(emailParams, null, 2),
  });
}
