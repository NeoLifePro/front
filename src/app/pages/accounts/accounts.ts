import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type AccountStatus = 'Active' | 'Banned' | 'Farmed';

interface Account {
  login: string;
  email: string;
  password: string;
  vm: string;
  level: number;
  xp: number;
  steamGuard: boolean;
  status: AccountStatus;
  launch: string;
  earned: string;
}

@Component({
  selector: 'app-accounts',
  imports: [FormsModule],
  templateUrl: './accounts.html',
  styleUrl: './accounts.css',
})
export class Accounts {
  accounts: Account[] = [];
  filteredAccounts: Account[] = [];

  vms = ['VM-01', 'VM-02', 'VM-03', 'VM-04'];
  filteredVms = [...this.vms];

  searchQuery = '';
  vmSearchQuery = '';
  newVmName = '';

  notificationVisible = false;
  notificationMessage = '';

  addAccountModalOpen = false;
  steamGuardModalOpen = false;
  editAccountsListModalOpen = false;
  editAccountDataModalOpen = false;
  vmManagementModalOpen = false;
  vmDeleteConfirmOpen = false;

  newVmMenuOpen = false;
  editVmMenuOpen = false;

  selectedSteamGuardAccount = '';
  editAccountIndex = -1;
  pendingDeleteVm = '';

  newAccount = this.createBlankAccount();
  editAccount = this.createBlankAccount();

  get bannedCount(): number {
    return this.accounts.filter((account) => account.status === 'Banned').length;
  }

  get farmedCount(): number {
    return this.accounts.filter((account) => account.status === 'Farmed').length;
  }

  constructor() {
    this.applyAccountFilter();
  }

  handleAccountSearch(value: string): void {
    this.searchQuery = value;
    this.applyAccountFilter();
  }

  openAddAccountModal(): void {
    this.newAccount = this.createBlankAccount();
    this.newVmMenuOpen = false;
    this.addAccountModalOpen = true;
  }

  closeAddAccountModal(): void {
    this.addAccountModalOpen = false;
  }

  saveNewAccount(): void {
    const login = this.newAccount.login.trim();
    const email = this.newAccount.email.trim();
    const password = this.newAccount.password.trim();

    if (!login || !email || !password) {
      this.notify('Please fill in all account fields');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      this.notify('Please enter a valid email address');
      return;
    }

    if (this.accounts.some((account) => account.login.toLowerCase() === login.toLowerCase())) {
      this.notify(`Account with login "${login}" already exists`);
      return;
    }

    if (!this.newAccount.vm) {
      this.notify('Please select a Virtual Machine');
      return;
    }

    this.accounts = [
      ...this.accounts,
      {
        ...this.newAccount,
        login,
        email,
        password,
      },
    ];
    this.applyAccountFilter();
    this.closeAddAccountModal();
    this.notify('Account added');
  }

  openSteamGuardModal(): void {
    this.selectedSteamGuardAccount = '';
    this.steamGuardModalOpen = true;
  }

  closeSteamGuardModal(): void {
    this.steamGuardModalOpen = false;
  }

  submitSteamGuard(): void {
    if (!this.selectedSteamGuardAccount) {
      this.notify('Select an account first');
      return;
    }

    this.accounts = this.accounts.map((account) =>
      account.login === this.selectedSteamGuardAccount ? { ...account, steamGuard: true } : account,
    );
    this.applyAccountFilter();
    this.closeSteamGuardModal();
    this.notify('Steam Guard attached');
  }

  openEditAccountsListModal(): void {
    this.editAccountsListModalOpen = true;
  }

  closeEditAccountsListModal(): void {
    this.editAccountsListModalOpen = false;
  }

  openEditAccountDataModal(index: number): void {
    this.editAccountIndex = index;
    this.editAccount = { ...this.accounts[index], password: '' };
    this.editVmMenuOpen = false;
    this.editAccountDataModalOpen = true;
  }

