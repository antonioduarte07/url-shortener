export interface ShortUrl {
    id: string;
    originalUrl: string;
    shortCode: string;
    shortUrl: string;
    createdAt: Date;
    clicks: number;
}

export interface StorageData {
    urls: ShortUrl[];
}

