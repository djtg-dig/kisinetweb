"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { LinkButton } from "@/components/ui/link-button";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { WITHDRAWAL_COUNTRIES } from "@/lib/referrals/countries";
import { formatAmount } from "@/lib/referrals/withdrawal-format";
import type { ReferralWalletSummary } from "@/lib/api/referrals";
import {
  getReferralWithdrawalQuote,
  type MobileMoneyProvider,
  type ReferralWithdrawalQuote,
  type UserPaymentAccount,
} from "@/lib/api/user-payment-accounts";

export const REFERRAL_WITHDRAWAL_STATUS_LABELS: Record<string, string> = {
  REQUESTED: "En attente",
  PROCESSING: "En cours de traitement",
  PAID: "Payé",
  REJECTED: "Rejeté",
  FAILED: "Rejeté",
  CANCELLED: "Annulé",
};

export function withdrawalStatusLabel(status: string): string {
  return REFERRAL_WITHDRAWAL_STATUS_LABELS[status] || status;
}

export type CreatePaymentAccountInput = {
  mobileMoneyProvider: number;
  accountIdentifier: string;
  accountName?: string;
  isDefault?: boolean;
};

type WithdrawalDialogProps = {
  open: boolean;
  onClose: () => void;
  wallet: ReferralWalletSummary | null;
  accounts: UserPaymentAccount[];
  providers: MobileMoneyProvider[];
  accountsState: "loading" | "ready" | "error";
  accountsError: string;
  providersError: string;
  onRetryAccounts: () => void;
  onCreateAccount: (input: CreatePaymentAccountInput) => Promise<UserPaymentAccount>;
  onConfirm: (input: { quoteToken: string; userPaymentAccountId: number }) => void;
  isSubmitting: boolean;
  message?: string;
};

