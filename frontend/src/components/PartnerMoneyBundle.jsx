import React, { useMemo, useState } from 'react';
import {
  Wallet,
  ShieldCheck,
  Coins,
  CalendarClock,
  CreditCard,
  Umbrella,
  Sparkles,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  ArrowRight,
  Volume2,
  FileText,
} from 'lucide-react';

const GOLD_RATE_PER_GRAM = 7650;

export default function PartnerMoneyBundle({
  apiBase,
  language = 'hi',
  currentUser,
  ticketsList = [],
  onSpeak,
  onOpenVoice,
  onOpenTrustGrievance,
}) {
  const [bundleTab, setBundleTab] = useState('autosplit'); // 'autosplit' | 'credit' | 'kavach' | 'gold'

  // Core 4-pillar balances (Payments, Credit, Insurance, Savings)
  const [spendableCash, setSpendableCash] = useState(1840);
  const [emiReserve, setEmiReserve] = useState(620);
  const [goldRupees, setGoldRupees] = useState(1450);
  const [goldSweepPct, setGoldSweepPct] = useState(10);
  const [kavachOnDuty, setKavachOnDuty] = useState(true);

  const [creditLimit] = useState(12000);
  const [creditUsed, setCreditUsed] = useState(3000);
  const [emiGracePaused, setEmiGracePaused] = useState(false);

  const [payoutInput, setPayoutInput] = useState('1200');
  const [splitting, setSplitting] = useState(false);
  const [notice, setNotice] = useState('');

  const [lastSplit, setLastSplit] = useState({
    payout_amount: 1200,
    spendable_cash: 927,
    emi_reserve: 144,
    gold_sweep: 120,
    kavach_fee: 9,
  });

  const availableCredit = Math.max(0, creditLimit - creditUsed);
  const goldGrams = (goldRupees / GOLD_RATE_PER_GRAM).toFixed(3);

  const graceDateLabel = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + (emiGracePaused ? 7 : 1));
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }, [emiGracePaused]);

  const speakNotice = (text) => {
    if (typeof onSpeak === 'function' && text) {
      onSpeak(text, language);
    }
  };

  const handleSplitPayout = async (amountVal) => {
    const numericPayout = Number(amountVal) || 1200;
    if (numericPayout < 50) {
      setNotice('Enter a payout of at least ₹50 to simulate a split.');
      return;
    }

    setSplitting(true);
    setNotice('');

    try {
      const res = await fetch(`${apiBase}/api/partner/split-payout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payout_amount: numericPayout,
          kavach_active: kavachOnDuty,
          gold_sweep_pct: goldSweepPct,
          emi_paused: emiGracePaused,
          language,
        }),
      });

      if (!res.ok) throw new Error('Backend split unavailable');
      const data = await res.json();

      setLastSplit(data);
      setSpendableCash((p) => p + Number(data.spendable_cash || 0));
      setEmiReserve((p) => p + Number(data.emi_reserve || 0));
      setGoldRupees((p) => p + Number(data.gold_sweep || 0));

      const msg = `Split ₹${data.payout_amount}: Cash ₹${data.spendable_cash}, EMI ₹${data.emi_reserve}, Gold ₹${data.gold_sweep}, Kavach ₹${data.kavach_fee}.`;
      setNotice(msg);
      speakNotice(data.spoken_text || msg);
    } catch {
      // Deterministic local fallback when /api/partner/split-payout is not yet added
      const kavachFee = kavachOnDuty ? Math.max(1, Math.round(numericPayout * 0.0075)) : 0;
      const goldSweep = Math.round((numericPayout * goldSweepPct) / 100);
      const emiDelta = emiGracePaused ? 0 : Math.round(numericPayout * 0.12);
      const cashDelta = Math.max(0, numericPayout - kavachFee - goldSweep - emiDelta);

      const receipt = {
        payout_amount: numericPayout,
        spendable_cash: cashDelta,
        emi_reserve: emiDelta,
        gold_sweep: goldSweep,
        kavach_fee: kavachFee,
      };

      setLastSplit(receipt);
      setSpendableCash((p) => p + cashDelta);
      setEmiReserve((p) => p + emiDelta);
      setGoldRupees((p) => p + goldSweep);
      setNotice(
        `Local split for ₹${numericPayout}: Cash ₹${cashDelta}, EMI ₹${emiDelta}, Gold ₹${goldSweep}, Kavach ₹${kavachFee}.`
      );
    } finally {
      setSplitting(false);
    }
  };

  const handleDrawCredit = (amt) => {
    const draw = Math.min(availableCredit, amt);
    if (draw <= 0) {
      setNotice('Credit line is fully utilized.');
      return;
    }
    setCreditUsed((u) => u + draw);
    setSpendableCash((c) => c + draw);
    setNotice(`Drew ₹${draw.toLocaleString('en-IN')} from Partner Credit Line into Spendable Cash.`);
  };

  const handleRepayCreditFromReserve = () => {
    const repay = Math.min(emiReserve, creditUsed);
    if (repay <= 0) {
      setNotice('No EMI reserve or outstanding credit to settle.');
      return;
    }
    setEmiReserve((r) => r - repay);
    setCreditUsed((u) => u - repay);
    setNotice(`Settled ₹${repay.toLocaleString('en-IN')} of Partner Credit from EMI Reserve.`);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F5F7FA]">
      {/* Segment Header */}
      <div className="bg-gradient-to-r from-[#002970] to-[#0042A6] text-white rounded-2xl p-4 shadow-sm space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-sky-100">
              Gig &amp; Micro-Merchant Bundle
            </span>
            <h3 className="text-base font-extrabold mt-1.5">Partner Money &amp; Kavach</h3>
            <p className="text-[11px] text-sky-100">
              {currentUser?.name || 'Partner'} • {ticketsList.length} active trust tickets
            </p>
          </div>
          <Wallet className="w-7 h-7 text-[#00BAF2] shrink-0" />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-center">
          <div className="bg-white/10 rounded-xl p-2">
            <div className="text-[10px] text-sky-200">Spendable</div>
            <div className="text-sm font-extrabold">₹{spendableCash.toLocaleString('en-IN')}</div>
          </div>
          <div className="bg-white/10 rounded-xl p-2">
            <div className="text-[10px] text-sky-200">EMI Reserve</div>
            <div className="text-sm font-extrabold">₹{emiReserve.toLocaleString('en-IN')}</div>
          </div>
          <div className="bg-white/10 rounded-xl p-2">
            <div className="text-[10px] text-sky-200">Digital Gold</div>
            <div className="text-sm font-extrabold">₹{goldRupees.toLocaleString('en-IN')}</div>
            <div className="text-[9px] text-sky-200">{goldGrams} g</div>
          </div>
        </div>
      </div>

      {/* 4-Pillar Sub-Tabs */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-200/70 p-1 rounded-xl text-[10px] font-extrabold">
        {[
          { id: 'autosplit', label: 'Auto-Split' },
          { id: 'credit', label: 'Credit' },
          { id: 'kavach', label: 'Kavach' },
          { id: 'gold', label: 'Gold' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setBundleTab(t.id)}
            className={`py-1.5 rounded-lg transition cursor-pointer ${
              bundleTab === t.id ? 'bg-white text-[#002970] shadow-2xs' : 'text-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-900 flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => speakNotice(notice)}
            className="text-[#002970] shrink-0 cursor-pointer"
            title="Read aloud"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* PILLAR 1: PAYMENTS AUTO-SPLIT */}
      {bundleTab === 'autosplit' && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-[#002970]">Daily Payout Auto-Split</h4>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Zero Manual Math
            </span>
          </div>

          <div className="flex gap-2">
            <input
              type="number"
              min="50"
              value={payoutInput}
              onChange={(e) => setPayoutInput(e.target.value)}
              className="w-28 px-3 py-2 rounded-xl border border-slate-200 text-sm font-extrabold text-slate-900"
            />
            <button
              type="button"
              disabled={splitting}
              onClick={() => handleSplitPayout(payoutInput)}
              className="flex-1 py-2 rounded-xl bg-[#00BAF2] hover:bg-[#00a6d9] disabled:bg-slate-300 text-white text-xs font-extrabold cursor-pointer"
            >
              {splitting ? 'Splitting...' : 'Simulate Payout Split'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div>Cash: <strong className="text-slate-900">₹{lastSplit.spendable_cash}</strong></div>
            <div>EMI Reserve: <strong className="text-[#002970]">₹{lastSplit.emi_reserve}</strong></div>
            <div>Gold Sweep: <strong className="text-amber-700">₹{lastSplit.gold_sweep}</strong></div>
            <div>Kavach Fee: <strong className="text-emerald-700">₹{lastSplit.kavach_fee}</strong></div>
          </div>

          <button
            type="button"
            onClick={onOpenVoice}
            className="w-full py-2.5 rounded-xl bg-[#002970] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#00BAF2]" />
            Ask Voice RAG About Payouts &amp; Claims
          </button>
        </div>
      )}

      {/* PILLAR 2: FLEXIBLE CREDIT & EMI GRACE */}
      {bundleTab === 'credit' && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-[#002970]" />
              <h4 className="text-xs font-extrabold text-[#002970]">Partner Credit &amp; Flexi-EMI</h4>
            </div>
            <span className="text-[10px] font-bold text-slate-500">
              ₹{availableCredit.toLocaleString('en-IN')} / ₹{creditLimit.toLocaleString('en-IN')} left
            </span>
          </div>

          <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-2">
            <div className="text-[11px]">
              <div className="font-extrabold text-[#002970] flex items-center gap-1">
                <CalendarClock className="w-3.5 h-3.5 text-[#00BAF2]" />
                EMI Grace Pause: {emiGracePaused ? 'ACTIVE (7-Day)' : 'OFF'}
              </div>
              <div className="text-slate-600 mt-0.5">Next due date: {graceDateLabel} • ₹0 penalty</div>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !emiGracePaused;
                setEmiGracePaused(next);
                setNotice(next ? 'EMI auto-debit paused for 7 days.' : 'EMI auto-debit resumed.');
              }}
              className="px-3 py-1.5 rounded-lg bg-[#002970] text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {emiGracePaused ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
              {emiGracePaused ? 'Resume' : 'Pause 7d'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDrawCredit(1500)}
              className="py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              Draw ₹1,500 Fuel/Cash
            </button>
            <button
              type="button"
              onClick={handleRepayCreditFromReserve}
              className="py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Settle from Reserve
            </button>
          </div>
        </div>
      )}

      {/* PILLAR 3: KAVACH SACHET INSURANCE */}
      {bundleTab === 'kavach' && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Umbrella className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-extrabold text-[#002970]">Kavach Shift &amp; Fraud Shield</h4>
            </div>
            <button
              type="button"
              onClick={() => {
                const next = !kavachOnDuty;
                setKavachOnDuty(next);
                setNotice(next ? 'Kavach On-Duty shield enabled.' : 'Kavach On-Duty shield paused.');
              }}
              className={`px-3 py-1 rounded-full text-[10px] font-extrabold cursor-pointer ${
                kavachOnDuty ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {kavachOnDuty ? 'ON DUTY' : 'PAUSED'}
            </button>
          </div>

          <ul className="text-[11px] text-slate-700 space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              Active-shift accident &amp; weather disruption cover
            </li>
            <li className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00BAF2] shrink-0" />
              Fake QR / spoofed receipt dispute assistance
            </li>
          </ul>

          <button
            type="button"
            onClick={() =>
              onOpenTrustGrievance?.({
                type: 'STUCK_DEBIT',
                utr: '',
                amount: '1200',
                payee: currentUser?.upiId || 'partner@paytm',
                note: 'Kavach shift payout / settlement claim.',
              })
            }
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#002970] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" /> File Kavach Claim in Grievance <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* PILLAR 4: MICRO-SAVINGS (PAYTM GOLD SWEEP) */}
      {bundleTab === 'gold' && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-extrabold text-[#002970]">Auto-Sweep Digital Gold</h4>
            </div>
            <span className="text-xs font-extrabold text-amber-700">{goldSweepPct}% / payout</span>
          </div>

          <input
            type="range"
            min={0}
            max={30}
            value={goldSweepPct}
            onChange={(e) => setGoldSweepPct(Number(e.target.value))}
            className="w-full accent-[#00BAF2]"
          />

          <p className="text-[11px] text-slate-600">
            Current vault: <strong>₹{goldRupees.toLocaleString('en-IN')}</strong> ({goldGrams} g @ ₹{GOLD_RATE_PER_GRAM}/g).
          </p>
        </div>
      )}
    </div>
  );
}