export interface Article {
    id: number;
    img: string;
    title: string;
    authors: string[];
    date: string; // MM/DD/YYYY
    themes: string[];
    summary: string[];
    details: string[];
}
