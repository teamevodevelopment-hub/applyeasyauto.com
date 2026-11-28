import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/config/site";
import { ROUTES, fmt } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { pageMetadata } from "@/i18n/metadata";
import { representativeVars } from "@/lib/finance";

export const metadata = pageMetadata("fr", "terms");

// Ébauche des conditions. À faire réviser par un juriste avant la mise en ligne.
export default function ConditionsUtilisation() {
  return (
    <LegalPage title="Conditions d'utilisation" updated="Dernière mise à jour : 27 novembre 2026">
      <p>
        Les présentes conditions s&apos;appliquent à votre utilisation de {site.domain}, exploité par {site.legalName}. En utilisant le site, vous les
        acceptez.
      </p>

      <h2>Ce que nous faisons</h2>
      <p>
        easyAuto vous aide à faire une demande de financement automobile, vous met en relation avec des prêteurs et des concessionnaires partenaires, et
        organise la livraison de véhicules en Ontario et au Québec. Soumettre une demande ne garantit pas une approbation. Tout financement est sous
        réserve d&apos;approbation du crédit et des conditions propres au prêteur.
      </p>

      <h2>Estimations et exemples</h2>
      <p>
        Les paiements, taux, montants de prêt et autres chiffres présentés sur ce site, notamment dans le calculateur de paiement et l&apos;estimation de
        la demande, sont des exemples donnés à titre indicatif seulement. Ils ne constituent pas des offres de crédit. Votre taux, votre durée et votre
        paiement réels sont fixés par le prêteur et dépendent de votre historique de crédit, de vos revenus, du véhicule et d&apos;autres facteurs. Les
        taxes, l&apos;immatriculation et les autres frais sont en sus. Au Canada, aucun prêteur ne peut exiger un taux annuel supérieur à 35 %.
      </p>
      <p>{fmt(getDictionary("fr").footer.representative, representativeVars("fr"))}</p>

      <h2>Vos renseignements</h2>
      <p>
        Vous vous engagez à fournir des renseignements véridiques et complets. La façon dont nous recueillons, utilisons et communiquons les
        renseignements personnels est décrite dans notre <a href={ROUTES.fr.privacy}>politique de confidentialité</a>.
      </p>

      <h2>Utilisation acceptable</h2>
      <p>
        Vous vous engagez à ne pas utiliser le site de façon abusive, à ne pas soumettre de demande au nom d&apos;une autre personne sans son autorisation
        et à ne pas nuire à son fonctionnement.
      </p>

      <h2>Limitation de responsabilité</h2>
      <p>
        Le site est fourni tel quel. Dans la mesure permise par la loi, easyAuto n&apos;est pas responsable des pertes découlant de votre utilisation du
        site ou de la confiance accordée à ses renseignements généraux, qui ne constituent pas des conseils financiers.
      </p>

      <h2>Nous joindre</h2>
      <p>
        Des questions sur ces conditions? Écrivez à <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}
