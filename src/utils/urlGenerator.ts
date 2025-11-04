export class UrlGenerator {
    private static readonly BASE_URL = window.location.origin;
    private static readonly CODE_LENGTH = 6;
    private static readonly CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    static generateShortCode(): string {
        let code = '';
        for (let i = 0; i < this.CODE_LENGTH; i++) {
            code += this.CHARACTERS.charAt(
                Math.floor(Math.random() * this.CHARACTERS.length)
            );
        }
        return code;
    }

    static createShortUrl(code: string): string {
        return `${this.BASE_URL}/${code}`;
    }

    static validateUrl(url: string): boolean {
        try {
            const urlObj = new URL(url);
            return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
        } catch {
            return false;
        }
    }

    static normalizeUrl(url: string): string {
        url = url.trim();
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }
        return url;
    }
}

