import { ShortUrl, StorageData } from '../types';

const STORAGE_KEY = 'url_shortener_data';

export class StorageManager {
    static saveUrl(url: ShortUrl): void {
        const data = this.loadData();
        data.urls.unshift(url);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    static getAllUrls(): ShortUrl[] {
        const data = this.loadData();
        return data.urls.map(url => ({
            ...url,
            createdAt: new Date(url.createdAt)
        }));
    }

    static deleteUrl(id: string): void {
        const data = this.loadData();
        data.urls = data.urls.filter(url => url.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    static incrementClicks(shortCode: string): void {
        const data = this.loadData();
        const url = data.urls.find(u => u.shortCode === shortCode);
        if (url) {
            url.clicks++;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
    }

    private static loadData(): StorageData {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
        return { urls: [] };
    }

    static clearAll(): void {
        localStorage.removeItem(STORAGE_KEY);
    }
}

