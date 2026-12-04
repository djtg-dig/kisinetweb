import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PublicLayout } from "@/components/layout/public-layout";
import {
  getReferralDurationIllustrations,
  getReferralRevenueProjection,
} from "@/lib/referral-guide-content";
import { getReferralGuideConditions } from "@/lib/referral-guide-conditions";
import { getPublicReferralConfigServer } from "@/lib/server/public-referral-config";
import { getPublicPricingPlansServerUncached } from "@/lib/server/public-pricing-plans";
import { defaultOpenGraph, defaultTwitter } from "@/lib/server/metadata-og";

const title = "Guide : créer un compte Carri Business";
const description =
  "Découvrez comment créer un compte Carri Business pour vous connecter à Kisinet et commencer à gérer votre pharmacie.";
const url = "https://kisinet.com/guide";

// Les conditions de parrainage viennent de Django et ne doivent jamais être
// figées pendant le build de cette page publique.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: url,
  },
  openGraph: {
    ...defaultOpenGraph,
    title,
    description,
    url,
  },
  twitter: {
    ...defaultTwitter,
    title,
    description,
  },
};

const steps = [
  {
    title: "Accéder à Carri Business",
    content: (
      <>
        <p>Ouvrez votre navigateur Internet (Google Chrome, Firefox, Safari ou autre).</p>
        <p className="mt-3">Rendez-vous ensuite sur :</p>
        <a
          href="https://compte.carribusiness.com"
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 transition hover:text-primary-600"
        >
          https://compte.carribusiness.com
        </a>
        <p className="mt-3">Vous accéderez à la plateforme de gestion des comptes Carri Business.</p>
      </>
    ),
  },
  {
    title: "Commencer l'inscription",
    content: (
      <>
        <p>Sur la page d&apos;accueil, recherchez l&apos;option « Créer un compte » ou « S&apos;inscrire ».</p>
        <p className="mt-3">Cliquez dessus pour ouvrir le formulaire d&apos;inscription.</p>
      </>
    ),
  },
  {
    title: "Renseigner les informations demandées",
    content: (
      <>
        <p>Remplissez soigneusement les différents champs du formulaire. Vous devrez notamment renseigner :</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-primary-600">
          <li>votre nom ;</li>
          <li>votre prénom ;</li>
          <li>votre adresse e-mail ;</li>
          <li>votre mot de passe.</li>
        </ul>
        <p className="mt-3">Assurez-vous de fournir une adresse e-mail valide et accessible.</p>
        <p className="mt-3">Choisissez un mot de passe sécurisé et ne le communiquez à personne.</p>
      </>
    ),
  },
  {
    title: "Valider votre inscription",
    content: (
      <>
        <p>Après avoir renseigné les informations nécessaires, vérifiez leur exactitude.</p>
        <p className="mt-3">Prenez connaissance des conditions d&apos;utilisation et de la politique de confidentialité lorsqu&apos;elles vous sont présentées.</p>
        <p className="mt-3">Validez ensuite le formulaire pour soumettre votre demande de création de compte.</p>
        <p className="mt-3">Si une vérification de votre adresse e-mail vous est demandée, suivez les instructions affichées ou envoyées dans votre boîte de réception.</p>
      </>
    ),
  },
  {
    title: "Se connecter à Kisinet",
    content: (
      <>
        <p>Une fois votre compte créé et activé, rendez-vous sur le site officiel de Kisinet :</p>
        <a
          href="https://kisinet.com"
          className="mt-3 inline-flex font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 transition hover:text-primary-600"
        >
          https://kisinet.com
        </a>
        <p className="mt-3">Cliquez sur le bouton de connexion, puis suivez la procédure d&apos;authentification Carri Business avec les identifiants de votre compte.</p>
        <p className="mt-3">Après une connexion réussie, vous pourrez accéder aux fonctionnalités de Kisinet autorisées pour votre compte.</p>
      </>
    ),
  },
  {
    title: "Commencer à utiliser Kisinet",
    content: (
      <>
        <p>Vous pouvez désormais poursuivre la configuration de votre espace.</p>
        <p className="mt-3">Si vous êtes propriétaire d&apos;une pharmacie, l&apos;étape suivante consiste à enregistrer votre pharmacie sur Kisinet.</p>
      </>
    ),
  },
];

