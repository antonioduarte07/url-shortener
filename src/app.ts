import { ShortUrl } from './types';
import { UrlGenerator } from './utils/urlGenerator';
import { StorageManager } from './utils/storage';

class UrlShortenerApp {
    private urlInput: HTMLInputElement;
    private shortenButton: HTMLButtonElement;
    private urlListContainer: HTMLElement;
    private errorMessage: HTMLElement;

    constructor() {
        this.urlInput = document.getElementById('url-input') as HTMLInputElement;
        this.shortenButton = document.getElementById('shorten-btn') as HTMLButtonElement;
        this.urlListContainer = document.getElementById('url-list') as HTMLElement;
        this.errorMessage = document.getElementById('error-message') as HTMLElement;

        this.setupEventListeners();
        this.loadHistory();
    }

    private setupEventListeners(): void {
        this.shortenButton.addEventListener('click', () => this.shortenUrl());
        this.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.shortenUrl();
            }
        });
    }

    private shortenUrl(): void {
        const originalUrl = this.urlInput.value.trim();

        if (!originalUrl) {
            this.showError('Por favor, insira uma URL.');
            return;
        }

        const normalizedUrl = UrlGenerator.normalizeUrl(originalUrl);

        if (!UrlGenerator.validateUrl(normalizedUrl)) {
            this.showError('Por favor, insira uma URL válida.');
            return;
        }

        this.hideError();

        const shortCode = UrlGenerator.generateShortCode();
        const shortUrl = UrlGenerator.createShortUrl(shortCode);

        const newUrl: ShortUrl = {
            id: Date.now().toString(),
            originalUrl: normalizedUrl,
            shortCode,
            shortUrl,
            createdAt: new Date(),
            clicks: 0
        };

        StorageManager.saveUrl(newUrl);
        this.copyToClipboard(shortUrl);
        this.urlInput.value = '';
        this.loadHistory();
        this.showSuccess(`URL encurtada! Copiada para a área de transferência: ${shortUrl}`);
    }

    private async copyToClipboard(text: string): Promise<void> {
        try {
            await navigator.clipboard.writeText(text);
        } catch (err) {
            console.error('Erro ao copiar:', err);
        }
    }

    private loadHistory(): void {
        const urls = StorageManager.getAllUrls();
        this.renderUrlList(urls);
    }

    private renderUrlList(urls: ShortUrl[]): void {
        if (urls.length === 0) {
            this.urlListContainer.innerHTML = `
                <div class="empty-state">
                    <p>Nenhuma URL encurtada ainda.</p>
                    <p>Comece encurtando uma URL acima!</p>
                </div>
            `;
            return;
        }

        this.urlListContainer.innerHTML = urls.map(url => this.createUrlCard(url)).join('');
        
        // Adicionar event listeners para os botões
        urls.forEach(url => {
            const copyBtn = document.getElementById(`copy-${url.id}`);
            const deleteBtn = document.getElementById(`delete-${url.id}`);

            copyBtn?.addEventListener('click', () => this.copyUrl(url.shortUrl));
            deleteBtn?.addEventListener('click', () => this.deleteUrl(url.id));
        });
    }

    private createUrlCard(url: ShortUrl): string {
        const date = new Date(url.createdAt).toLocaleDateString('pt-BR');
        return `
            <div class="url-card">
                <div class="url-card-header">
                    <span class="url-date">${date}</span>
                    <button class="delete-btn" id="delete-${url.id}" title="Deletar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/>
                        </svg>
                    </button>
                </div>
                <div class="url-content">
                    <div class="url-original">
                        <a href="${url.originalUrl}" target="_blank" rel="noopener noreferrer">
                            ${this.truncateUrl(url.originalUrl, 50)}
                        </a>
                    </div>
                    <div class="url-short">
                        <input type="text" value="${url.shortUrl}" readonly id="short-${url.id}">
                        <button class="copy-btn" id="copy-${url.id}" title="Copiar">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                            </svg>
                        </button>
                    </div>
                    <div class="url-stats">
                        <span>${url.clicks} cliques</span>
                    </div>
                </div>
            </div>
        `;
    }

    private truncateUrl(url: string, maxLength: number): string {
        return url.length > maxLength ? url.substring(0, maxLength) + '...' : url;
    }

    private async copyUrl(url: string): Promise<void> {
        await this.copyToClipboard(url);
        this.showSuccess('URL copiada para a área de transferência!');
    }

    private deleteUrl(id: string): void {
        StorageManager.deleteUrl(id);
        this.loadHistory();
        this.showSuccess('URL removida com sucesso!');
    }

    private showError(message: string): void {
        this.errorMessage.textContent = message;
        this.errorMessage.className = 'error-message show';
        setTimeout(() => {
            this.errorMessage.className = 'error-message';
        }, 3000);
    }

    private showSuccess(message: string): void {
        this.errorMessage.textContent = message;
        this.errorMessage.className = 'success-message show';
        setTimeout(() => {
            this.errorMessage.className = 'success-message';
        }, 3000);
    }

    private hideError(): void {
        this.errorMessage.className = 'error-message';
    }
}

// Inicializar app quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new UrlShortenerApp();
});

