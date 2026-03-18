import getQuotes from '@repositories/quotes.repository';
import { getHealthCheck, showRandomSantaQuotes } from '@services/index.service';

jest.mock('@repositories/quotes.repository', () => ({
  __esModule: true,
  default: jest.fn(),
}));

test('getHealthCheck', async () => {
  expect(await getHealthCheck()).toEqual({
    status: 'ok',
  });
});

test('showRandomSantaQuotes', async () => {
  (getQuotes as jest.Mock).mockReturnValue(['Ho Ho Ho! Merry Christmas!']);

  const result = await showRandomSantaQuotes();

  expect(result).toEqual('Ho Ho Ho! Merry Christmas!');
});