export default async function GuidePage() {
  const [referralConfig, pricingPlans] = await Promise.all([
    getPublicReferralConfigServer(),
    getPublicPricingPlansServerUncached().catch(() => []),
  ]);
  const referralConditions = getReferralGuideConditions(referralConfig);
  const durationIllustrations = getReferralDurationIllustrations(referralConditions);
  const revenueProjection = getReferralRevenueProjection(
    referralConditions,
    pricingPlans,
  );

  return (
    <PublicLayout>
      <main>
        <section className="border-b border-app-border bg-gradient-to-b from-primary-50 via-app-surface to-app-background px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <span className="inline-flex rounded-full bg-primary-100 px-3 py-1 text-sm font-semibold text-primary-700 ring-1 ring-primary-200">
              Guide de démarrage
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight text-app-text sm:text-4xl">
              Comment créer un compte Carri Business
            </h1>
            <p className="mt-4 text-base leading-7 text-app-muted">
              Pour utiliser Kisinet, vous devez d&apos;abord disposer d&apos;un compte Carri Business. Ce compte vous permet de vous identifier et d&apos;accéder aux services Carri Business, notamment Kisinet.
            </p>

            <ol className="mt-10 space-y-5">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-xl border border-app-border bg-app-card p-5 shadow-sm sm:p-6">
                  <div className="flex gap-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <div className="min-w-0 text-sm leading-6 text-app-muted sm:text-base">
                      <h2 className="text-lg font-bold text-app-text">{step.title}</h2>
                      <div className="mt-3">{step.content}</div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <section aria-labelledby="referral-guide-title" className="mt-12">
              <span className="inline-flex rounded-full bg-primary-100 px-3 py-1 text-sm font-semibold text-primary-700 ring-1 ring-primary-200">
                Programme de parrainage
              </span>
              <h2 id="referral-guide-title" className="mt-4 text-2xl font-bold text-app-text sm:text-3xl">
                Guide du programme de parrainage Kisinet
              </h2>
              <p className="mt-3 text-base leading-7 text-app-muted">
                Recommandez Kisinet aux propriétaires de pharmacies. Lorsqu&apos;une pharmacie que vous avez parrainée effectue un paiement d&apos;abonnement éligible et confirmé, une commission peut être générée dans votre espace de parrainage.
              </p>

              <h3 className="mt-7 text-xl font-bold text-app-text">
                Comment parrainer une pharmacie ?
              </h3>
              <ol className="mt-7 space-y-5">
                <GuideStep number={1} title="Devenir parrain">
                  <p>
                    Créez d&apos;abord votre compte Carri Business, puis connectez-vous à Kisinet. Aucune règle actuelle ne demande d&apos;acheter une licence ni de posséder une pharmacie pour participer au parrainage.
                  </p>
                  <p className="mt-3">
                    Dans <a href="/app/compte" className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 hover:text-primary-600">Mon compte</a>, relevez votre <strong>Référence</strong>. C&apos;est le code public qui commence par <code>US</code> et que vous pouvez communiquer à un propriétaire de pharmacie. Kisinet ne propose pas actuellement de lien de parrainage généré : utilisez cette référence.
                  </p>
                  <p className="mt-3">
                    Depuis Mon compte, le bouton <strong>Voir les détails du parrainage</strong> ouvre votre espace <a href="/app/referrals" className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 hover:text-primary-600">Parrainage</a>.
                  </p>
                </GuideStep>

                <GuideStep number={2} title="Parrainer une pharmacie">
                  <p>
                    Partagez votre référence publique avec le propriétaire avant qu&apos;il crée sa pharmacie. Il se connecte ensuite à Kisinet, ouvre <strong>Créer une pharmacie</strong> et renseigne votre code dans le champ <strong>Code de parrainage (facultatif)</strong>.
                  </p>
                  <p className="mt-3">
                    La référence est enregistrée au moment de la création de la pharmacie : Kisinet établit alors la relation entre votre compte et cette pharmacie. Le code ne doit donc pas être remplacé par un mot de passe, une adresse e-mail ou une référence de pharmacie.
                  </p>
                  <p className="mt-3">
                    Vous pourrez vérifier la relation dans <a href="/app/referrals" className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 hover:text-primary-600">Parrainage</a>, puis dans la liste <strong>Pharmacies parrainées</strong> et son bouton <strong>Voir tout</strong>.
                  </p>
                </GuideStep>

                <GuideStep number={3} title="Comprendre quand une commission est générée">
                  <p>
                    La création de la pharmacie et sa période d&apos;essai gratuite ne créent pas à elles seules de commission. Une commission est prise en compte lorsqu&apos;un paiement d&apos;abonnement éligible de cette pharmacie est confirmé.
                  </p>
                  <p className="mt-3">
                    Les revenus dépendent donc des paiements réellement effectués et confirmés par les pharmacies parrainées ; ils ne sont ni automatiques ni garantis.
                  </p>
                </GuideStep>
              </ol>

              <section aria-labelledby="referrer-registration-title" className="mt-10">
                <h3 id="referrer-registration-title" className="text-xl font-bold text-app-text">
                  Comment enregistrer votre parrain lors de la création d&apos;une pharmacie ?
                </h3>
                <p className="mt-3 text-sm leading-6 text-app-muted sm:text-base">
                  Cette procédure s&apos;adresse au propriétaire de la pharmacie filleule. Elle est distincte de la procédure utilisée par le parrain pour partager sa référence.
                </p>

                <ol className="mt-7 space-y-5">
                  <GuideStep number={1} title="Obtenir le code de votre parrain">
                    <p>
                      Si une personne vous a recommandé Kisinet, demandez-lui son code de parrainage. Ce code correspond à sa référence utilisateur Kisinet, qui commence par <code>US</code>, par exemple <code>USXXXXXXXX</code>.
                    </p>
                    <p className="mt-3">
                      Votre parrain retrouve cette référence dans la rubrique <strong>Mon compte</strong> de son espace Kisinet.
                    </p>
                  </GuideStep>

                  <GuideStep number={2} title="Créer votre compte">
                    <p>
                      Si vous ne possédez pas encore de compte Carri Business, créez-en un, puis connectez-vous à Kisinet.
                    </p>
                  </GuideStep>

                  <GuideStep number={3} title="Commencer la création de votre pharmacie">
                    <p>
                      Accédez à votre espace Kisinet et ouvrez <strong>Créer une pharmacie</strong>. Si votre licence actuelle ne permet pas de créer une pharmacie, choisissez d&apos;abord une licence disponible avant de poursuivre.
                    </p>
                  </GuideStep>

                  <GuideStep number={4} title="Renseigner le code de parrainage">
                    <p>
                      Dans le formulaire, recherchez le champ <strong>Code de parrainage (facultatif)</strong>, puis saisissez la référence utilisateur que votre parrain vous a communiquée. Vérifiez soigneusement ce code avant de poursuivre.
                    </p>
                    <p className="mt-3">
                      Ce champ est facultatif : si personne ne vous a recommandé Kisinet, vous pouvez le laisser vide.
                    </p>
                  </GuideStep>

                  <GuideStep number={5} title="Valider la création de votre pharmacie">
                    <p>
                      Complétez les autres informations demandées, puis cliquez sur <strong>Créer la pharmacie</strong>. Lorsque le code est valide et que les conditions de parrainage sont respectées, Kisinet associe votre pharmacie à votre parrain.
                    </p>
                  </GuideStep>

                  <GuideStep number={6} title="Souscrire un abonnement">
                    <p>
                      Lorsqu&apos;un paiement d&apos;abonnement éligible de votre pharmacie est confirmé, votre parrain peut bénéficier automatiquement d&apos;une commission selon les conditions de rémunération en vigueur. Le pourcentage et le nombre maximal de paiements rémunérés sont ceux de la configuration dynamique affichée dans les conditions ci-dessous.
                    </p>
                  </GuideStep>
                </ol>

                <aside className="mt-8 rounded-xl border border-app-border bg-app-surface p-5 sm:p-6">
                  <h4 className="text-lg font-bold text-app-text">Précisions importantes</h4>
                  <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-app-muted marker:text-primary-600 sm:text-base">
                    <li>Le code de parrainage est facultatif, mais il doit être renseigné lors de la création initiale de la pharmacie pour associer un parrain.</li>
                    <li>Après la création, il n&apos;est pas possible d&apos;ajouter, de modifier ou de remplacer le parrain depuis Kisinet.</li>
                    <li>Le format du code est vérifié avant l&apos;envoi. Si le code ne correspond à aucun utilisateur ou s&apos;il s&apos;agit de votre propre référence, la création est refusée et le message d&apos;erreur est affiché sur le champ concerné.</li>
                    <li>Le code de parrainage n&apos;ajoute aucun coût supplémentaire à votre pharmacie. Il enregistre uniquement la relation de parrainage ; les commissions éventuelles sont calculées par Kisinet à partir des paiements d&apos;abonnement éligibles confirmés.</li>
                  </ul>
                </aside>
              </section>
            </section>

            <section
              aria-labelledby="referral-conditions-title"
              className="mt-8 rounded-xl border border-primary-200 bg-primary-50 p-5 sm:p-6"
            >
              <h2 id="referral-conditions-title" className="text-lg font-bold text-app-text">
                Conditions de rémunération du parrainage
              </h2>

              {referralConditions.kind === "unlimited" ||
              referralConditions.kind === "limited" ? (
                <div className="mt-4 space-y-4 text-sm leading-6 text-app-muted sm:text-base">
                  <dl className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border border-primary-100 bg-app-card p-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-app-muted">
                        Commission de parrainage
                      </dt>
                      <dd className="mt-1 text-xl font-bold text-primary-700">
                        {referralConditions.commissionRate} %
                      </dd>
                    </div>
                    <div className="rounded-lg border border-primary-100 bg-app-card p-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-app-muted">
                        Nombre de paiements rémunérés
                      </dt>
                      <dd className="mt-1 font-semibold text-app-text">
                        {referralConditions.paymentLabel}
                      </dd>
                    </div>
                    <div className="rounded-lg border border-primary-100 bg-app-card p-3">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-app-muted">
                        {referralConditions.kind === "unlimited"
                          ? "Durée de rémunération"
                          : "Équivalent en abonnement mensuel"}
                      </dt>
                      <dd className="mt-1 font-semibold text-app-text">
                        {referralConditions.durationLabel}
                      </dd>
                    </div>
                  </dl>
                  <p>{referralConditions.explanation}</p>
                  {referralConditions.kind === "limited" ? (
                    <p className="rounded-lg border border-primary-100 bg-app-card p-3 text-app-muted">
                      {referralConditions.clarification}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-6 text-app-muted sm:text-base">
                  {referralConditions.message}
                </p>
              )}
            </section>

            {revenueProjection ? (
              <section aria-labelledby="referral-examples-title" className="mt-8 rounded-xl border border-app-border bg-app-card p-5 shadow-sm sm:p-6">
                <h2 id="referral-examples-title" className="text-lg font-bold text-app-text">
                  Exemples concrets de rémunération
                </h2>
                <p className="mt-3 text-sm leading-6 text-app-muted sm:text-base">
                  Ces illustrations utilisent le tarif mensuel actuellement affiché pour le plan <strong>{revenueProjection.planName}</strong> ({revenueProjection.monthlyPrice}). Elles supposent des paiements mensuels éligibles et réguliers ; elles ne constituent pas une promesse de revenu.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm sm:text-base">
                    <thead className="border-b border-app-border text-xs font-semibold uppercase tracking-wide text-app-muted">
                      <tr>
                        <th className="px-3 py-3">Pharmacies parrainées</th>
                        <th className="px-3 py-3">Commission mensuelle illustrative</th>
                        <th className="px-3 py-3">Commission cumulée {revenueProjection.cumulativeLabel}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-app-border">
                      {revenueProjection.examples.map((example) => (
                        <tr key={example.referredPharmacies}>
                          <td className="px-3 py-3 font-semibold text-app-text">{example.referredPharmacies}</td>
                          <td className="px-3 py-3 text-app-muted">{example.monthlyCommission}</td>
                          <td className="px-3 py-3 text-app-muted">{example.cumulativeCommission}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

            <section aria-labelledby="referral-duration-title" className="mt-8 rounded-xl border border-app-border bg-app-card p-5 shadow-sm sm:p-6">
              <h2 id="referral-duration-title" className="text-lg font-bold text-app-text">
                Combien de temps peut-on recevoir des commissions ?
              </h2>
              {referralConditions.kind === "unlimited" ? (
                <p className="mt-3 text-sm leading-6 text-app-muted sm:text-base">
                  Il n&apos;y a pas de limite prédéfinie de paiements : les commissions peuvent continuer à être générées sur les paiements éligibles tant que le parrainage reste actif et que les conditions du programme sont respectées.
                </p>
              ) : durationIllustrations ? (
                <>
                  <p className="mt-3 text-sm leading-6 text-app-muted sm:text-base">
                    La limite porte sur le nombre de paiements, et non directement sur des mois calendaires. Les équivalences suivantes illustrent ce qui se produirait avec des paiements réguliers ; elles ne garantissent pas une durée.
                  </p>
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    {durationIllustrations.map((illustration) => (
                      <div key={illustration.paymentFrequency} className="rounded-lg border border-app-border bg-app-surface p-3">
                        <dt className="text-sm font-semibold text-app-text">{illustration.paymentFrequency}</dt>
                        <dd className="mt-1 text-sm text-app-muted">Équivalent illustratif : {illustration.equivalentDuration}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <p className="mt-3 text-sm leading-6 text-app-muted sm:text-base">
                  Les conditions de rémunération doivent être disponibles pour afficher les équivalences de durée.
                </p>
              )}
            </section>

            <section aria-labelledby="referral-follow-title" className="mt-8 rounded-xl border border-app-border bg-app-card p-5 shadow-sm sm:p-6">
              <h2 id="referral-follow-title" className="text-lg font-bold text-app-text">
                Suivre et retirer ses commissions
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-6 text-app-muted sm:text-base">
                <p>
                  Dans <a href="/app/referrals" className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 hover:text-primary-600">Parrainage</a>, consultez les pharmacies parrainées, les commissions récentes, le solde disponible et l&apos;historique de vos retraits. Le portefeuille apparaît lorsqu&apos;il existe des commissions dans une devise.
                </p>
                <p>
                  Pour demander un retrait, ouvrez <strong>Retirer mes commissions</strong>, ajoutez ou sélectionnez votre compte Mobile Money, renseignez le montant, vérifiez le récapitulatif puis confirmez la demande. Son statut reste consultable dans la liste <strong>Retraits</strong>. Aucun délai de traitement n&apos;est garanti.
                </p>
              </div>
            </section>

            <section aria-labelledby="referral-practices-title" className="mt-8 rounded-xl border border-app-border bg-app-surface p-5 sm:p-6">
              <h2 id="referral-practices-title" className="text-lg font-bold text-app-text">
                Bonnes pratiques pour les parrains
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-app-muted marker:text-primary-600 sm:text-base">
                <li>Présentez Kisinet avec exactitude aux propriétaires de pharmacies et expliquez ses avantages réels.</li>
                <li>Accompagnez-les pendant l&apos;inscription et la création de leur pharmacie, sans compléter le formulaire à leur place.</li>
                <li>Encouragez une utilisation régulière de la plateforme, sans promettre de revenus ou de résultats.</li>
                <li>Ne demandez jamais le mot de passe, les codes de connexion ou les informations de paiement d&apos;un utilisateur.</li>
              </ul>
            </section>

            <aside className="mt-8 rounded-xl border border-accent-200 bg-accent-50 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-app-text">Besoin d&apos;aide ?</h2>
              <p className="mt-2 text-sm leading-6 text-app-muted sm:text-base">
                Si vous rencontrez des difficultés lors de la création de votre compte ou de votre connexion, contactez l&apos;équipe Kisinet à l&apos;adresse{' '}
                <a href="mailto:contact@kisinet.com" className="font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 hover:text-primary-600">
                  contact@kisinet.com
                </a>.
              </p>
              <p className="mt-3 text-sm font-medium leading-6 text-app-text sm:text-base">
                Pour votre sécurité, ne communiquez jamais votre mot de passe à une personne qui prétend vous assister.
              </p>
            </aside>

            <p className="mt-6 rounded-lg border border-app-border bg-app-surface p-4 text-sm leading-6 text-app-muted">
              <span className="font-semibold text-app-text">Conseil :</span> utilisez une adresse e-mail à laquelle vous avez régulièrement accès afin de recevoir les communications importantes concernant votre compte.
            </p>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}

function GuideStep({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="rounded-xl border border-app-border bg-app-card p-5 shadow-sm sm:p-6">
      <div className="flex gap-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
          {number}
        </span>
        <div className="min-w-0 text-sm leading-6 text-app-muted sm:text-base">
          <h4 className="text-lg font-bold text-app-text">{title}</h4>
          <div className="mt-3">{children}</div>
        </div>
      </div>
    </li>
  );
}