export function WithdrawalDialog({
  open,
  onClose,
  wallet,
  accounts,
  providers,
  accountsState,
  accountsError,
  providersError,
  onRetryAccounts,
  onCreateAccount,
  onConfirm,
  isSubmitting,
  message,
}: WithdrawalDialogProps) {
  const activeAccounts = useMemo(() => getActivePaymentAccounts(accounts), [accounts]);
  const [amount, setAmount] = useState("");
  const [country, setCountry] = useState("CD");
  const [accountId, setAccountId] = useState<number | null>(null);
  const [quote, setQuote] = useState<ReferralWithdrawalQuote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [isQuoting, setIsQuoting] = useState(false);
  const [touched, setTouched] = useState(false);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [accountMessage, setAccountMessage] = useState("");
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      wasOpen.current = false;
      return;
    }
    if (wasOpen.current) return;
    wasOpen.current = true;
    setAmount("");
    setCountry("CD");
    setQuote(null);
    setQuoteError("");
    setTouched(false);
    setIsAddingAccount(false);
    setAccountMessage("");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setAccountId((currentId) => getPreferredPaymentAccountId(activeAccounts, currentId));
  }, [activeAccounts, open]);

  if (!wallet) return null;

  const currentWallet = wallet;
  const amountNumber = Number(amount);
  const minAmount = Number(currentWallet.minimum_withdrawal_amount);
  const maxAmount = Number(currentWallet.max_withdrawable_amount);
  const selectedAccount = activeAccounts.find((account) => account.id === accountId) || null;
  const amountValid = isWithdrawalAmountValid(amountNumber, minAmount, maxAmount);
  const canRequestQuote = accountsState === "ready" && amountValid && selectedAccount !== null && !isQuoting;
  const quoteBlockReason = getQuoteBlockReason({
    accountsState,
    hasActiveAccount: selectedAccount !== null,
    amountValid,
    isQuoting,
  });

  async function handleQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);
    if (!canRequestQuote || !selectedAccount) return;

    setIsQuoting(true);
    setQuoteError("");
    try {
      setQuote(await getReferralWithdrawalQuote({
        amount: amountNumber.toFixed(2),
        currency: "USD",
        country,
        userPaymentAccountId: selectedAccount.id,
      }));
    } catch (error) {
      setQuoteError(error instanceof Error ? error.message : "Impossible de préparer votre demande.");
    } finally {
      setIsQuoting(false);
    }
  }

  async function handleCreateAccount(input: CreatePaymentAccountInput) {
    setAccountMessage("");
    setIsCreatingAccount(true);
    try {
      const account = await onCreateAccount(input);
      setIsAddingAccount(false);
      if (account.isActive && account.mobileMoneyProvider !== null) {
        setAccountId(account.id);
        setAccountMessage("Compte Mobile Money enregistré et sélectionné.");
      } else {
        setAccountMessage("Compte Mobile Money enregistré. Il doit être actif avant de pouvoir recevoir un retrait.");
      }
    } finally {
      setIsCreatingAccount(false);
    }
  }

  const provider = providers.find((item) => item.id === selectedAccount?.mobileMoneyProvider);

  return (
    <Modal open={open} title={quote ? "Confirmer ma demande" : "Demander un retrait"} onClose={onClose} saving={isSubmitting || isQuoting || isCreatingAccount}>
      {quote ? (
        <section className="space-y-5">
          <p className="text-sm leading-6 text-app-muted">Votre demande sera transmise à Carri Business pour traitement. Vous serez informé lorsque le transfert sera effectué.</p>
          <WithdrawalSummary quote={quote} account={selectedAccount} provider={provider} />
          {message && <Alert message={message} />}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setQuote(null)} disabled={isSubmitting}>Modifier</Button>
            <Button type="button" disabled={isSubmitting || !selectedAccount} onClick={() => selectedAccount && onConfirm({ quoteToken: quote.quoteToken, userPaymentAccountId: selectedAccount.id })}>
              {isSubmitting ? "Enregistrement..." : "Confirmer ma demande"}
            </Button>
          </div>
        </section>
      ) : isAddingAccount ? (
        <AccountCreationForm
          providers={providers}
          onCancel={() => setIsAddingAccount(false)}
          onCreate={handleCreateAccount}
        />
      ) : (
        <form onSubmit={handleQuote} className="max-h-[calc(100vh-9rem)] space-y-4 overflow-y-auto pr-1">
          <section className="rounded-md border border-app-border bg-app-surface p-3 text-sm">
            <dl className="grid grid-cols-2 gap-3 text-app-text">
              <SummaryItem label="Solde disponible (USD)" value={formatAmount(wallet.available_balance, "USD")} />
              <SummaryItem label="Limite minimale (USD)" value={formatAmount(wallet.minimum_withdrawal_amount, "USD")} />
              <SummaryItem label="Limite maximale (USD)" value={formatAmount(wallet.max_withdrawable_amount, "USD")} />
              <SummaryItem label="Frais" value="Déduits du montant demandé" />
            </dl>
          </section>

          {accountsState === "loading" ? (
            <section className="rounded-md border border-app-border bg-app-surface p-4 text-sm text-app-muted" aria-live="polite">
              Chargement de vos comptes Mobile Money…
            </section>
          ) : accountsState === "error" ? (
            <section className="rounded-md border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700 dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-300" role="alert">
              <p className="font-semibold">Comptes Mobile Money indisponibles</p>
              <p className="mt-1">{accountsError || "Impossible de charger vos comptes de retrait."}</p>
              <Button type="button" variant="secondary" onClick={onRetryAccounts} className="mt-3">Réessayer</Button>
            </section>
          ) : !activeAccounts.length ? (
            <section className="rounded-md border border-primary-200 bg-primary-50 p-4 text-sm leading-6 text-app-text">
              <p className="font-semibold">Aucun compte Mobile Money enregistré</p>
              <p className="mt-1 text-app-muted">Ajoutez un compte Mobile Money pour recevoir vos commissions de parrainage.</p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <Button type="button" onClick={() => setIsAddingAccount(true)}>Ajouter un compte Mobile Money</Button>
                <LinkButton href="/app/settings#withdrawal-accounts" variant="secondary">Gérer mes comptes de retrait</LinkButton>
              </div>
            </section>
          ) : (
            <>
              {providersError && (
                <section className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200" role="status">
                  <p>{providersError}</p>
                  <Button type="button" variant="secondary" onClick={onRetryAccounts} className="mt-3">Réessayer</Button>
                </section>
              )}
              <label className="block text-sm font-semibold text-app-text">
                Montant à retirer (USD)
                <input value={amount} onChange={(event) => setAmount(event.target.value)} onBlur={() => setTouched(true)} inputMode="decimal" required min={minAmount} max={maxAmount} step="0.01" placeholder={minAmount.toFixed(2)} className="mt-2 min-h-11 w-full rounded-md border border-app-border bg-app-card px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100" />
                {touched && !amountValid && <p className="mt-1 text-xs text-red-700">Respectez les limites de retrait affichées.</p>}
              </label>
              <label className="block text-sm font-semibold text-app-text">
                Pays de réception (identification du compte)
                <select value={country} onChange={(event) => setCountry(event.target.value)} className="mt-2 min-h-11 w-full rounded-md border border-app-border bg-app-card px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100">
                  {WITHDRAWAL_COUNTRIES.map((option) => <option key={option.iso2} value={option.iso2}>{option.iso2} — {option.label}</option>)}
                </select>
              </label>
              <label className="block text-sm font-semibold text-app-text">
                Compte Mobile Money
                <select value={accountId ?? ""} onChange={(event) => setAccountId(Number(event.target.value))} className="mt-2 min-h-11 w-full rounded-md border border-app-border bg-app-card px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100">
                  {activeAccounts.map((account) => {
                    const accountProvider = providers.find((item) => item.id === account.mobileMoneyProvider);
                    return <option key={account.id} value={account.id}>{accountProvider?.name || "Mobile Money"} — {account.accountIdentifierMasked}{account.isDefault ? " (par défaut)" : ""}</option>;
                  })}
                </select>
              </label>
              <LinkButton href="/app/settings#withdrawal-accounts" variant="secondary" className="w-full sm:w-auto">Gérer mes comptes de retrait</LinkButton>
            </>
          )}

          {quoteError && <Alert message={quoteError} />}
          {accountMessage && <p role="status" className="rounded-md border border-app-border bg-app-surface px-3 py-2 text-sm text-app-muted">{accountMessage}</p>}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={onClose}>Annuler</Button>
            <Button type="submit" disabled={!canRequestQuote || isSubmitting} aria-describedby={quoteBlockReason ? "withdrawal-quote-block-reason" : undefined}>{isQuoting ? "Calcul des frais..." : "Voir le récapitulatif"}</Button>
          </div>
          {quoteBlockReason && <p id="withdrawal-quote-block-reason" className="text-sm text-app-muted">{quoteBlockReason}</p>}
        </form>
      )}
    </Modal>
  );
}

