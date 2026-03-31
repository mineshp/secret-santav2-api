import {
  Html,
  Body,
  Container,
  Section,
  Head,
  Preview,
} from '@react-email/components';

export const Layout = ({
  children,
  preview,
}: {
  children: React.ReactNode;
  preview?: string;
}) => {
  return (
    <Html>
      <Head />

      {preview && <Preview>{preview}</Preview>}

      <Body
        style={{
          backgroundColor: '#f2f8f9',
          fontFamily: 'Arial, sans-serif',
          margin: 0,
          padding: 0,
        }}
      >
        <Container
          style={{
            backgroundColor: '#ffffff',
            maxWidth: '500px',
            margin: '20px auto',
            padding: '20px',
            borderRadius: '8px',
          }}
        >
          {children}
        </Container>
      </Body>
    </Html>
  );
};
