import type { Locator, Page } from "@playwright/test";
import type { Genre } from "../api/types";

export type SortOption = "title" | "price-asc" | "price-desc" | "rating";

export class CatalogPage {
  readonly heading: Locator;
  readonly message: Locator;
  readonly resultsCount: Locator;
  readonly bookCards: Locator;
  readonly bookTitles: Locator;
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly genreSelect: Locator;
  private readonly sortSelect: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole("heading", { level: 1 });
    this.message = page.locator("#message");
    this.resultsCount = page.getByTestId("results-count");
    this.bookCards = page.getByTestId("book-card");
    this.bookTitles = this.bookCards.getByRole("heading", { level: 2 });
    this.searchInput = page.getByRole("searchbox", { name: "Search" });
    this.searchButton = page.getByRole("button", { name: "Search" });
    this.genreSelect = page.getByLabel("Genre");
    this.sortSelect = page.getByLabel("Sort by");
  }

  // NAVIGATION
  async open(): Promise<void> {
    await this.page.goto("/");
  }

  // ACTIONS
  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await this.searchButton.click();
  }

  async filterByGenre(genre: Genre): Promise<void> {
    await this.genreSelect.selectOption(genre);
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async addToCart(title: string): Promise<void> {
    await this.page
      .getByRole("button", { name: `Add ${title} to cart` })
      .click();
  }
}