  closeEditAccountDataModal(): void {
    this.editAccountDataModalOpen = false;
  }

  saveAccountDataEdit(): void {
    if (this.editAccountIndex < 0 || !this.accounts[this.editAccountIndex]) {
      return;
    }

    const current = this.accounts[this.editAccountIndex];
    const updated: Account = {
      ...current,
      ...this.editAccount,
      login: this.editAccount.login.trim() || current.login,
      email: this.editAccount.email.trim(),
      password: this.editAccount.password || current.password,
    };

    this.accounts = this.accounts.map((account, index) => (index === this.editAccountIndex ? updated : account));
    this.applyAccountFilter();
    this.closeEditAccountDataModal();
    this.closeEditAccountsListModal();
    this.notify('Account updated');
  }

  openVmManagementModal(): void {
    this.vmManagementModalOpen = true;
    this.applyVmFilter();
  }

  closeVmManagementModal(): void {
    this.vmManagementModalOpen = false;
    this.closeVmDeleteConfirm();
  }

  handleVmSearch(value: string): void {
    this.vmSearchQuery = value;
    this.applyVmFilter();
  }

  addVMModal(): void {
    const vmName = this.newVmName.trim();

    if (!vmName) {
      this.notify('VM name is required');
      return;
    }

    if (this.vms.includes(vmName)) {
      this.notify('VM already exists');
      return;
    }

    this.vms = [...this.vms, vmName];
    this.newVmName = '';
    this.applyVmFilter();
    this.notify('VM added');
  }

  openVmDeleteConfirm(vm: string): void {
    this.pendingDeleteVm = vm;
    this.vmDeleteConfirmOpen = true;
  }

  closeVmDeleteConfirm(): void {
    this.pendingDeleteVm = '';
    this.vmDeleteConfirmOpen = false;
  }

  confirmVmDelete(): void {
    if (!this.pendingDeleteVm) {
      return;
    }

    const vm = this.pendingDeleteVm;
    const affectedCount = this.vmAccountCount(vm);
    this.vms = this.vms.filter((item) => item !== vm);
    this.accounts = this.accounts.map((account) => (account.vm === vm ? { ...account, vm: 'Unassigned' } : account));
    this.applyAccountFilter();
    this.applyVmFilter();
    this.closeVmDeleteConfirm();
    this.notify(affectedCount > 0 ? `VM deleted. ${affectedCount} accounts unassigned` : 'VM deleted');
  }

  selectNewAccountVm(vm: string): void {
    this.newAccount.vm = vm;
    this.newVmMenuOpen = false;
  }

  selectEditAccountVm(vm: string): void {
    this.editAccount.vm = vm;
    this.editVmMenuOpen = false;
  }

  notify(message: string): void {
    this.notificationMessage = message;
    this.notificationVisible = true;

    window.setTimeout(() => {
      this.notificationVisible = false;
    }, 2400);
  }

  closeNotification(): void {
    this.notificationVisible = false;
  }

  vmAccountCount(vm: string): number {
    return this.accounts.filter((account) => account.vm === vm).length;
  }

  vmAccounts(vm: string): Account[] {
    return this.accounts.filter((account) => account.vm === vm);
  }

  private applyAccountFilter(): void {
    const query = this.searchQuery.trim().toLowerCase();
    this.filteredAccounts = query
      ? this.accounts.filter((account) =>
          [account.login, account.email, account.vm, account.status].some((value) => value.toLowerCase().includes(query)),
        )
      : [...this.accounts];
  }

  private applyVmFilter(): void {
    const query = this.vmSearchQuery.trim().toLowerCase();
    this.filteredVms = query ? this.vms.filter((vm) => vm.toLowerCase().includes(query)) : [...this.vms];
  }

  private createBlankAccount(): Account {
    return {
      login: '',
      email: '',
      password: '',
      vm: '',
      level: 0,
      xp: 0,
      steamGuard: false,
      status: 'Active',
      launch: '-',
      earned: '$0',
    };
  }
}
