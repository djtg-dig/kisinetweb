"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadingBubble } from "@/components/ui/loading-bubble";
import { Modal } from "@/components/ui/modal";
import {
  getAdminReferralWithdrawalSummary,
  getAdminReferralWithdrawals,
  transitionAdminReferralWithdrawal,
  type AdminReferralWithdrawal,
  type AdminReferralWithdrawalSummary,
} from "@/lib/api/admin";
import { formatAmount, formatPercent } from "@/lib/referrals/withdrawal-format";

type PageState = "loading" | "ready" | "error";
type WithdrawalAction = "processing" | "maishapay" | "paid" | "reject";

const statusLabels: Record<string, string> = {
  REQUESTED: "En attente", PROCESSING: "En cours de traitement", PAID: "Payé", REJECTED: "Rejeté",
  FAILED: "Échoué", CANCELLED: "Annulé",
};
const payoutStatusLabels: Record<string, string> = {
  NOT_STARTED: "En attente de soumission",
  SUBMITTING: "Soumission en cours",
  PENDING: "En attente du fournisseur",
  SUCCEEDED: "Transfert réussi",
  FAILED: "Transfert échoué",
  UNKNOWN: "Résultat à rapprocher",
};
const inputClassName = "w-full rounded-md border border-app-border bg-app-surface px-3 py-2 text-sm text-app-text outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100";

