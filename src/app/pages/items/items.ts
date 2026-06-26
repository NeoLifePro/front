import { Component } from '@angular/core';

interface DroppedItem {
  name: string;
  owner: string;
  count: number;
  price: number;
  rarity: string;
}

@Component({
  selector: 'app-items',
  imports: [],
  templateUrl: './items.html',
  styleUrl: './items.css',
})
export class Items {
  sortMenuOpen = false;
  selectedSort = 'Count (High to Low)';
  viewMode: 'all' | 'profile' = 'all';
  searchQuery = '';
  readonly pageSize = 10;
  currentPage = 1;

  readonly items: DroppedItem[] = [
    { name: 'Sapphire Blade', owner: 'Lemle', count: 3, price: 12.5, rarity: 'Rare' },
    { name: 'Crystal Shield', owner: 'Alex', count: 1, price: 28, rarity: 'Epic' },
    { name: 'Iron Helm', owner: 'Lemle', count: 7, price: 3.2, rarity: 'Common' },
    { name: 'Mystic Ring', owner: 'Marta', count: 2, price: 15.75, rarity: 'Rare' },
    { name: 'Golden Boots', owner: 'Alex', count: 1, price: 19.99, rarity: 'Epic' },
    { name: 'Silver Bow', owner: 'Lemle', count: 4, price: 8.4, rarity: 'Uncommon' },
    { name: 'Emerald Staff', owner: 'Nikita', count: 1, price: 42, rarity: 'Legendary' },
    { name: 'Bronze Dagger', owner: 'Marta', count: 9, price: 1.8, rarity: 'Common' },
    { name: 'Ruby Amulet', owner: 'Lemle', count: 2, price: 17.25, rarity: 'Rare' },
    { name: 'Shadow Cloak', owner: 'Alex', count: 1, price: 36.3, rarity: 'Epic' },
    { name: 'Steel Axe', owner: 'Nikita', count: 5, price: 4.6, rarity: 'Uncommon' },
    { name: 'Moonstone Charm', owner: 'Lemle', count: 1, price: 24.75, rarity: 'Epic' },
    { name: 'Leather Gloves', owner: 'Marta', count: 12, price: 0.95, rarity: 'Common' },
    { name: 'Dragon Scale', owner: 'Alex', count: 1, price: 55, rarity: 'Legendary' },
    { name: 'Frost Wand', owner: 'Lemle', count: 3, price: 9.9, rarity: 'Rare' },
    { name: 'Hunter Cape', owner: 'Nikita', count: 4, price: 5.25, rarity: 'Uncommon' },
    { name: 'Obsidian Orb', owner: 'Marta', count: 1, price: 31.4, rarity: 'Epic' },
    { name: 'Ancient Coin', owner: 'Alex', count: 18, price: 0.7, rarity: 'Common' },
    { name: 'Storm Hammer', owner: 'Lemle', count: 2, price: 21.1, rarity: 'Rare' },
    { name: 'Phoenix Feather', owner: 'Nikita', count: 1, price: 63, rarity: 'Legendary' },
    { name: 'Mana Potion', owner: 'Marta', count: 20, price: 0.45, rarity: 'Common' },
    { name: 'Arcane Tome', owner: 'Alex', count: 2, price: 14.8, rarity: 'Rare' },
    { name: 'Violet Gem', owner: 'Lemle', count: 6, price: 2.9, rarity: 'Uncommon' },
    { name: 'Royal Crown', owner: 'Nikita', count: 1, price: 88, rarity: 'Legendary' },
    { name: 'Warrior Belt', owner: 'Marta', count: 5, price: 3.75, rarity: 'Uncommon' },
    { name: 'Sunfire Pendant', owner: 'Alex', count: 1, price: 47.5, rarity: 'Epic' },
  ];

  readonly sortOptions = [
    { label: 'Count (High to Low)', value: 'count_desc' },
    { label: 'Count (Low to High)', value: 'count_asc' },
    { label: 'Name (A-Z)', value: 'name_asc' },
    { label: 'Value (High to Low)', value: 'value_desc' },
  ];

  get selectedPage(): string {
    return this.viewMode === 'profile' ? 'All items' : 'Profile item';
  }

  get searchPlaceholder(): string {
    return this.viewMode === 'profile' ? 'profile name...' : 'Search items...';
  }

  get filteredItems(): DroppedItem[] {
    const query = this.searchQuery.trim().toLowerCase();

    if (!query) {
      return this.items;
    }

    if (this.viewMode === 'profile') {
      return this.items.filter((item) => item.owner.toLowerCase().includes(query));
    }

    return this.items.filter((item) => item.name.toLowerCase().includes(query));
  }

  get totalRows(): number {
    return this.filteredItems.length;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalRows / this.pageSize));
  }

  get pagedItems(): DroppedItem[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredItems.slice(startIndex, startIndex + this.pageSize);
  }

  get pageStart(): number {
    return this.totalRows === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalRows);
  }

  get totalItems(): number {
    return this.filteredItems.reduce((sum, item) => sum + item.count, 0);
  }

  get totalValue(): number {
    return this.filteredItems.reduce((sum, item) => sum + item.count * item.price, 0);
  }

  get uniqueItems(): number {
    return new Set(this.filteredItems.map((item) => item.name)).size;
  }

  togglePage(): void {
    this.viewMode = this.viewMode === 'profile' ? 'all' : 'profile';
    this.searchQuery = '';
    this.currentPage = 1;
  }

  updateSearch(value: string): void {
    this.searchQuery = value;
    this.currentPage = 1;
  }

  toggleSortMenu(): void {
    this.sortMenuOpen = !this.sortMenuOpen;
  }

  selectSort(label: string): void {
    this.selectedSort = label;
    this.sortMenuOpen = false;
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  itemTotal(item: DroppedItem): number {
    return item.count * item.price;
  }







}




