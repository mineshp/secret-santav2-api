import { Section, Text } from '@react-email/components';
import { theme } from '../theme';

export const BulletList = ({
  heading,
  items,
}: {
  heading: string;
  items: string[];
}) => (
  <Section style={{ padding: '10px 0' }}>
    <Text
      style={{
        fontSize: '16px',
        fontWeight: 'bold',
        color: theme.colors.secondary,
        marginBottom: '10px',
      }}
    >
      {heading}
    </Text>
    <Section style={{ paddingLeft: '15px', marginBottom: '5px' }}>
      {items.map((item, index) => (
        <Text key={index} style={{ fontSize: '14px', margin: '4px 0' }}>
          {item}
        </Text>
      ))}
    </Section>
  </Section>
);