export default function AdminPaymentsPage() {
  const [state, setState] = useState<PageState>("loading");
  const [withdrawals, setWithdrawals] = useState<AdminReferralWithdrawal[]>([]);
  const [summary, setSummary] = useState<AdminReferralWithdrawalSummary | null>(null);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState("");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [message, setMessage] = useState("");
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [processingReference, setProcessingReference] = useState("");
  const [detailWithdrawal, setDetailWithdrawal] = useState<AdminReferralWithdrawal | null>(null);
  const [processingWithdrawal, setProcessingWithdrawal] = useState<AdminReferralWithdrawal | null>(null);
  const [maishaPayWithdrawal, setMaishaPayWithdrawal] = useState<AdminReferralWithdrawal | null>(null);
  const [paidWithdrawal, setPaidWithdrawal] = useState<AdminReferralWithdrawal | null>(null);
  const [rejectedWithdrawal, setRejectedWithdrawal] = useState<AdminReferralWithdrawal | null>(null);
  const [paymentReference, setPaymentReference] = useState("");
  const [transferDate, setTransferDate] = useState("");
  const [transferMethod, setTransferMethod] = useState("");
  const [administrativeNote, setAdministrativeNote] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => { setPage(1); setDebouncedSearch(search.trim()); }, 450);
    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    let isCurrent = true;
    async function loadWithdrawals() {
      setState("loading");
      setMessage("");
      try {
        const [data, nextSummary] = await Promise.all([
          getAdminReferralWithdrawals({ search: debouncedSearch, status: statusFilter, currency: currencyFilter, page }),
          getAdminReferralWithdrawalSummary(),
        ]);
        if (!isCurrent) return;
        setWithdrawals(data.results);
        setSummary(nextSummary);
        setCount(data.count);
        setHasNextPage(Boolean(data.next));
        setHasPreviousPage(Boolean(data.previous));
        setState("ready");
      } catch (error) {
        if (!isCurrent) return;
        setState("error");
        setMessage(error instanceof Error ? error.message : "Impossible de charger les retraits.");
      }
    }
    void loadWithdrawals();
    return () => { isCurrent = false; };
  }, [currencyFilter, debouncedSearch, page, refreshIndex, statusFilter]);

  async function runTransition(
    withdrawal: AdminReferralWithdrawal,
    action: WithdrawalAction,
    payload: { provider_reference?: string; reason?: string; provider_metadata?: Record<string, string> } = {},
  ) {
    setProcessingReference(withdrawal.reference);
    setMessage("");
    setActionError("");
    try {
      const updatedWithdrawal = await transitionAdminReferralWithdrawal(
        withdrawal.reference,
        action,
        payload,
      );
      setWithdrawals((current) =>
        current.map((item) =>
          item.reference === updatedWithdrawal.reference ? updatedWithdrawal : item,
        ),
      );
      setRefreshIndex((current) => current + 1);
      setMessage(action === "processing" ? "La demande est maintenant en traitement manuel." : action === "maishapay" ? "L'opération MaishaPay a été créée. Son résultat doit être rapproché par le backend." : action === "paid" ? "Le retrait a été confirmé comme payé." : "La demande a été rejetée et le montant sera restitué par le backend.");
      setProcessingWithdrawal(null);
      setMaishaPayWithdrawal(null);
      setPaidWithdrawal(null);
      setRejectedWithdrawal(null);
      setDetailWithdrawal(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Action impossible.";
      if (action === "paid" || action === "reject" || action === "maishapay") setActionError(action === "maishapay" ? describeMaishaPayActionError(errorMessage) : errorMessage);
      else setMessage(errorMessage);
    } finally {
      setProcessingReference("");
    }
  }

  function openPaidDialog(withdrawal: AdminReferralWithdrawal) {
    setPaidWithdrawal(withdrawal);
    setPaymentReference("");
    setTransferDate("");
    setTransferMethod(withdrawal.payment_method || "");
    setAdministrativeNote("");
    setActionError("");
  }

  function openProcessingDialog(withdrawal: AdminReferralWithdrawal) {
    setProcessingWithdrawal(withdrawal);
    setActionError("");
  }

  function openMaishaPayDialog(withdrawal: AdminReferralWithdrawal) {
    setMaishaPayWithdrawal(withdrawal);
    setActionError("");
  }

  function openRejectDialog(withdrawal: AdminReferralWithdrawal) {
    setRejectedWithdrawal(withdrawal);
    setRejectionReason("");
    setActionError("");
  }

  function submitPaid(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!paidWithdrawal || !paymentReference.trim()) {
      setActionError("La référence de transaction est obligatoire.");
      return;
    }

    const providerMetadata = Object.fromEntries(
      Object.entries({
        transfer_date: transferDate,
        payment_method: transferMethod.trim(),
        administrative_note: administrativeNote.trim(),
      }).filter(([, value]) => Boolean(value)),
    );

    void runTransition(paidWithdrawal, "paid", {
      provider_reference: paymentReference.trim(),
      provider_metadata: providerMetadata,
    });
  }

  function submitRejection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rejectedWithdrawal || !rejectionReason.trim()) {
      setActionError("Le motif de rejet est obligatoire.");
      return;
    }
    void runTransition(rejectedWithdrawal, "reject", { reason: rejectionReason.trim() });
  }

  return (
    <section className="space-y-4">
      <div className="rounded-lg border border-app-border bg-app-card p-6 shadow-sm">
        <p className="text-sm font-semibold text-primary-700">Admin-Referral</p>
        <div className="mt-2 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-app-text">Demandes de retrait</h2>
            <p className="mt-2 text-sm text-app-muted">Gestion manuelle des commissions et suivi des opérations MaishaPay B2C. Les validations financières restent côté backend.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Référence ou utilisateur" aria-label="Rechercher une demande de retrait" className="min-h-11 rounded-md border border-app-border bg-app-surface px-3 text-sm text-app-text outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100" />
            <select value={statusFilter} onChange={(event) => { setPage(1); setStatusFilter(event.target.value); }} aria-label="Filtrer par statut" className="min-h-11 rounded-md border border-app-border bg-app-surface px-3 text-sm text-app-text outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100">
              <option value="">Tous statuts</option><option value="REQUESTED">En attente</option><option value="PROCESSING">En cours de traitement</option><option value="PAID">Payé</option><option value="REJECTED">Rejeté</option>
            </select>
            <select value={currencyFilter} onChange={(event) => { setPage(1); setCurrencyFilter(event.target.value); }} aria-label="Filtrer par devise" className="min-h-11 rounded-md border border-app-border bg-app-surface px-3 text-sm text-app-text outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100">
              <option value="">Toutes devises</option><option value="USD">USD</option><option value="CDF">CDF</option>
            </select>
          </div>
        </div>
      </div>

      <WithdrawalIndicators summary={summary} />
      {message && <p className="rounded-lg border border-app-border bg-app-card px-4 py-3 text-sm text-app-muted shadow-sm">{message}</p>}
      {state === "loading" && <section className="rounded-lg border border-app-border bg-app-card p-6 shadow-sm"><LoadingBubble label="Chargement des retraits" className="min-h-[260px]" /></section>}
      {state === "error" && <section className="rounded-lg border border-app-border bg-app-card p-6 shadow-sm"><p className="text-sm font-semibold text-red-700">Chargement impossible</p><p className="mt-2 text-sm text-app-muted">{message}</p><Button onClick={() => setRefreshIndex((current) => current + 1)} className="mt-5">Réessayer</Button></section>}

      {state === "ready" && (
        <section className="overflow-hidden rounded-lg border border-app-border bg-app-card shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-app-border px-4 py-3"><p className="text-sm text-app-muted">{count} demande{count > 1 ? "s" : ""} trouvée{count > 1 ? "s" : ""}.</p><Button type="button" variant="secondary" onClick={() => setRefreshIndex((current) => current + 1)}>Actualiser</Button></div>
          <div className="overflow-x-auto">
            <table className="min-w-[1820px] divide-y divide-app-border text-left text-xs">
              <thead className="bg-app-surface text-xs font-bold uppercase text-app-muted"><tr><th className="px-3 py-3">Référence</th><th className="px-3 py-3">Utilisateur</th><th className="px-3 py-3">Montant débité</th><th className="px-3 py-3">Frais</th><th className="px-3 py-3">Montant net</th><th className="px-3 py-3">Devise</th><th className="px-3 py-3">Opérateur</th><th className="px-3 py-3">Numéro</th><th className="px-3 py-3">Mode</th><th className="px-3 py-3">Statut fournisseur</th><th className="px-3 py-3">Date</th><th className="px-3 py-3">Statut</th><th className="px-3 py-3">Actions</th></tr></thead>
              <tbody className="divide-y divide-app-border">
                {withdrawals.map((withdrawal) => {
                  const destination = getDestination(withdrawal.destination_snapshot);
                  const busy = processingReference === withdrawal.reference;
                  const manualActionsLocked = hasUncertainMaishaPayPayout(withdrawal);
                  return <tr key={withdrawal.reference} className="align-top">
                    <td className="px-3 py-3 font-mono font-semibold text-app-text">{withdrawal.reference}</td>
                    <td className="max-w-[220px] px-3 py-3"><p className="truncate font-semibold text-app-text">{withdrawal.requester_email}</p><p className="font-mono text-[11px] text-app-muted">{withdrawal.requester_reference}</p></td>
                    <td className="px-3 py-3 font-semibold text-app-text">{formatAmount(withdrawal.total_reserved_amount, withdrawal.currency)}</td>
                    <td className="px-3 py-3 text-app-muted">{formatAmount(withdrawal.fee_amount, withdrawal.currency)}</td>
                    <td className="px-3 py-3 font-semibold text-app-text">{formatAmount(netPayoutAmount(withdrawal), withdrawal.currency)}</td>
                    <td className="px-3 py-3 text-app-muted">{withdrawal.currency}</td><td className="px-3 py-3 text-app-muted">{destination.operator || "-"}</td><td className="px-3 py-3 font-mono text-app-muted">{maskPhoneNumber(destination.phoneNumber) || "-"}</td><td className="px-3 py-3"><PayoutModeBadge withdrawal={withdrawal} /></td><td className="px-3 py-3"><PayoutStatusBadge status={withdrawal.payout_status} /></td><td className="px-3 py-3 text-app-muted">{formatDate(withdrawal.requested_at)}</td><td className="px-3 py-3"><StatusBadge status={withdrawal.status} /></td>
                    <td className="px-3 py-3"><div className="flex flex-wrap gap-2"><ActionButton label="Voir" onClick={() => setDetailWithdrawal(withdrawal)} /><ActionButton label={busy ? "Traitement..." : "Prendre en charge manuellement"} disabled={withdrawal.status !== "REQUESTED" || busy} onClick={() => openProcessingDialog(withdrawal)} /><ActionButton label="Traiter via MaishaPay" disabled={withdrawal.status !== "REQUESTED" || busy || Boolean(withdrawal.payout_operation_reference)} onClick={() => openMaishaPayDialog(withdrawal)} /><ActionButton label="Marquer comme payé" disabled={withdrawal.status !== "PROCESSING" || busy || manualActionsLocked} onClick={() => openPaidDialog(withdrawal)} /><ActionButton label="Rejeter" disabled={!['REQUESTED', 'PROCESSING'].includes(withdrawal.status) || busy || manualActionsLocked} onClick={() => openRejectDialog(withdrawal)} /></div>{manualActionsLocked && <p className="mt-2 max-w-52 text-[11px] text-app-muted">Les actions manuelles sont bloquées jusqu&apos;au rapprochement MaishaPay.</p>}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          {!withdrawals.length && <p className="border-t border-app-border px-4 py-6 text-sm text-app-muted">Aucune demande de retrait trouvée.</p>}
          <div className="flex flex-col gap-3 border-t border-app-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-app-muted">Page {page} · 20 lignes maximum par page · {count} résultat{count > 1 ? "s" : ""}</p><div className="flex gap-2"><Button type="button" variant="secondary" disabled={!hasPreviousPage} onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}>Précédent</Button><Button type="button" variant="secondary" disabled={!hasNextPage} onClick={() => setPage((currentPage) => currentPage + 1)}>Suivant</Button></div></div>
        </section>
      )}

      <Modal open={Boolean(detailWithdrawal)} title="Détails du retrait" onClose={() => setDetailWithdrawal(null)}>{detailWithdrawal && <WithdrawalDetails withdrawal={detailWithdrawal} />}</Modal>
      <Modal open={Boolean(processingWithdrawal)} title="Prendre en charge la demande" onClose={() => setProcessingWithdrawal(null)} saving={Boolean(processingWithdrawal && processingReference === processingWithdrawal.reference)}>
        {processingWithdrawal && <div className="space-y-4">
          <p className="rounded-md border border-app-border bg-app-surface p-3 text-sm text-app-muted">La demande <span className="font-mono font-semibold text-app-text">{processingWithdrawal.reference}</span> sera marquée <span className="font-semibold text-app-text">en cours de traitement</span>. Aucun transfert ni mouvement de portefeuille ne sera effectué par cette action.</p>
          {actionError && <p className="text-sm text-red-700" role="alert">{actionError}</p>}<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setProcessingWithdrawal(null)} disabled={Boolean(processingReference)}>Annuler</Button><Button type="button" onClick={() => void runTransition(processingWithdrawal, "processing")} disabled={processingReference === processingWithdrawal.reference}>{processingReference === processingWithdrawal.reference ? "Prise en charge..." : "Confirmer la prise en charge"}</Button></div>
        </div>}
      </Modal>
      <Modal open={Boolean(maishaPayWithdrawal)} title="Confirmer le traitement MaishaPay" onClose={() => setMaishaPayWithdrawal(null)} saving={Boolean(maishaPayWithdrawal && processingReference === maishaPayWithdrawal.reference)}>
        {maishaPayWithdrawal && <div className="space-y-4">
          <PaymentConfirmationSummary withdrawal={maishaPayWithdrawal} />
          <p className="rounded-md border border-app-border bg-app-surface p-3 text-sm leading-6 text-app-muted">Cette confirmation demande au backend de créer une opération B2C MaishaPay unique. Le navigateur ne contacte jamais MaishaPay et une opération en attente ou inconnue n&apos;est pas considérée comme payée.</p>
          <p className="text-sm leading-6 text-app-muted">Si MaishaPay est désactivé ou incomplet, le backend refusera l&apos;action sans modifier la demande. Vous pourrez alors utiliser le traitement manuel si la demande reste admissible.</p>
          {actionError && <p className="text-sm text-red-700" role="alert">{actionError}</p>}<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setMaishaPayWithdrawal(null)} disabled={Boolean(processingReference)}>Annuler</Button><Button type="button" onClick={() => void runTransition(maishaPayWithdrawal, "maishapay")} disabled={processingReference === maishaPayWithdrawal.reference}>{processingReference === maishaPayWithdrawal.reference ? "Création..." : "Confirmer MaishaPay"}</Button></div>
        </div>}
      </Modal>
      <Modal open={Boolean(paidWithdrawal)} title="Confirmer le paiement du retrait" onClose={() => setPaidWithdrawal(null)} saving={Boolean(paidWithdrawal && processingReference === paidWithdrawal.reference)}>
        {paidWithdrawal && <form className="space-y-4" onSubmit={submitPaid}>
          <PaymentConfirmationSummary withdrawal={paidWithdrawal} />
          <p className="text-sm leading-6 text-app-muted">Confirmez-vous que le montant a réellement été transféré au bénéficiaire ? Cette action enregistrera le retrait comme payé.</p>
          <FormField label="Référence de transaction Mobile Money"><input value={paymentReference} onChange={(event) => setPaymentReference(event.target.value)} required className={inputClassName} /></FormField>
          <div className="grid gap-4 sm:grid-cols-2"><FormField label="Date du transfert (facultative)"><input type="date" value={transferDate} onChange={(event) => setTransferDate(event.target.value)} className={inputClassName} /></FormField><FormField label="Moyen de paiement utilisé (facultatif)"><input value={transferMethod} onChange={(event) => setTransferMethod(event.target.value)} className={inputClassName} /></FormField></div>
          <FormField label="Note administrative (facultative)"><textarea value={administrativeNote} onChange={(event) => setAdministrativeNote(event.target.value)} rows={3} className={inputClassName} /></FormField>
          {actionError && <p className="text-sm text-red-700" role="alert">{actionError}</p>}<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setPaidWithdrawal(null)} disabled={Boolean(processingReference)}>Annuler</Button><Button type="submit" disabled={processingReference === paidWithdrawal.reference}>{processingReference === paidWithdrawal.reference ? "Confirmation..." : "Confirmer le paiement effectué"}</Button></div>
        </form>}
      </Modal>
      <Modal open={Boolean(rejectedWithdrawal)} title="Rejeter la demande" onClose={() => setRejectedWithdrawal(null)} saving={Boolean(rejectedWithdrawal && processingReference === rejectedWithdrawal.reference)}>
        {rejectedWithdrawal && <form className="space-y-4" onSubmit={submitRejection}>
          <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm leading-6 text-red-700">Le rejet libérera le montant réservé et le rendra à nouveau disponible dans le portefeuille de commissions de l&apos;utilisateur.</p>
          <FormField label="Motif du rejet"><textarea value={rejectionReason} onChange={(event) => setRejectionReason(event.target.value)} rows={4} required className={inputClassName} /></FormField>
          {actionError && <p className="text-sm text-red-700" role="alert">{actionError}</p>}<div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setRejectedWithdrawal(null)} disabled={Boolean(processingReference)}>Annuler</Button><Button type="submit" disabled={processingReference === rejectedWithdrawal.reference}>{processingReference === rejectedWithdrawal.reference ? "Rejet..." : "Rejeter la demande"}</Button></div>
        </form>}
      </Modal>
    </section>
  );
}

