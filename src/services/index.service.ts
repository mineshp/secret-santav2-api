import getQuotes from '@repositories/quotes.repository';

export async function getHealthCheck(): Promise<{ status: string }> {
  return { status: 'ok' };
}

export async function showRandomSantaQuotes(): Promise<string> {
  const quotes: string[] = getQuotes();

  const getRandomQuotes = (): string => {
    const randNum: number = Math.floor(Math.random() * quotes.length);
    return quotes[randNum];
  };

  return getRandomQuotes();
}
