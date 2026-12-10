import { test, expect } from "../../fixtures/test";
import { uniqueId } from "../../test-data/factories";
import { UI_TEXTS } from "../../test-data/messages";

test.describe("B1, B2: search and genre filter show exactly the matching books", () => {
  test(
    "a title search finds both books, the genre filter keeps only the Fantasy one",
    { tag: "@smoke" },
    async ({ books, catalogPage }) => {
      // Our own books: same unique word in the title, different genres.
      // Nothing else in the catalog contains the word, so the expected result is exact.
      const word = uniqueId();
      const fantasyBook = await books.create({
        title: `${word} Dragons`,
        genre: "Fantasy",
      });
      const historyBook = await books.create({
        title: `${word} Empires`,
        genre: "History",
      });

      await catalogPage.open();
      await catalogPage.search(word);

      await expect(catalogPage.bookTitles).toHaveText([
        fantasyBook.title,
        historyBook.title,
      ]);
      await expect(catalogPage.resultsCount).toHaveText(UI_TEXTS.booksFound(2));

      await catalogPage.filterByGenre("Fantasy");

      await expect(catalogPage.bookTitles).toHaveText([fantasyBook.title]);
      await expect(catalogPage.resultsCount).toHaveText(UI_TEXTS.booksFound(1));
    },
  );
});