export function getQuoteBlockReason({
  accountsState,
  hasActiveAccount,
  amountValid,
  isQuoting,
}: {
  accountsState: "loading" | "ready" | "error";
  hasActiveAccount: boolean;
  amountValid: boolean;
  isQuoting: boolean;
}): string | null {
  if (accountsState === "loading") return "Vos comptes Mobile Money sont en cours de chargement.";
  if (accountsState === "error") return "Les comptes Mobile Money doivent être chargés avant de demander un devis.";
  if (!hasActiveAccount) return "Ajoutez ou activez un compte Mobile Money avant de demander un devis.";
  if (!amountValid) return "Saisissez un montant compris entre les limites de retrait affichées.";
  if (isQuoting) return "Le devis est en cours de préparation.";
  return null;
}

export function isWithdrawalAmountValid(amount: number, minimum: number, maximum: number): boolean {
  return Number.isFinite(amount) && amount >= minimum && amount <= maximum;
}

export function getActivePaymentAccounts(accounts: UserPaymentAccount[]): UserPaymentAccount[] {
  return accounts.filter((account) => account.isActive && account.mobileMoneyProvider !== null);
}

export function getPreferredPaymentAccountId(
  accounts: UserPaymentAccount[],
  currentId: number | null,
): number | null {
  if (currentId !== null && accounts.some((account) => account.id === currentId)) {
    return currentId;
  }
  return accounts.find((account) => account.isDefault)?.id || accounts[0]?.id || null;
}

