import Footer from "../components/Footer";
import Menu from "../components/Menu";

/**
 * Layout des pages avec menu et pied de page sur tous les écrans.
 *
 * @param children contenu de la page
 */
export default function WithMenuLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Menu className="lg:mt-10" />
      <main id="contenu" className="flex flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
