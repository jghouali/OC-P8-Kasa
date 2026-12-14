import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import Footer from "../components/Footer";
import Menu from "../components/Menu";
import Providers from "../components/Provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
    title: "Kasa",
    description: "Location d’appartements et de maisons entre particuliers",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="fr"
            className={`${inter.variable} scrollbar-thin scrollbar-thumb-kasa-main-red scrollbar-track-transparent scrollbar-gutter-stable`}
        >
            <body className="flex flex-col min-h-screen">
                <a
                    href="#contenu"
                    className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-kasa-main-red"
                >
                    Aller au contenu
                </a>
                <Providers>
                    <Menu className="block lg:hidden" />
                    <main id="contenu" className="flex flex-1 w-full">
                        {children}
                    </main>
                </Providers>
                <Footer className="block lg:hidden" />
            </body>
        </html>
    );
}