function AccountCreationForm({
  providers,
  onCancel,
  onCreate,
}: {
  providers: MobileMoneyProvider[];
  onCancel: () => void;
  onCreate: (input: CreatePaymentAccountInput) => Promise<void>;
}) {
  const [providerId, setProviderId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [isDefault, setIsDefault] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!providerId && providers[0]) {
      setProviderId(String(providers[0].id));
    }
  }, [providerId, providers]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const mobileMoneyProvider = Number(providerId);
    if (!mobileMoneyProvider || !phoneNumber.trim()) {
      setError("Sélectionnez un opérateur et renseignez le numéro Mobile Money.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onCreate({
        mobileMoneyProvider,
        accountIdentifier: phoneNumber.trim(),
        accountName: accountName.trim(),
        isDefault,
      });
    } catch (creationError) {
      setError(
        creationError instanceof Error
          ? creationError.message
          : "Impossible d'enregistrer le compte Mobile Money.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[calc(100vh-9rem)] space-y-4 overflow-y-auto pr-1">
      <section className="rounded-md border border-primary-200 bg-primary-50 p-4 text-sm leading-6 text-app-text">
        <p className="font-semibold">Ajouter un compte Mobile Money</p>
        <p className="mt-1 text-app-muted">Ajoutez un compte Mobile Money pour recevoir vos commissions de parrainage.</p>
      </section>
      <label className="block text-sm font-semibold text-app-text">
        Opérateur Mobile Money
        <select value={providerId} onChange={(event) => setProviderId(event.target.value)} required disabled={isSubmitting || !providers.length} className="mt-2 min-h-11 w-full rounded-md border border-app-border bg-app-surface px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-60">
          <option value="">Sélectionner un opérateur</option>
          {providers.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold text-app-text">
        Numéro Mobile Money
        <input value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} inputMode="tel" required disabled={isSubmitting} placeholder="+243XXXXXXXXX" className="mt-2 min-h-11 w-full rounded-md border border-app-border bg-app-surface px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-60" />
      </label>
      <label className="block text-sm font-semibold text-app-text">
        Nom du bénéficiaire (facultatif)
        <input value={accountName} onChange={(event) => setAccountName(event.target.value)} disabled={isSubmitting} className="mt-2 min-h-11 w-full rounded-md border border-app-border bg-app-surface px-3 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:cursor-not-allowed disabled:opacity-60" />
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-app-text">
        <input type="checkbox" checked={isDefault} onChange={(event) => setIsDefault(event.target.checked)} disabled={isSubmitting} className="h-4 w-4 accent-primary-600" />
        Définir comme compte par défaut
      </label>
      {error && <Alert message={error} />}
      {!providers.length && <p className="text-sm text-app-muted">Aucun opérateur Mobile Money n'est disponible pour le moment.</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>Retour</Button>
        <Button type="submit" disabled={isSubmitting || !providers.length}>{isSubmitting ? "Enregistrement..." : "Ajouter un compte Mobile Money"}</Button>
      </div>
    </form>
  );
}

function WithdrawalSummary({ quote, account, provider }: { quote: ReferralWithdrawalQuote; account: UserPaymentAccount | null; provider?: MobileMoneyProvider }) {
  return <section className="rounded-md border border-app-border bg-app-surface p-4 text-sm"><dl className="grid gap-3 sm:grid-cols-2"><SummaryItem label="Montant brut débité" value={formatAmount(quote.totalDebited, quote.walletCurrency)} /><SummaryItem label="Frais de retrait" value={formatAmount(quote.feeAmount, quote.feeCurrency)} /><SummaryItem label="Montant net envoyé" value={formatAmount(quote.netPayout, quote.payoutCurrency)} /><SummaryItem label="Devise de réception" value={quote.payoutCurrency} /><SummaryItem label="Opérateur" value={provider?.name || "Mobile Money"} /><SummaryItem label="Numéro Mobile Money" value={account?.accountIdentifierMasked || "—"} /></dl><p className="mt-4 text-xs leading-5 text-app-muted">Les frais sont déduits du montant demandé. Ce récapitulatif provient du devis du backend.</p>{!quote.conversionAvailable && <p className="mt-2 text-xs leading-5 text-app-muted">La conversion en monnaie locale n&apos;est pas proposée : aucun taux fournisseur vérifiable n&apos;est disponible.</p>}</section>;
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs font-semibold uppercase text-app-muted">{label}</dt><dd className="mt-1 font-semibold text-app-text">{value}</dd></div>;
}

function Alert({ message }: { message: string }) {
  return <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm leading-6 text-red-700 dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-300">{message}</p>;
}
