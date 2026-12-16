import Footer from "@components/Footer";
import Menu from "@components/Menu";

/**
 * Layout plein écran (messagerie) : menu et pied de page seulement sur mobile.
 *
 * @param children contenu de la page
 */
export default function WithoutMenuLayout({ children }: LayoutProps<"/">) {
    return (
        <>
            <Menu className="lg:hidden" />
            <main id="contenu" className="flex flex-1">
                {children}
            </main>
            <Footer className="lg:hidden" />
        </>
    );
}