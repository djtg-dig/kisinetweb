"use client";

import type { PayInProviderCode } from "@/lib/api";

export type MaishaPayChannel = "MOBILEMONEY" | "CARD";
export type MaishaPayCardProvider = "VISA" | "MASTERCARD" | "AMERICAN EXPRESS";

export function PayInProviderSelector({
  cardProvider,
  channel,
  operator,
  phoneNumber,
  providerCode,
  onCardProviderChange,
  onChannelChange,
  onOperatorChange,
  onPhoneNumberChange,
  onProviderChange,
}: {
  cardProvider: MaishaPayCardProvider;
  channel: MaishaPayChannel;
  operator: string;
  phoneNumber: string;
  providerCode: PayInProviderCode;
  onCardProviderChange: (provider: MaishaPayCardProvider) => void;
  onChannelChange: (channel: MaishaPayChannel) => void;
  onOperatorChange: (operator: string) => void;
  onPhoneNumberChange: (phoneNumber: string) => void;
  onProviderChange: (provider: PayInProviderCode) => void;
}) {
  const providerLabel = providerCode === "MAISHAPAY" ? "MaishaPay Sandbox" : "OPTGateway";

  return (
    <fieldset
      data-testid="pay-in-provider-selector"
      className="mb-5 rounded-lg border border-app-border bg-app-card p-5 shadow-sm"
    >
      <legend className="px-2 text-base font-bold text-app-text">
        Fournisseur de paiement
      </legend>
      <p className="text-sm leading-6 text-app-muted">
        OPTGateway reste le choix par défaut. MaishaPay est disponible ici uniquement en
        environnement de développement Sandbox.
      </p>

      <p className="mt-3 rounded-md border border-primary-100 bg-primary-50 px-4 py-3 text-sm text-app-text">
        Fournisseur sélectionné :{" "}
        <strong data-testid="selected-pay-in-provider">{providerLabel}</strong>
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label
          className={`cursor-pointer rounded-lg border p-4 text-sm font-semibold transition ${
            providerCode === "OPTGATEWAY"
              ? "border-primary-600 bg-primary-50 ring-1 ring-primary-200"
              : "border-app-border bg-app-background/60"
          }`}
        >
          <input
            type="radio"
            name="pay-in-provider"
            value="OPTGATEWAY"
            checked={providerCode === "OPTGATEWAY"}
            onChange={() => onProviderChange("OPTGATEWAY")}
            className="mr-2"
          />
          OPTGateway
        </label>
        <label
          className={`cursor-pointer rounded-lg border p-4 text-sm font-semibold transition ${
            providerCode === "MAISHAPAY"
              ? "border-primary-600 bg-primary-50 ring-1 ring-primary-200"
              : "border-app-border bg-app-background/60"
          }`}
        >
          <input
            type="radio"
            name="pay-in-provider"
            value="MAISHAPAY"
            checked={providerCode === "MAISHAPAY"}
            onChange={() => onProviderChange("MAISHAPAY")}
            className="mr-2"
          />
          MaishaPay Sandbox
        </label>
      </div>

      {providerCode === "MAISHAPAY" && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-app-text">
            Moyen de paiement MaishaPay
            <select
              data-testid="maishapay-channel"
              value={channel}
              onChange={(event) => onChannelChange(event.target.value as MaishaPayChannel)}
              className="rounded-md border border-app-border bg-app-background px-3 py-2 font-normal"
            >
              <option value="MOBILEMONEY">Mobile Money</option>
              <option value="CARD">Carte bancaire</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm font-semibold text-app-text">
            Numéro de test
            <input
              data-testid="maishapay-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phoneNumber}
              onChange={(event) => onPhoneNumberChange(event.target.value)}
              placeholder="Ex. +243..."
              className="rounded-md border border-app-border bg-app-background px-3 py-2 font-normal"
            />
          </label>

          {channel === "MOBILEMONEY" ? (
            <label className="grid gap-2 text-sm font-semibold text-app-text">
              Opérateur Mobile Money
              <select
                data-testid="maishapay-operator"
                value={operator}
                onChange={(event) => onOperatorChange(event.target.value)}
                className="rounded-md border border-app-border bg-app-background px-3 py-2 font-normal"
              >
                <option value="AIRTEL">Airtel Money</option>
                <option value="ORANGE">Orange Money</option>
                <option value="MPESA">M-Pesa</option>
              </select>
            </label>
          ) : (
            <label className="grid gap-2 text-sm font-semibold text-app-text">
              Réseau de carte
              <select
                data-testid="maishapay-card-provider"
                value={cardProvider}
                onChange={(event) =>
                  onCardProviderChange(event.target.value as MaishaPayCardProvider)
                }
                className="rounded-md border border-app-border bg-app-background px-3 py-2 font-normal"
              >
                <option value="VISA">Visa</option>
                <option value="MASTERCARD">Mastercard</option>
                <option value="AMERICAN EXPRESS">American Express</option>
              </select>
            </label>
          )}

          <p className="text-xs leading-5 text-app-muted sm:col-span-2">
            Le paiement reste en attente jusqu&apos;à sa confirmation serveur. Aucune clé API
            n&apos;est exposée dans le navigateur.
          </p>
        </div>
      )}
    </fieldset>
  );
}
