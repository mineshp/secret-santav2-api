import { theme } from '@email/theme';
import { Text, Section } from '@react-email/components';

export const LoginDetailsCard = ({
  memberName,
  groupName,
  secretPassphrase,
}: {
  memberName: string;
  groupName: string;
  secretPassphrase: string;
}) => (
  <Section
    style={{
      backgroundColor: '#f9f9f9',
      padding: '20px',
      borderRadius: '8px',
      marginTop: '20px',
    }}
  >
    <Text
      style={{
        textAlign: 'center',
        fontSize: '18px',
        marginBottom: '10px',
        color: theme.colors.secondary,
      }}
    >
      Your Login Details
    </Text>

    <Text
      style={{
        textAlign: 'center',
        margin: '5px 0',
        color: theme.colors.primary,
      }}
    >
      <strong>Name:</strong> {memberName}
    </Text>

    <Text
      style={{
        textAlign: 'center',
        margin: '5px 0',
        color: theme.colors.primary,
      }}
    >
      <strong>Group:</strong> {groupName}
    </Text>

    {/* Highlighted Code */}
    <Section
      style={{
        backgroundColor: '#ffffff',
        border: '2px dashed #D4AF37',
        padding: '15px',
        marginTop: '15px',
        textAlign: 'center',
      }}
    >
      <Text style={{ margin: 0, fontSize: '14px', color: '#777' }}>
        Your Secret Code
      </Text>

      <Text
        style={{
          fontSize: '28px',
          letterSpacing: '2px',
          fontWeight: 'bold',
          color: theme.colors.primary,
          margin: '10px 0 0 0',
        }}
      >
        {secretPassphrase}
      </Text>
    </Section>
  </Section>
);
