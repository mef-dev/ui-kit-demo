import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { Component, createEnvironmentInjector, EnvironmentInjector, inject, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { loadUiProfile } from '@natec/mef-dev-platform-connector/plugin-context';
import { apiKeyInterceptor } from '@natec/mef-dev-platform-connector/standalone';
import { firstValueFrom } from 'rxjs';

@Component({
    selector: 'app-root',
    template: `
        <main class="container py-5">
            <h1>Check a UI plugin profile</h1>
            <p>Choose your local JSON file to send one request to the configured MEF.DEV API.</p>
            <label for="profile">Local profile configuration</label>
            <input id="profile" class="form-control my-2" type="file" accept=".json" #file
                   [disabled]="busy()" (change)="check(file)" />
            <p role="status">{{ status() }}</p>
        </main>
    `,
})
class ProfileCheck {
    private readonly parent = inject(EnvironmentInjector);
    readonly busy = signal(false);
    readonly status = signal('');

    async check(input: HTMLInputElement) {
        const file = input.files?.[0];
        if (!file || this.busy()) return;
        input.value = '';
        this.busy.set(true);
        this.status.set('Checking access…');
        let scope: EnvironmentInjector | undefined;
        try {
            const { apiUrl, alias, pluginName, apiKey } = JSON.parse(await file.text());
            const api = new URL(apiUrl);
            if (api.protocol !== 'https:' || api.origin !== apiUrl ||
                ![alias, pluginName, apiKey].every(value => typeof value === 'string' && value.trim())) {
                throw new Error('Invalid configuration');
            }

            // Only this request uses the namespace key. The gallery has its own HTTP client.
            scope = createEnvironmentInjector([
                provideHttpClient(withInterceptors([apiKeyInterceptor({ apiUrl, apiKey })])),
            ], this.parent);
            const profile = await firstValueFrom(loadUiProfile(scope.get(HttpClient), { apiUrl, alias, pluginName }));
            this.status.set(`Access confirmed for ${profile.alias}/${profile.pluginUiName} · ${profile.pluginUiVersion}`);
        } catch (error) {
            if (error instanceof HttpErrorResponse) {
                this.status.set(error.status ? `Request failed (HTTP ${error.status}).` : 'Check the API and allowed origin.');
            } else {
                this.status.set('Check the JSON file, HTTPS origin, namespace alias, UI name and key.');
            }
        } finally {
            scope?.destroy();
            this.busy.set(false);
        }
    }
}

if (location.origin === 'http://localhost:4200') {
    void bootstrapApplication(ProfileCheck);
} else {
    document.body.textContent = 'Open this check at http://localhost:4200.';
}
