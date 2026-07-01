import { Component } from '@angular/core';

interface FarmAccount {
  login: string;
  status: 'Active' | 'Farmed' | 'Banned';
  balance: string;
}

interface StorageAccount {
  login: string;
  status: 'Not Banned' | 'Banned';
  linkedFarmAccounts: string[];
}

@Component({
  selector: 'app-storage',
  imports: [],
  templateUrl: './storage.html',
  styleUrls: ['./storage.css', './storage-table.css'],
})
export class Storage {
  selectedStorage: StorageAccount | null = null;
  notification = '';

  readonly farmAccounts: FarmAccount[] = [
    { login: 'farm_alpha', status: 'Farmed', balance: '12 items' },
    { login: 'farm_bravo', status: 'Active', balance: '4 items' },
    { login: 'farm_delta', status: 'Farmed', balance: '19 items' },
    { login: 'farm_echo', status: 'Banned', balance: '0 items' },
    { login: 'farm_nova', status: 'Active', balance: '7 items' },
  ];

  storageAccounts: StorageAccount[] = [
    {
      login: 'storage_main',
      status: 'Not Banned',
      linkedFarmAccounts: ['farm_alpha', 'farm_delta'],
    },
    {
      login: 'storage_backup',
      status: 'Not Banned',
      linkedFarmAccounts: ['farm_bravo'],
    },
  ];

  get storageCount(): number {
    return this.storageAccounts.length;
  }

  get bannedCount(): number {
    return this.storageAccounts.filter((account) => account.status === 'Banned').length;
  }

  get linkedFarmCount(): number {
    return this.storageAccounts.reduce((sum, account) => sum + account.linkedFarmAccounts.length, 0);
  }

  get availableFarmAccounts(): FarmAccount[] {
    if (!this.selectedStorage) {
      return [];
    }

    return this.farmAccounts.filter((account) => !this.selectedStorage?.linkedFarmAccounts.includes(account.login));
  }

  farmAccount(login: string): FarmAccount | undefined {
    return this.farmAccounts.find((account) => account.login === login);
  }

  openStorage(storage: StorageAccount): void {
    this.selectedStorage = storage;
  }

  closeStorage(): void {
    this.selectedStorage = null;
  }

  attachFarmAccount(login: string): void {
    if (!this.selectedStorage || this.selectedStorage.linkedFarmAccounts.includes(login)) {
      return;
    }

    this.selectedStorage.linkedFarmAccounts = [...this.selectedStorage.linkedFarmAccounts, login];
    this.notify(`${login} linked to ${this.selectedStorage.login}`);
  }

  detachFarmAccount(login: string): void {
    if (!this.selectedStorage) {
      return;
    }

    this.selectedStorage.linkedFarmAccounts = this.selectedStorage.linkedFarmAccounts.filter((account) => account !== login);
    this.notify(`${login} unlinked from ${this.selectedStorage.login}`);
  }

  stashStorage(storage: StorageAccount): void {
    this.notify(`Sent items from ${storage.linkedFarmAccounts.length} linked accounts to ${storage.login}`);
  }

  stashAll(): void {
    this.notify(`Sent items from ${this.linkedFarmCount} linked farm accounts to storage`);
  }

  private notify(message: string): void {
    this.notification = message;
    window.setTimeout(() => {
      if (this.notification === message) {
        this.notification = '';
      }
    }, 2400);
  }
}
