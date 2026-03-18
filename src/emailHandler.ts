import AWS from 'aws-sdk';

import buildHTMLEmail from './email/templates/secretSanta';

const SES = new AWS.SES({ region: 'eu-west-1' });

interface Member {
  memberName: string;
  secretPassphrase: string;
  email: string;
}

interface MailConfig {
  from: string;
  reply_to: string;
  subject: string;
}

interface SendEmailToGroupParams {
  groupName: string;
  members: Member[];
  mailConfig: MailConfig;
}

const sendEmail = async (
  groupName: string,
  { memberName, secretPassphrase, email: to }: Member,
  mailConfig: MailConfig,
): Promise<void> => {
  const { from, reply_to: replyTo, subject } = mailConfig;
  const fromBase64 = Buffer.from(from).toString('base64');

  const htmlBody = buildHTMLEmail({
    memberName,
    groupName,
    secretPassphrase,
    drawYear: new Date().getFullYear(),
  });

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
  console.log(`sent email to ${memberName} - ${to}`);
};

/* eslint-disable-next-line */
const sendEmailToGroup = ({
  groupName,
  members,
  mailConfig,
}: SendEmailToGroupParams): Promise<void>[] =>
  members.map((member) => sendEmail(groupName, member, mailConfig));

export const handler = sendEmailToGroup;