function WithdrawalIndicators({ summary }: { summary: AdminReferralWithdrawalSummary | null }) {
  return <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-5"><Indicator label="En attente" value={summary ? String(summary.requested_count) : "—"} /><Indicator label="En cours de traitement" value={summary ? String(summary.processing_count) : "—"} /><Indicator label="Rejetées" value={summary ? String(summary.rejected_count) : "—"} /><TotalsIndicator label="Total en attente" totals={summary?.pending_totals || []} /><TotalsIndicator label="Total payé" totals={summary?.paid_totals || []} /></section>;
}
function Indicator({ label, value }: { label: string; value: string }) { return <article className="rounded-lg border border-app-border bg-app-card p-4 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-app-muted">{label}</p><p className="mt-2 text-2xl font-bold text-app-text">{value}</p></article>; }
function TotalsIndicator({ label, totals }: { label: string; totals: { currency: string; amount: string }[] }) { return <article className="rounded-lg border border-app-border bg-app-card p-4 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wide text-app-muted">{label}</p><p className="mt-2 min-h-8 text-sm font-bold text-app-text">{totals.length ? totals.map((total) => formatAmount(total.amount, total.currency)).join(" · ") : "—"}</p></article>; }

function WithdrawalDetails({ withdrawal }: { withdrawal: AdminReferralWithdrawal }) {
  const destination = getDestination(withdrawal.destination_snapshot);
  return <div className="space-y-5 text-sm"><DetailGroup title="Informations utilisateur"><DetailRow label="Utilisateur" value={withdrawal.requester_email} /><DetailRow label="Identifiant" value={withdrawal.requester_reference} mono /><DetailRow label="Référence du retrait" value={withdrawal.reference} mono /></DetailGroup><DetailGroup title="Informations financières"><DetailRow label="Montant débité" value={formatAmount(withdrawal.total_reserved_amount, withdrawal.currency)} /><DetailRow label="Taux de frais" value={formatPercent(withdrawal.fee_rate)} /><DetailRow label="Montant des frais" value={formatAmount(withdrawal.fee_amount, withdrawal.currency)} /><DetailRow label="Montant net" value={formatAmount(netPayoutAmount(withdrawal), withdrawal.currency)} /><DetailRow label="Devise" value={withdrawal.currency} /></DetailGroup><DetailGroup title="Destination"><DetailRow label="Pays" value={destination.country || "Non renseigné"} /><DetailRow label="Opérateur" value={destination.operator || "Non renseigné"} /><DetailRow label="Numéro Mobile Money" value={maskPhoneNumber(destination.phoneNumber) || "Non renseigné"} mono /><DetailRow label="Bénéficiaire" value={destination.accountName || "Non renseigné"} /></DetailGroup><DetailGroup title="Suivi"><DetailRow label="Statut de la demande" value={statusLabels[withdrawal.status] || withdrawal.status} /><DetailRow label="Mode de traitement" value={payoutModeLabel(withdrawal)} /><DetailRow label="Statut fournisseur" value={payoutStatusLabels[withdrawal.payout_status] || withdrawal.payout_status || "Non renseigné"} /><DetailRow label="Référence opération Kisinet" value={withdrawal.payout_operation_reference || "Non renseignée"} mono /><DetailRow label="Référence fournisseur" value={withdrawal.provider_reference || "Non renseignée"} mono /><DetailRow label="Soumis au fournisseur" value={formatDate(withdrawal.payout_submitted_at)} /><DetailRow label="Date de création" value={formatDate(withdrawal.requested_at)} /><DetailRow label="Début du traitement" value={formatDate(withdrawal.processing_at)} /><DetailRow label="Date du transfert" value={withdrawal.transfer_date || formatDate(withdrawal.paid_at)} /><DetailRow label="Administrateur responsable" value={withdrawal.processed_by_email || withdrawal.processed_by_reference || "Non renseigné"} />{withdrawal.payout_last_error_code && <DetailRow label="Code de suivi MaishaPay" value={withdrawal.payout_last_error_code} mono />}{withdrawal.transfer_payment_method && <DetailRow label="Moyen utilisé" value={withdrawal.transfer_payment_method} />}{withdrawal.administrative_note && <DetailRow label="Note administrative" value={withdrawal.administrative_note} />}{withdrawal.rejection_reason && <DetailRow label="Motif du rejet" value={withdrawal.rejection_reason} />}</DetailGroup></div>;
}
function PaymentConfirmationSummary({ withdrawal }: { withdrawal: AdminReferralWithdrawal }) { const destination = getDestination(withdrawal.destination_snapshot); return <dl className="grid gap-2 rounded-md border border-app-border bg-app-surface p-3 text-sm sm:grid-cols-2"><DetailRow label="Référence" value={withdrawal.reference} mono /><DetailRow label="Bénéficiaire" value={destination.accountName || "Non renseigné"} /><DetailRow label="Opérateur" value={destination.operator || "Non renseigné"} /><DetailRow label="Numéro destinataire" value={maskPhoneNumber(destination.phoneNumber) || "Non renseigné"} mono /><DetailRow label="Montant net à transférer" value={formatAmount(netPayoutAmount(withdrawal), withdrawal.currency)} /><DetailRow label="Devise" value={withdrawal.currency} /></dl>; }
function DetailGroup({ children, title }: { children: React.ReactNode; title: string }) { return <section><h4 className="font-semibold text-app-text">{title}</h4><dl className="mt-2 space-y-2 rounded-md border border-app-border bg-app-surface p-3">{children}</dl></section>; }
function DetailRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) { return <div className="grid gap-1 sm:grid-cols-[180px_1fr]"><dt className="text-app-muted">{label}</dt><dd className={`break-words text-app-text ${mono ? "font-mono" : ""}`}>{value}</dd></div>; }
function FormField({ children, label }: { children: React.ReactNode; label: string }) { return <label className="block text-sm font-medium text-app-text">{label}<span className="mt-1 block">{children}</span></label>; }
function ActionButton({ disabled = false, label, onClick }: { disabled?: boolean; label: string; onClick: () => void }) { return <button type="button" disabled={disabled} onClick={onClick} className="rounded-md border border-app-border bg-app-surface px-2.5 py-1.5 text-xs font-semibold text-app-text transition hover:border-primary-200 hover:text-primary-700 disabled:cursor-not-allowed disabled:opacity-40">{label}</button>; }
function StatusBadge({ status }: { status: string }) { const tone = status === "PAID" ? "success" : status === "REJECTED" || status === "FAILED" ? "danger" : "default"; return <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${tone === "success" ? "bg-success-50 text-success-700" : tone === "danger" ? "bg-red-50 text-red-700" : "bg-primary-50 text-primary-700"}`}>{statusLabels[status] || status}</span>; }
function PayoutModeBadge({ withdrawal }: { withdrawal: AdminReferralWithdrawal }) { const maishapay = isMaishaPayPayout(withdrawal); return <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${maishapay ? "bg-primary-50 text-primary-700" : "bg-app-surface text-app-muted"}`}>{payoutModeLabel(withdrawal)}</span>; }
function PayoutStatusBadge({ status }: { status: string }) { if (!status) return <span className="text-app-muted">—</span>; const tone = status === "SUCCEEDED" ? "success" : status === "FAILED" ? "danger" : status === "UNKNOWN" ? "warning" : "default"; return <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${tone === "success" ? "bg-success-50 text-success-700" : tone === "danger" ? "bg-red-50 text-red-700" : tone === "warning" ? "bg-yellow-100 text-yellow-800" : "bg-primary-50 text-primary-700"}`}>{payoutStatusLabels[status] || status}</span>; }
function getDestination(destination: Record<string, unknown>) { const metadata = record(destination.metadata); return { country: text(destination.country) || text(metadata.country), operator: text(destination.operator) || text(destination.provider), phoneNumber: text(destination.phone_number) || text(destination.destination), accountName: text(destination.account_name) }; }
function record(value: unknown): Record<string, unknown> { return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {}; }
function text(value: unknown): string { return value === undefined || value === null ? "" : String(value); }
function netPayoutAmount(withdrawal: AdminReferralWithdrawal): string { return withdrawal.net_payout_amount || withdrawal.amount; }
function formatDate(value: string | null): string { if (!value) return "Non renseignée"; const date = new Date(value); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date); }
function maskPhoneNumber(phoneNumber: string): string { const normalized = phoneNumber.trim(); if (!normalized) return ""; const suffix = normalized.slice(-4); return normalized.length <= 4 ? "••••" : `••••${suffix}`; }
function isMaishaPayPayout(withdrawal: AdminReferralWithdrawal): boolean { return withdrawal.payout_mode === "AUTOMATIC" || Boolean(withdrawal.payout_status) || Boolean(withdrawal.payout_operation_reference); }
function payoutModeLabel(withdrawal: AdminReferralWithdrawal): string { return isMaishaPayPayout(withdrawal) ? "MaishaPay" : "Manuel"; }
function hasUncertainMaishaPayPayout(withdrawal: AdminReferralWithdrawal): boolean { return ["NOT_STARTED", "SUBMITTING", "PENDING", "UNKNOWN"].includes(withdrawal.payout_status); }
function describeMaishaPayActionError(errorMessage: string): string { return errorMessage.includes("Impossible de contacter le serveur") ? errorMessage : "Le traitement MaishaPay est actuellement indisponible ou incomplet. La demande n'a pas été modifiée ; le traitement manuel reste disponible si elle est admissible."; }
