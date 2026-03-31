import { renderEmail } from '@email/renderEmail';
import {
  EmailType,
  LambdaRecord,
  MailConfig,
  Member,
} from 'src/emails/types/email';
import AWS from 'aws-sdk';

const SES = new AWS.SES({ region: 'eu-west-1' });
interface LambdaEvent {
  Records: LambdaRecord[];
}

const sendEmail = async (
  emailType: EmailType,
  to: string,
  payload: any,
  mailConfig: MailConfig,
): Promise<void> => {
  const { from, reply_to: replyTo, subject } = mailConfig;
  const fromBase64 = Buffer.from(from).toString('base64');

  const htmlBody = await renderEmail(emailType, payload);

  const sesParams: AWS.SES.SendEmailRequest = {
    Destination: {
      ToAddresses: [to],
    },
    Message: {
      Body: {
        Html: {
          Charset: 'UTF-8',
          Data: htmlBody,
        },
      },
      Subject: {
        Charset: 'UTF-8',
        Data: subject,
      },
    },
    ReplyToAddresses: [replyTo],
    Source: `=?utf-8?B?${fromBase64}?= <${process.env.SENDER_EMAIL}>`,
  };

  await SES.sendEmail(sesParams).promise();
};

// Don't this handler is being used by anything right now.
export const handler = async (event: LambdaEvent) => {
  if (!event.Records?.length) {
    throw new Error('No records found in event');
  }

  await Promise.all(
    event.Records.map(async (record) => {
      const { emailType, mailConfig, payload } = record;

      // Handle different journeys cleanly
      switch (emailType) {
        case 'ADMIN_VERIFICATION':
          return sendEmail(emailType, payload.email, payload, mailConfig);

        case 'MEMBERS_WELCOME':
          return Promise.all(
            payload.members.map((member: Member) =>
              sendEmail(emailType, member.email, member, mailConfig),
            ),
          );

        case 'ADMIN_WELCOME':
          return sendEmail(emailType, payload.email, payload, mailConfig);

        default:
          throw new Error(`Unhandled email type: ${emailType}`);
      }
    }),
  );

  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Emails sent successfully' }),
  };
};
