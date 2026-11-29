import { LegalPage } from "@/components/layout/LegalPage";
import { site } from "@/config/site";
import { pageMetadata } from "@/i18n/metadata";

export const metadata = pageMetadata("fr", "privacy");

// Ébauche rédigée selon la LPRPDE et la Loi 25 (Québec). À faire réviser par un juriste avant la mise en ligne.
export default function PolitiqueConfidentialite() {
  return (
    <LegalPage title="Politique de confidentialité" updated="Dernière mise à jour : 28 novembre 2026">
      <p>
        {site.legalName} (« easyAuto », « nous ») respecte votre vie privée. La présente politique explique quels renseignements personnels nous
        recueillons lorsque vous utilisez {site.domain}, pourquoi nous les recueillons, avec qui nous les communiquons et quels sont vos choix. Nous
        traitons les renseignements personnels conformément à la Loi sur la protection des renseignements personnels et les documents électroniques
        (LPRPDE) et, pour les résidents du Québec, à la Loi sur la protection des renseignements personnels dans le secteur privé (telle que modifiée
        par la Loi 25).
      </p>

      <h2>Renseignements que nous recueillons</h2>
      <ul>
        <li>Coordonnées : votre nom, votre numéro de téléphone, votre adresse courriel et votre code postal.</li>
        <li>Renseignements de la demande : votre date de naissance, le véhicule souhaité, votre budget, vos revenus, votre emploi, votre situation de logement, votre situation de crédit et les renseignements sur votre véhicule d&apos;échange.</li>
        <li>Renseignements de crédit : avec votre consentement, un dossier de crédit obtenu au moyen d&apos;une vérification sans impact, et une vérification complète uniquement si vous choisissez d&apos;aller de l&apos;avant avec un prêteur.</li>
        <li>Renseignements techniques : votre adresse IP, le type d&apos;appareil et de navigateur, les pages consultées et la façon dont vous êtes arrivé sur notre site, y compris les identifiants de clics publicitaires.</li>
      </ul>
      <p>Nous ne demandons jamais votre numéro d&apos;assurance sociale (NAS) pour faire une demande.</p>

      <h2>Comment nous les utilisons</h2>
      <ul>
        <li>Pour étudier votre demande et trouver des options de financement automobile qui pourraient vous convenir.</li>
        <li>Pour communiquer avec vous par téléphone, message texte et courriel au sujet de votre demande.</li>
        <li>Pour organiser la livraison de votre véhicule.</li>
        <li>Pour vérifier votre identité et aider à prévenir la fraude.</li>
        <li>Pour mesurer et améliorer notre site et notre publicité.</li>
        <li>Pour vous envoyer des offres et des conseils, seulement si vous y consentez. Vous pouvez vous désabonner en tout temps.</li>
      </ul>

      <h2>Avec qui nous les communiquons</h2>
      <p>
        Nos spécialistes en financement sont inscrits auprès de l&apos;OMVIC et travaillent avec {site.dealer.name} ({site.dealer.address}), un
        concessionnaire qui soumet les demandes de financement aux prêteurs par Dealertrack, une plateforme de demandes de crédit utilisée par les
        concessionnaires et les prêteurs au Canada. Lorsque vous faites une demande, celle-ci est communiquée à {site.dealer.name} et, par
        Dealertrack, aux prêteurs à qui elle est envoyée.
      </p>
      <p>
        Par ailleurs, nous communiquons votre demande uniquement dans la mesure nécessaire pour organiser le financement : à d&apos;autres prêteurs et institutions financières,
        à des concessionnaires partenaires pouvant fournir un véhicule correspondant à votre approbation, et à des fournisseurs de services qui nous
        aident à exploiter nos activités (par exemple l&apos;hébergement, la gestion de la relation client et les outils de communication). Ces tiers
        doivent protéger vos renseignements et les utiliser uniquement aux fins décrites ici. Nous ne vendons pas vos renseignements personnels.
      </p>

      <h2>Consentement</h2>
      <p>
        En soumettant une demande, vous consentez à la collecte, à l&apos;utilisation et à la communication décrites ci-dessus. Vous pouvez retirer votre
        consentement en tout temps, sous réserve de restrictions légales ou contractuelles, en écrivant à{" "}
        <a href={`mailto:${site.privacyEmail}`}>{site.privacyEmail}</a>. Le retrait de votre consentement pourrait nous empêcher de vous aider à
        obtenir du financement.
      </p>

      <h2>Témoins et publicité</h2>
      <p>
        Nous utilisons des témoins (cookies) et des technologies semblables pour assurer le fonctionnement du site, mémoriser votre progression dans la
        demande pendant votre visite et mesurer la performance de notre publicité (notamment Google Ads). Vous pouvez gérer les témoins dans les
        paramètres de votre navigateur.
      </p>

      <h2>Conservation et sécurité</h2>
      <p>
        Les renseignements sont transmis par des connexions chiffrées et conservés avec des mesures de sécurité adaptées à leur sensibilité. Certains de
        nos fournisseurs de services peuvent conserver des renseignements à l&apos;extérieur du Québec ou du Canada, où ils peuvent être assujettis aux
        lois de ce territoire. Nous conservons les renseignements personnels seulement le temps nécessaire aux fins décrites ou selon ce qu&apos;exige la
        loi.
      </p>

      <h2>Vos droits et notre responsable de la protection des renseignements personnels</h2>
      <p>
        Vous pouvez demander à consulter les renseignements personnels que nous détenons à votre sujet, en demander la rectification ou poser des
        questions sur la façon dont nous les traitons. Notre responsable de la protection des renseignements personnels peut être joint à{" "}
        <a href={`mailto:${site.privacyEmail}`}>{site.privacyEmail}</a>
        {site.address ? `, ou par la poste au ${site.address}` : ""}. Si vous n&apos;êtes pas satisfait de notre réponse, vous pouvez vous adresser au
        Commissariat à la protection de la vie privée du Canada ou, au Québec, à la Commission d&apos;accès à l&apos;information.
      </p>

      <h2>Modifications</h2>
      <p>Nous pouvons mettre à jour cette politique à l&apos;occasion. La date en haut de la page indique la dernière modification.</p>
    </LegalPage>
  );
}
