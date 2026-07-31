import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import { ApiService, UserRole } from '../../services/api';
import { AuthTokenService } from '../../services/auth-token';

@Component({
  selector: 'app-app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app-layout.html',
  styleUrl: './app-layout.css'
})
export class AppLayout {
  activeUser: { name: string; role: UserRole } | null = null;

  constructor(
    private readonly api: ApiService,
    private readonly authToken: AuthTokenService,
    private readonly router: Router,
    @Inject(PLATFORM_ID) private readonly platformId: object,
  ) {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const tokenUser = this.authToken.getTokenUser();

    if (!tokenUser) {
      this.router.navigateByUrl('/auth');
      return;
    }

    this.activeUser = tokenUser;

    // Start loading Storage while the user is still on another dashboard page.
    this.api.preloadStorage();

    this.api.me().subscribe({
      next: (user) => {
        this.activeUser = {
          name: user.username,
          role: user.role,
        };
      },
      error: () => {
        this.authToken.clearToken();
        this.router.navigateByUrl('/auth');
      },
    });
  }

  logout(): void {
    this.api.invalidateStorageCache();
    this.authToken.clearToken();
    this.router.navigateByUrl('/auth');
  }
}
