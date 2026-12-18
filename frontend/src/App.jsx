import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  User,
  Globe,
  Lock,
  ArrowLeft,
  CheckCircle2,
  IndianRupee,
  MapPin,
  QrCode,
  FileText,
  Volume2,
  VolumeX,
  AlertTriangle,
  Store,
  LogOut,
  Mic,
  MicOff,
  Wallet,
  ChevronRight,
  Edit3,
  Save,
  BadgeCheck,
  Clock,
  Send,
  KeyRound,
  MessageSquare,
  Link2,
  Activity,
  ArrowRight,
  Search,
  Camera,
  Receipt,
  ScanLine,
  Upload,
  Copy,
  PhoneForwarded,
  RefreshCw,
  PlusCircle,
  CalendarClock,
  Umbrella,
  Coins,
  CreditCard,
  PauseCircle,
  PlayCircle,
  Sparkles,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const DIAL_CODES = {
  AF: '+93', AX: '+358', AL: '+355', DZ: '+213', AS: '+1-684', AD: '+376',
  AO: '+244', AI: '+1-264', AQ: '+672', AG: '+1-268', AR: '+54', AM: '+374',
  AW: '+297', AU: '+61', AT: '+43', AZ: '+994', BS: '+1-242', BH: '+973',
  BD: '+880', BB: '+1-246', BY: '+375', BE: '+32', BZ: '+501', BJ: '+229',
  BM: '+1-441', BT: '+975', BO: '+591', BA: '+387', BW: '+267', BR: '+55',
  IO: '+246', VG: '+1-284', BN: '+673', BG: '+359', BF: '+226', BI: '+257',
  KH: '+855', CM: '+237', CA: '+1', CV: '+238', BQ: '+599', KY: '+1-345',
  CF: '+236', TD: '+235', CL: '+56', CN: '+86', CX: '+61', CC: '+61',
  CO: '+57', KM: '+269', CG: '+242', CD: '+243', CK: '+682', CR: '+506',
  CI: '+225', HR: '+385', CU: '+53', CW: '+599', CY: '+357', CZ: '+420',
  DK: '+45', DJ: '+253', DM: '+1-767', DO: '+1-809', EC: '+593', EG: '+20',
  SV: '+503', GQ: '+240', ER: '+291', EE: '+372', SZ: '+268', ET: '+251',
  FK: '+500', FO: '+298', FJ: '+679', FI: '+358', FR: '+33', GF: '+594',
  PF: '+689', GA: '+241', GM: '+220', GE: '+995', DE: '+49', GH: '+233',
  GI: '+350', GR: '+30', GL: '+299', GD: '+1-473', GP: '+590', GU: '+1-671',
  GT: '+502', GG: '+44', GN: '+224', GW: '+245', GY: '+592', HT: '+509',
  HN: '+504', HK: '+852', HU: '+36', IS: '+354', IN: '+91', ID: '+62',
  IR: '+98', IQ: '+964', IE: '+353', IM: '+44', IL: '+972', IT: '+39',
  JM: '+1-876', JP: '+81', JE: '+44', JO: '+962', KZ: '+7', KE: '+254',
  KI: '+686', XK: '+383', KW: '+965', KG: '+996', LA: '+856', LV: '+371',
  LB: '+961', LS: '+266', LR: '+231', LY: '+218', LI: '+423', LT: '+370',
  LU: '+352', MO: '+853', MG: '+261', MW: '+265', MY: '+60', MV: '+960',
  ML: '+223', MT: '+356', MH: '+692', MQ: '+596', MR: '+222', MU: '+230',
  YT: '+262', MX: '+52', FM: '+691', MD: '+373', MC: '+377', MN: '+976',
  ME: '+382', MS: '+1-664', MA: '+212', MZ: '+258', MM: '+95', NA: '+264',
  NR: '+674', NP: '+977', NL: '+31', NC: '+687', NZ: '+64', NI: '+505',
  NE: '+227', NG: '+234', NU: '+683', NF: '+672', KP: '+850', MK: '+389',
  MP: '+1-670', NO: '+47', OM: '+968', PK: '+92', PW: '+680', PS: '+970',
  PA: '+507', PG: '+675', PY: '+595', PE: '+51', PH: '+63', PN: '+64',
  PL: '+48', PT: '+351', PR: '+1-787', QA: '+974', RE: '+262', RO: '+40',
  RU: '+7', RW: '+250', WS: '+685', SM: '+378', ST: '+239', SA: '+966',
  SN: '+221', RS: '+381', SC: '+248', SL: '+232', SG: '+65', SX: '+1-721',
  SK: '+421', SI: '+386', SB: '+677', SO: '+252', ZA: '+27', KR: '+82',
  SS: '+211', ES: '+34', LK: '+94', BL: '+590', SH: '+290', KN: '+1-869',
  LC: '+1-758', MF: '+590', PM: '+508', VC: '+1-784', SD: '+249', SR: '+597',
  SJ: '+47', SE: '+46', CH: '+41', SY: '+963', TW: '+886', TJ: '+992',
  TZ: '+255', TH: '+66', TL: '+670', TG: '+228', TK: '+690', TO: '+676',
  TT: '+1-868', TN: '+216', TR: '+90', TM: '+993', TC: '+1-649', TV: '+688',
  UM: '+1', VI: '+1-340', UG: '+256', UA: '+380', AE: '+971', GB: '+44',
  US: '+1', UY: '+598', UZ: '+998', VU: '+678', VA: '+379', VE: '+58',
  VN: '+84', WF: '+681', EH: '+212', YE: '+967', ZM: '+260', ZW: '+263',
};

const STATES_BY_COUNTRY = {
  IN: [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
    'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh',
    'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
    'Ladakh', 'Lakshadweep', 'Puducherry',
  ],
  AF: ['Kabul', 'Kandahar', 'Herat', 'Balkh', 'Nangarhar', 'Kunduz', 'Baghlan'],
  US: ['California', 'New York', 'Texas', 'Florida', 'Illinois', 'Washington', 'New Jersey', 'Massachusetts'],
  GB: ['England', 'Scotland', 'Wales', 'Northern Ireland'],
  AE: ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Fujairah', 'Ras Al Khaimah', 'Umm Al Quwain'],
  SG: ['Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region'],
  AU: ['New South Wales', 'Victoria', 'Queensland', 'Western Australia', 'South Australia'],
  CA: ['Ontario', 'British Columbia', 'Quebec', 'Alberta', 'Manitoba'],
};

const INITIAL_PAYEES = [
  {
    id: 'kirana',
    name: 'Balaji Kirana',
    subtitle: 'Soundbox Shop',
    upiId: 'shree-balaji-kirana@paytm',
    defaultAmount: '240',
    isKnownContact: false,
    isMerchant: true,
    isPendingCollect: false,
  },
  {
    id: 'rahul',
    name: 'Rahul Sharma',
    subtitle: 'Saved Contact',
    upiId: 'rahul.sharma@okicici',
    defaultAmount: '1200',
    isKnownContact: true,
    isMerchant: false,
    isPendingCollect: false,
  },
  {
    id: 'refund_req',
    name: 'Refund Desk',
    subtitle: 'Collect ₹4,999',
    upiId: 'refund-helpdesk99@okaxis',
    defaultAmount: '4999',
    isKnownContact: false,
    isMerchant: false,
    isPendingCollect: true,
  },
];

const VOICE_SUGGESTIONS = {
  hi: [
    'Mera ₹1,200 payment atak gaya hai',
    'Mere saath ₹4,999 ka scam ho gaya',
    'Shift late ho gayi, EMI date extend karni hai',
    'UPI PIN aur RBI T+1 rule kya hai?',
  ],
  kn: [
    'Nanna ₹1,200 payment stuck aagide',
    'Nange ₹4,999 scam aagide',
    'EMI date 7 dina extend maadi',
    'RBI T+1 refund rule enu?',
  ],
  en: [
    'My ₹1,200 UPI payment is stuck',
    'I got scammed for ₹4,999',
    'Extend my EMI due date by 7 days',
    'How do RBI T+1 rules and Paytm protect me?',
  ],
};

const GOLD_RATE_PER_GRAM = 7650;

function getAllCountries() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const displayNames =
    typeof Intl !== 'undefined' && Intl.DisplayNames
      ? new Intl.DisplayNames(['en'], { type: 'region' })
      : null;

  const list = [];
  for (let i = 0; i < letters.length; i++) {
    for (let j = 0; j < letters.length; j++) {
      const code = letters[i] + letters[j];
      if (!DIAL_CODES[code]) continue;
      const name = displayNames ? displayNames.of(code) : code;
      if (name && name !== code && !name.includes('Unknown')) {
        list.push({ code, name, dialCode: DIAL_CODES[code] });
      }
    }
  }

  list.sort((a, b) => a.name.localeCompare(b.name));
  const indiaIndex = list.findIndex((c) => c.code === 'IN');
  if (indiaIndex > -1) {
    const [india] = list.splice(indiaIndex, 1);
    list.unshift(india);
  }
  return list;
}

function PartnerMoneyBundle({
  apiBase,
  language,
  currentUser,
  ticketsList,
  onSpeak,
  onOpenVoice,
  onOpenTrustGrievance,
}) {
  const [bundleTab, setBundleTab] = useState('autosplit');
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

  const handleSimulateDailyPayout = async (amountVal) => {
    const numericPayout = Math.max(50, Number(amountVal) || 1200);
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
      if (!res.ok) throw new Error('Split endpoint failed');
      const data = await res.json();

      setLastSplit(data);
      setSpendableCash((p) => p + Number(data.spendable_cash || 0));
      setEmiReserve((p) => p + Number(data.emi_reserve || 0));
      setGoldRupees((p) => p + Number(data.gold_sweep || 0));

      const msg = `Split ₹${data.payout_amount}: Cash ₹${data.spendable_cash}, EMI ₹${data.emi_reserve}, Gold ₹${data.gold_sweep}, Kavach ₹${data.kavach_fee}.`;
      setNotice(msg);
      onSpeak?.(data.spoken_text || msg, language);
    } catch {
      const kavachFee = kavachOnDuty ? 9 : 0;
      const emiDelta = emiGracePaused ? 0 : Math.round(numericPayout * 0.12);
      const goldSweep = Math.max(5, Math.round((numericPayout * Math.max(5, Math.min(25, goldSweepPct))) / 100));
      const cashDelta = Math.max(0, numericPayout - kavachFee - emiDelta - goldSweep);

      setLastSplit({
        payout_amount: numericPayout,
        spendable_cash: cashDelta,
        emi_reserve: emiDelta,
        gold_sweep: goldSweep,
        kavach_fee: kavachFee,
      });
      setSpendableCash((p) => p + cashDelta);
      setEmiReserve((p) => p + emiDelta);
      setGoldRupees((p) => p + goldSweep);
      setNotice(`Local split for ₹${numericPayout}: Cash ₹${cashDelta}, EMI ₹${emiDelta}, Gold ₹${goldSweep}, Kavach ₹${kavachFee}.`);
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
            onClick={() => onSpeak?.(notice, language)}
            className="text-[#002970] shrink-0 cursor-pointer"
            title="Read aloud"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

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
              onClick={() => handleSimulateDailyPayout(payoutInput)}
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
              Active-shift accident &amp; weather disruption cover (₹1,00,000)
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

      {bundleTab === 'gold' && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-extrabold text-[#002970]">Auto-Sweep 24K Gold Gullak</h4>
            </div>
            <span className="text-xs font-extrabold text-amber-700">{goldSweepPct}% / payout</span>
          </div>

          <input
            type="range"
            min={5}
            max={25}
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

export default function App() {
  const countries = useMemo(() => getAllCountries(), []);
  const audioRef = useRef(null);
  const speechSeqRef = useRef(0);
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);
  const sendAssistantRef = useRef(null);

  const [view, setView] = useState('opening');
  const [authTab, setAuthTab] = useState('register');
  const [homeSection, setHomeSection] = useState('hub');
  const [trustTab, setTrustTab] = useState('shield');

  const [fullName, setFullName] = useState('');
  const [countryCode, setCountryCode] = useState('IN');
  const [stateName, setStateName] = useState('Karnataka');
  const [mobile, setMobile] = useState('');
  const [language, setLanguage] = useState('hi');
  const [safeLimit, setSafeLimit] = useState('5000');
  const [pin, setPin] = useState('');
  const [consentChecked, setConsentChecked] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successNotice, setSuccessNotice] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [isMobileVerified, setIsMobileVerified] = useState(false);
  const [verifiedCarrier, setVerifiedCarrier] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [smsPreviewCode, setSmsPreviewCode] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCountryCode, setEditCountryCode] = useState('IN');
  const [editState, setEditState] = useState('');
  const [editLanguage, setEditLanguage] = useState('hi');
  const [editSafeLimit, setEditSafeLimit] = useState('5000');
  const [editPin, setEditPin] = useState('');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  const [tab1Mode, setTab1Mode] = useState('pay');
  const [recentPayees, setRecentPayees] = useState(INITIAL_PAYEES);
  const [payeeUpi, setPayeeUpi] = useState('');
  const [payeeLabel, setPayeeLabel] = useState('');
  const [trustPassport, setTrustPassport] = useState(null);
  const [payAmount, setPayAmount] = useState('');
  const [isKnownContact, setIsKnownContact] = useState(false);
  const [isCollectRequest, setIsCollectRequest] = useState(false);
  const [checkingRisk, setCheckingRisk] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [shieldVerdict, setShieldVerdict] = useState(null);
  const [overrideAllowed, setOverrideAllowed] = useState(false);
  const [upiPinInput, setUpiPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [settlementReceipt, setSettlementReceipt] = useState(null);
  const [simulateBankDelay, setSimulateBankDelay] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [smsInput, setSmsInput] = useState('');
  const [smsResult, setSmsResult] = useState(null);
  const [checkingSms, setCheckingSms] = useState(false);

  const [tab2Mode, setTab2Mode] = useState('qr');
  const [qrFile, setQrFile] = useState(null);
  const [qrPreview, setQrPreview] = useState(null);
  const [qrLinkInput, setQrLinkInput] = useState('');
  const [qrScanResult, setQrScanResult] = useState(null);
  const [qrError, setQrError] = useState('');
  const [scanningQr, setScanningQr] = useState(false);

  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [utrInput, setUtrInput] = useState('');
  const [claimedAmountInput, setClaimedAmountInput] = useState('');
  const [receiptResult, setReceiptResult] = useState(null);
  const [receiptError, setReceiptError] = useState('');
  const [verifyingReceipt, setVerifyingReceipt] = useState(false);

  const [grievanceDraft, setGrievanceDraft] = useState(null);
  const [grvType, setGrvType] = useState('STUCK_DEBIT');
  const [grvUtr, setGrvUtr] = useState('');
  const [grvAmount, setGrvAmount] = useState('');
  const [grvPayee, setGrvPayee] = useState('');
  const [grvDesc, setGrvDesc] = useState('');
  const [filingGrievance, setFilingGrievance] = useState(false);
  const [grievanceError, setGrievanceError] = useState('');
  const [ticketsList, setTicketsList] = useState([]);
  const [activeTicketId, setActiveTicketId] = useState(null);
  const [copied1930, setCopied1930] = useState(false);

  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [pendingChatIntent, setPendingChatIntent] = useState(null);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [autoVoiceReply, setAutoVoiceReply] = useState(true);
  const [micNotice, setMicNotice] = useState('');

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  useEffect(() => {
    if (!grievanceDraft) return;
    setGrvType(grievanceDraft.type || 'STUCK_DEBIT');
    setGrvUtr(grievanceDraft.utr || '');
    setGrvAmount(grievanceDraft.amount || '');
    setGrvPayee(grievanceDraft.payee || '');
    setGrvDesc(grievanceDraft.note || '');
    setGrievanceError('');
    setActiveTicketId(null);
  }, [grievanceDraft]);

  useEffect(() => {
    const trimmed = payeeUpi.trim();
    if (trimmed.length < 5) {
      setTrustPassport(null);
      return;
    }

    const alreadyKnown =
      isKnownContact ||
      recentPayees.some((p) => p.upiId.toLowerCase() === trimmed.toLowerCase() && p.isKnownContact);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/trust/passport?query=${encodeURIComponent(trimmed)}&known=${alreadyKnown}`
        );
        if (res.ok) {
          const data = await res.json();
          setTrustPassport(data);
        }
      } catch {
        setTrustPassport(null);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [payeeUpi, isKnownContact, recentPayees]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isSendingChat]);

  const selectedCountry = useMemo(
    () => countries.find((c) => c.code === countryCode) || { code: 'IN', name: 'India', dialCode: '+91' },
    [countries, countryCode]
  );

  const editSelectedCountry = useMemo(
    () => countries.find((c) => c.code === editCountryCode) || { code: 'IN', name: 'India', dialCode: '+91' },
    [countries, editCountryCode]
  );

  const availableStates = STATES_BY_COUNTRY[countryCode] || [];
  const editAvailableStates = STATES_BY_COUNTRY[editCountryCode] || [];

  const activeTicket = useMemo(
    () => ticketsList.find((t) => t.ticket_id === activeTicketId) || null,
    [ticketsList, activeTicketId]
  );

  const resetOtpVerification = () => {
    setOtpSent(false);
    setOtpInput('');
    setIsMobileVerified(false);
    setVerifiedCarrier('');
    setSmsPreviewCode('');
    setResendTimer(0);
  };

  const handleCountryChange = (newCode) => {
    setCountryCode(newCode);
    const nextStates = STATES_BY_COUNTRY[newCode];
    setStateName(nextStates && nextStates.length > 0 ? nextStates[0] : '');
    resetOtpVerification();
    setErrorMsg('');
  };

  const handleEditCountryChange = (newCode) => {
    setEditCountryCode(newCode);
    const nextStates = STATES_BY_COUNTRY[newCode];
    setEditState(nextStates && nextStates.length > 0 ? nextStates[0] : '');
  };

  const openAuthScreen = (tab) => {
    setErrorMsg('');
    setSuccessNotice('');
    setAuthTab(tab);
    setView('auth');
  };

   const stopSpeaking = () => {
    speechSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      if (audioRef.current.dataset.blobUrl) {
        URL.revokeObjectURL(audioRef.current.dataset.blobUrl);
      }
      audioRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakAlert = async (text, langCode = language) => {
    if (!text) return;

    stopSpeaking();
    const seq = speechSeqRef.current;
    setIsSpeaking(true);

    try {
      const res = await fetch(`${API_BASE}/api/trust/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: langCode }),
      });

      if (seq !== speechSeqRef.current) return;

      if (res.ok) {
        const blob = await res.blob();
        if (seq !== speechSeqRef.current) return;

        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.dataset.blobUrl = url;
        audioRef.current = audio;

        audio.onended = () => {
          if (seq !== speechSeqRef.current) return;
          URL.revokeObjectURL(url);
          audioRef.current = null;
          setIsSpeaking(false);
        };
        audio.onerror = () => {
          if (seq !== speechSeqRef.current) return;
          URL.revokeObjectURL(url);
          audioRef.current = null;
          setIsSpeaking(false);
        };

        await audio.play();
        return;
      }
    } catch {
      if (seq !== speechSeqRef.current) return;
    }

    if (seq !== speechSeqRef.current) return;

    if (window.speechSynthesis) {
      const cleanSpeech = text.replace(/(\d{10,12})/g, (d) => d.split('').join(' '));
      const utter = new SpeechSynthesisUtterance(cleanSpeech);
      utter.lang = langCode === 'hi' ? 'hi-IN' : langCode === 'kn' ? 'kn-IN' : 'en-IN';
      utter.rate = 0.88;
      utter.onend = () => {
        if (seq === speechSeqRef.current) setIsSpeaking(false);
      };
      utter.onerror = () => {
        if (seq === speechSeqRef.current) setIsSpeaking(false);
      };
      window.speechSynthesis.speak(utter);
    } else {
      setIsSpeaking(false);
    }
  };
  const handleSendOtp = async () => {
    setErrorMsg('');
    setSuccessNotice('');
    if (!mobile.trim()) {
      setErrorMsg('Please enter your mobile number first.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country_code: selectedCountry.code,
          dial_code: selectedCountry.dialCode,
          mobile: mobile.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.detail || 'Invalid mobile number.');
        resetOtpVerification();
        return;
      }

      setOtpSent(true);
      setOtpInput('');
      setVerifiedCarrier(data.carrier || 'Verified Network');
      setSmsPreviewCode(data.demo_sms_preview || '');
      setResendTimer(30);
    } catch {
      setErrorMsg('Start the Python backend on port 8000 (uvicorn main:app --reload) to verify mobile numbers.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setErrorMsg('');
    if (!/^\d{6}$/.test(otpInput.trim())) {
      setErrorMsg('Enter the 6-digit OTP sent to your mobile number.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dial_code: selectedCountry.dialCode,
          mobile: mobile.trim(),
          otp: otpInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.detail || 'OTP verification failed.');
        return;
      }

      setIsMobileVerified(true);
      setOtpSent(false);
      setSmsPreviewCode('');
      setVerifiedCarrier(data.carrier || verifiedCarrier);
      setErrorMsg('');
    } catch {
      setErrorMsg('Unable to reach verification server on port 8000.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!stateName.trim()) {
      setErrorMsg('Please select or enter your state.');
      return;
    }
    if (!isMobileVerified) {
      setErrorMsg('Please verify your real mobile number with OTP before creating an account.');
      return;
    }
    if (!/^\d{4}$/.test(pin.trim())) {
      setErrorMsg('Please set a 4-digit security PIN.');
      return;
    }
    if (!consentChecked) {
      setErrorMsg('Please enable Real-Time Scam & Safety Protection to continue.');
      return;
    }

    const userProfile = {
      name: fullName.trim(),
      country: selectedCountry.name,
      countryCode: selectedCountry.code,
      dialCode: selectedCountry.dialCode,
      state: stateName.trim(),
      mobile: mobile.trim(),
      fullPhone: `${selectedCountry.dialCode} ${mobile.trim()}`,
      carrier: verifiedCarrier || 'Verified Carrier',
      otpVerified: true,
      upiId: `${mobile.trim()}@paytm`,
      language,
      safeLimit: Number(safeLimit),
      pin: pin.trim(),
    };

    localStorage.setItem('paytm_trust_user', JSON.stringify(userProfile));
    setErrorMsg('');
    setPin('');
    setSuccessNotice('Mobile verified & account created. Please login with your registered mobile number and PIN.');
    setAuthTab('login');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!/^\d{7,12}$/.test(mobile.trim())) {
      setErrorMsg('Please enter your registered mobile number.');
      return;
    }
    if (!/^\d{4}$/.test(pin.trim())) {
      setErrorMsg('Please enter your 4-digit security PIN.');
      return;
    }

    const saved = localStorage.getItem('paytm_trust_user');
    if (!saved) {
      setErrorMsg('No verified account found for this number. Please register and verify your mobile number first.');
      return;
    }

    const parsed = JSON.parse(saved);
    if (parsed.mobile !== mobile.trim()) {
      setErrorMsg('Mobile number not registered. Please register and verify your mobile via OTP.');
      return;
    }
    if (parsed.pin !== pin.trim()) {
      setErrorMsg('Incorrect 4-digit security PIN. Please try again.');
      return;
    }

    setCurrentUser(parsed);
    setLanguage(parsed.language || 'hi');
    setErrorMsg('');
    setSuccessNotice('');
    setHomeSection('hub');
    setView('home');
  };

  const openProfileView = () => {
    if (!currentUser) return;
    setEditName(currentUser.name);
    setEditCountryCode(currentUser.countryCode || 'IN');
    setEditState(currentUser.state || '');
    setEditLanguage(currentUser.language || language);
    setEditSafeLimit(String(currentUser.safeLimit || 5000));
    setEditPin(currentUser.pin || '');
    setProfileSavedMsg('');
    setIsEditingProfile(false);
    setView('profile');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editName.trim() || !editState.trim() || !/^\d{4}$/.test(editPin.trim())) {
      return;
    }

    const updatedUser = {
      ...currentUser,
      name: editName.trim(),
      country: editSelectedCountry.name,
      countryCode: editSelectedCountry.code,
      dialCode: editSelectedCountry.dialCode,
      state: editState.trim(),
      fullPhone: `${editSelectedCountry.dialCode} ${currentUser.mobile}`,
      language: editLanguage,
      safeLimit: Number(editSafeLimit),
      pin: editPin.trim(),
    };

    localStorage.setItem('paytm_trust_user', JSON.stringify(updatedUser));
    setCurrentUser(updatedUser);
    setLanguage(editLanguage);
    setIsEditingProfile(false);
    setProfileSavedMsg('Profile updated successfully.');
  };

  const handleSelectRecent = (item) => {
    setTab1Mode('pay');
    setPayeeUpi(item.upiId);
    setPayeeLabel(item.name);
    setPayAmount(item.defaultAmount);
    setIsKnownContact(item.isKnownContact);
    setIsCollectRequest(item.isPendingCollect);
    setPaymentError('');
    setPinError('');
    setShieldVerdict(null);
    setOverrideAllowed(false);
    setUpiPinInput('');
    setSettlementReceipt(null);
  };

  const handleProceedToPay = async (e) => {
    e.preventDefault();
    const numericAmount = Number(payAmount) || 0;
    if (!payeeUpi.trim() || numericAmount <= 0) return;

    setPaymentError('');
    setPinError('');
    setOverrideAllowed(false);
    setUpiPinInput('');
    setSettlementReceipt(null);
    setCheckingRisk(true);

    const userLimit = currentUser?.safeLimit || 5000;
    const alreadyTrusted =
      isKnownContact ||
      recentPayees.some((p) => p.upiId.toLowerCase() === payeeUpi.trim().toLowerCase() && p.isKnownContact);

    try {
      const res = await fetch(`${API_BASE}/api/trust/evaluate-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payee: payeeUpi.trim(),
          amount: numericAmount,
          safe_limit: userLimit,
          is_known_contact: alreadyTrusted,
          is_collect_request: isCollectRequest,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPaymentError(data.detail || 'Unable to verify recipient.');
        setShieldVerdict(null);
        return;
      }

      setShieldVerdict({
        status: data.status,
        title: data.title,
        details: data.summary,
        riskScore: data.risk_score,
        riskFactors: data.risk_factors || [],
        spokenText: data.spoken_text,
        amount: numericAmount,
        payee: payeeUpi.trim(),
        displayName: payeeLabel || data.display_name || payeeUpi.trim(),
      });

      if (data.status === 'BLOCK_AND_WARN' || data.status === 'CAUTION_LIMIT') {
        speakAlert(data.spoken_text, language);
      }
    } catch {
      setPaymentError('Start the Python backend on port 8000 to verify recipient safety.');
    } finally {
      setCheckingRisk(false);
    }
  };

  const handleUpiKeyPress = (key) => {
    if (upiPinInput.length >= 4) return;
    setPinError('');
    const next = upiPinInput + key;
    setUpiPinInput(next);

    if (next.length === 4) {
      setTimeout(() => {
        if (currentUser?.pin && next !== currentUser.pin) {
          setPinError('Incorrect 4-digit UPI PIN. Enter the PIN you set during registration.');
          setUpiPinInput('');
          return;
        }

        const utrNumber = `6349${Math.floor(10000000 + Math.random() * 90000000)}`;
        setSettlementReceipt({
          utr: utrNumber,
          amount: shieldVerdict.amount,
          recipient: shieldVerdict.displayName,
          upiId: shieldVerdict.payee,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          isSoundbox: trustPassport?.tier === 'VERIFIED_MERCHANT',
        });
        setSimulateBankDelay(false);
        setUpiPinInput('');

        if (shieldVerdict && shieldVerdict.status !== 'BLOCK_AND_WARN') {
          setRecentPayees((prev) => {
            const exists = prev.some((p) => p.upiId.toLowerCase() === shieldVerdict.payee.toLowerCase());
            if (exists) {
              return prev.map((p) =>
                p.upiId.toLowerCase() === shieldVerdict.payee.toLowerCase()
                  ? { ...p, isKnownContact: true, subtitle: 'Saved Contact' }
                  : p
              );
            }
            return [
              {
                id: `paid_${Date.now()}`,
                name: shieldVerdict.displayName,
                subtitle: 'Saved Contact',
                upiId: shieldVerdict.payee,
                defaultAmount: String(shieldVerdict.amount),
                isKnownContact: true,
                isMerchant: false,
                isPendingCollect: false,
              },
              ...prev.slice(0, 2),
            ];
          });
        }
      }, 240);
    }
  };

  const handleCheckSmsMessage = async (e) => {
    e.preventDefault();
    if (!smsInput.trim()) return;
    setCheckingSms(true);
    setSmsResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/trust/check-message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message_text: smsInput.trim(),
          language,
        }),
      });
      const data = await res.json();
      setSmsResult(data);
      if (data.spoken_text) {
        speakAlert(data.spoken_text, language);
      }
    } finally {
      setCheckingSms(false);
    }
  };

  const handleScanQr = async (sampleType = '') => {
    setQrError('');
    setQrScanResult(null);
    setScanningQr(true);

    try {
      const formData = new FormData();
      if (sampleType) {
        formData.append('sample_type', sampleType);
      } else {
        if (qrFile) formData.append('qr_image', qrFile);
        if (qrLinkInput.trim()) formData.append('qr_text', qrLinkInput.trim());
      }
      formData.append('language', language);

      const res = await fetch(`${API_BASE}/api/trust/scan-qr`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setQrError(data.detail || 'Could not scan QR code.');
        return;
      }
      setQrScanResult(data);
      if (data.spoken_text) {
        speakAlert(data.spoken_text, language);
      }
    } catch {
      setQrError('Start the Python backend on port 8000 to scan QR codes.');
    } finally {
      setScanningQr(false);
    }
  };

  const handleVerifyReceipt = async (sampleType = '') => {
    setReceiptError('');
    setReceiptResult(null);
    setVerifyingReceipt(true);

    try {
      const formData = new FormData();
      if (sampleType) {
        formData.append('sample_type', sampleType);
      } else {
        if (receiptFile) formData.append('receipt_image', receiptFile);
        if (utrInput.trim()) formData.append('utr_number', utrInput.trim());
        if (claimedAmountInput.trim()) formData.append('claimed_amount', claimedAmountInput.trim());
      }
      formData.append('language', language);

      const res = await fetch(`${API_BASE}/api/trust/verify-receipt`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setReceiptError(data.detail || 'Could not verify receipt.');
        return;
      }
      setReceiptResult(data);
      if (data.spoken_text) {
        speakAlert(data.spoken_text, language);
      }
    } catch {
      setReceiptError('Start the Python backend on port 8000 to verify receipts.');
    } finally {
      setVerifyingReceipt(false);
    }
  };

  const handoffQrToSafePay = (scanData) => {
    setPayeeUpi(scanData.payee_vpa);
    setPayeeLabel(scanData.payee_name);
    setPayAmount(scanData.locked_amount || '');
    setIsKnownContact(false);
    setIsCollectRequest(false);
    setShieldVerdict(null);
    setSettlementReceipt(null);
    setTab1Mode('pay');
    setTrustTab('shield');
  };

  const jumpToGrievanceWithDraft = (draft) => {
    setGrievanceDraft(draft);
    setTrustTab('grievance');
  };

  const handleSubmitGrievance = async (e) => {
    e.preventDefault();
    setGrievanceError('');
    if (!grvAmount || Number(grvAmount) <= 0) {
      setGrievanceError('Please enter the disputed transaction amount.');
      return;
    }

    setFilingGrievance(true);
    try {
      const res = await fetch(`${API_BASE}/api/trust/file-grievance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issue_type: grvType,
          utr: grvUtr.trim(),
          amount: Number(grvAmount),
          payee: grvPayee.trim(),
          description: grvDesc.trim(),
          reporter_name: currentUser?.name || 'Paytm Customer',
          reporter_phone: currentUser?.fullPhone || '',
          language,
        }),
      });
      const ticket = await res.json();
      if (!res.ok) {
        setGrievanceError(ticket.detail || 'Could not register dispute.');
        return;
      }

      setTicketsList((prev) => [ticket, ...prev]);
      setActiveTicketId(ticket.ticket_id);
      setGrievanceDraft(null);
      if (ticket.spoken_text) {
        speakAlert(ticket.spoken_text, language);
      }
    } catch {
      setGrievanceError('Start the Python backend on port 8000 to submit grievance tickets.');
    } finally {
      setFilingGrievance(false);
    }
  };

  const handleAdvanceTicketStage = (ticketId) => {
    setTicketsList((prev) =>
      prev.map((t) => {
        if (t.ticket_id !== ticketId) return t;
        const activeIdx = t.steps.findIndex((s) => s.status === 'ACTIVE');
        const nextPendingIdx = t.steps.findIndex((s) => s.status === 'PENDING');
        if (activeIdx === -1 && nextPendingIdx === -1) return t;

        const updatedSteps = t.steps.map((step, idx) => {
          if (idx === activeIdx) return { ...step, status: 'DONE', time: 'Completed' };
          if (activeIdx !== -1 && idx === activeIdx + 1) return { ...step, status: 'ACTIVE', time: 'Processing now' };
          if (activeIdx === -1 && idx === nextPendingIdx) return { ...step, status: 'DONE', time: 'Completed' };
          return step;
        });

        return { ...t, steps: updatedSteps };
      })
    );
  };

  const handleCopy1930Packet = (text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopied1930(true);
    setTimeout(() => setCopied1930(false), 2200);
  };

  const openVoiceAssistant = () => {
    if (chatMessages.length === 0 && currentUser) {
      const greetings = {
        hi: `Namaste ${currentUser.name}! Main aapka Paytm Groq RAG Voice Sahayak hoon. Stuck payment claim, scam freeze, RBI rules, ya EMI date extension ke liye neeche mic dabayein ya likhein.`,
        kn: `Namaskara ${currentUser.name}! Naanu nimma Paytm Groq RAG Voice Sahayaka. Stuck payment claim, scam freeze, athava EMI extension bagge kelage mic otti athava bareyiri.`,
        en: `Namaste ${currentUser.name}! I am your Paytm Groq RAG Voice Assistant. Tap the mic or type below in Hindi, Kannada, or English to file a claim, freeze a scam, or extend an EMI.`,
      };
      setChatMessages([
        {
          id: 'welcome_bot',
          sender: 'bot',
          text: greetings[language] || greetings.en,
          spokenText: greetings[language] || greetings.en,
          lang: language,
          actionType: 'NONE',
          ticket: null,
          emiExtension: null,
          ragSources: [],
          engine: 'Groq RAG',
        },
      ]);
    }
    setMicNotice('');
    setHomeSection('voice');
  };

  const sendAssistantMessage = async (outgoingText) => {
    const clean = outgoingText.trim();
    if (!clean || isSendingChat) return;

    const userBubble = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: clean,
    };

    const nextHistory = [...chatMessages, userBubble];
    setChatMessages(nextHistory);
    setChatInput('');
    setMicNotice('');
    setIsSendingChat(true);

    try {
      const res = await fetch(`${API_BASE}/api/assistant/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          language,
          pending_intent: pendingChatIntent,
          user_name: currentUser?.name || 'Paytm Customer',
          user_phone: currentUser?.fullPhone || '',
          safe_limit: currentUser?.safeLimit || 5000,
          active_tickets: ticketsList,
          history: nextHistory.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Assistant error');
      }

      setPendingChatIntent(data.pending_intent || null);

      if (data.action_type === 'TICKET_CREATED' && data.ticket) {
        setTicketsList((prev) => [data.ticket, ...prev]);
      }

      const botBubble = {
        id: `b_${Date.now()}`,
        sender: 'bot',
        text: data.reply_text,
        spokenText: data.spoken_text || data.reply_text,
        lang: data.language || language,
        actionType: data.action_type,
        ticket: data.ticket || null,
        emiExtension: data.emi_extension || null,
        ragSources: data.rag_sources || [],
        engine: data.engine || '',
      };

      setChatMessages((prev) => [...prev, botBubble]);

      if (autoVoiceReply && botBubble.spokenText) {
        speakAlert(botBubble.spokenText, botBubble.lang);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'bot',
          text: 'Backend server on port 8000 is not running. Start uvicorn main:app --reload --port 8000 in your backend terminal.',
          spokenText: '',
          lang: language,
          actionType: 'NONE',
          ticket: null,
          emiExtension: null,
          ragSources: [],
          engine: '',
        },
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  useEffect(() => {
    sendAssistantRef.current = sendAssistantMessage;
  });

  const toggleVoiceMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicNotice('Live microphone requires Chrome or Edge. You can also type or tap a prompt below.');
      return;
    }

    if (isListeningMic && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListeningMic(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }
    window.speechSynthesis?.cancel();

    let finalTranscriptBuffer = '';
    const recognition = new SpeechRec();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      finalTranscriptBuffer = '';
      setIsListeningMic(true);
      setMicNotice(
        language === 'hi'
          ? 'Sun raha hoon... Apni poori baat bolein'
          : language === 'kn'
          ? 'Kelisuttiddene... Nimma purna maatu heli'
          : 'Listening... Speak your full sentence'
      );
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscriptBuffer += ` ${piece}`;
        } else {
          interim += piece;
        }
      }
      const livePreview = `${finalTranscriptBuffer} ${interim}`.trim();
      if (livePreview) {
        setChatInput(livePreview);
      }
    };

    recognition.onerror = () => {
      setIsListeningMic(false);
      setMicNotice('Microphone stopped. Tap the mic again or press Send.');
    };

    recognition.onend = () => {
      setIsListeningMic(false);
      setMicNotice('');
      const completeSentence = finalTranscriptBuffer.trim();
      if (completeSentence && sendAssistantRef.current) {
        sendAssistantRef.current(completeSentence);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <div className="min-h-screen bg-[#E8F1FA] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-[410px] min-h-[740px] bg-white rounded-3xl shadow-[0_12px_36px_rgba(0,41,112,0.10)] border border-slate-200/80 overflow-hidden flex flex-col justify-between">
        {view === 'opening' && (
          <div className="flex-1 flex flex-col justify-between px-7 pt-14 pb-8 bg-gradient-to-b from-white via-[#F4FAFF] to-[#E3F3FD]">
            <div className="my-auto text-center space-y-5">
              <div className="inline-flex items-center justify-center gap-1 select-none">
                <span className="text-4xl font-black tracking-tight text-[#002970]">Pay</span>
                <span className="text-4xl font-black tracking-tight text-[#00BAF2] -ml-1">tm</span>
                <span className="text-rose-500 text-lg mx-0.5">♥</span>
                <span className="text-sm font-extrabold tracking-wider text-slate-700 border border-slate-300 rounded px-2 py-0.5 bg-white">
                  UPI
                </span>
              </div>

              <div className="w-20 h-20 mx-auto rounded-3xl bg-[#002970] text-white flex items-center justify-center shadow-lg shadow-sky-200">
                <ShieldCheck className="w-10 h-10 text-[#00BAF2]" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-xl font-extrabold text-[#002970]">
                  Safe, Verified &amp; Instant UPI
                </h1>
                <p className="text-xs text-slate-600 leading-relaxed px-2">
                  Visible merchant trust passports, pre-PIN scam alerts, and instant grievance recovery.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => openAuthScreen('login')}
                className="w-full py-3.5 rounded-2xl bg-[#002970] hover:bg-[#001f54] text-white font-bold text-sm shadow-md transition cursor-pointer"
              >
                Login
              </button>

              <button
                onClick={() => openAuthScreen('register')}
                className="w-full py-3.5 rounded-2xl bg-[#00BAF2] hover:bg-[#00a6d9] text-white font-bold text-sm shadow-md transition cursor-pointer"
              >
                Register
              </button>

              <p className="text-[11px] text-center text-slate-400 pt-1">
                Protected by Paytm AI Trust &amp; RBI-Compliant UPI Security
              </p>
            </div>
          </div>
        )}

        {view === 'auth' && (
          <div className="flex-1 flex flex-col px-6 pt-5 pb-6 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => setView('opening')}
                className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-700 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-0.5 select-none">
                <span className="text-xl font-black text-[#002970]">Pay</span>
                <span className="text-xl font-black text-[#00BAF2] -ml-0.5">tm</span>
              </div>
              <div className="w-8" />
            </div>

            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-2xl border border-slate-200 mb-4">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setAuthTab('login');
                }}
                className={`py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  authTab === 'login'
                    ? 'bg-white text-[#002970] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setSuccessNotice('');
                  setAuthTab('register');
                }}
                className={`py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  authTab === 'register'
                    ? 'bg-white text-[#002970] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Register
              </button>
            </div>

            {successNotice && (
              <div className="mb-3 px-3 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{successNotice}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            {authTab === 'register' ? (
              <form onSubmit={handleRegisterSubmit} className="space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      1. Full Name (as per Bank Account)
                    </label>
                    <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#00BAF2] bg-slate-50/50">
                      <User className="w-4 h-4 text-[#002970]" />
                      <input
                        type="text"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full text-sm font-semibold text-slate-900 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        2. Country
                      </label>
                      <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#00BAF2] bg-slate-50/50">
                        <Globe className="w-3.5 h-3.5 text-[#002970] shrink-0" />
                        <select
                          value={countryCode}
                          onChange={(e) => handleCountryChange(e.target.value)}
                          className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none truncate"
                        >
                          {countries.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        State / Region
                      </label>
                      <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#00BAF2] bg-slate-50/50">
                        <MapPin className="w-3.5 h-3.5 text-[#002970] shrink-0" />
                        {availableStates.length > 0 ? (
                          <select
                            value={stateName}
                            onChange={(e) => setStateName(e.target.value)}
                            className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none truncate"
                          >
                            {availableStates.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            placeholder="Enter state"
                            value={stateName}
                            onChange={(e) => setStateName(e.target.value)}
                            className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-500">
                        3. Mobile Number (SIM &amp; OTP Verified)
                      </label>
                      {isMobileVerified && verifiedCarrier && (
                        <span className="text-[10px] font-bold text-emerald-700">{verifiedCarrier}</span>
                      )}
                    </div>

                    <div
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border bg-slate-50/50 ${
                        isMobileVerified
                          ? 'border-emerald-400 bg-emerald-50/30'
                          : 'border-slate-200 focus-within:border-[#00BAF2]'
                      }`}
                    >
                      <Smartphone className="w-4 h-4 text-[#002970] shrink-0" />
                      <span className="text-xs font-extrabold text-[#002970] bg-sky-100/80 px-2 py-0.5 rounded-md shrink-0">
                        {selectedCountry.dialCode}
                      </span>
                      <input
                        type="tel"
                        maxLength={12}
                        disabled={isMobileVerified}
                        placeholder="Enter mobile number"
                        value={mobile}
                        onChange={(e) => {
                          setMobile(e.target.value.replace(/\D/g, ''));
                          if (otpSent) resetOtpVerification();
                        }}
                        className="w-full text-sm font-semibold text-slate-900 bg-transparent focus:outline-none disabled:text-slate-600"
                      />

                      {isMobileVerified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-extrabold shrink-0">
                          <BadgeCheck className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSendOtp}
                          disabled={otpLoading || (otpSent && resendTimer > 0)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#002970] hover:bg-[#001d52] disabled:bg-slate-300 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                        >
                          {otpLoading ? '...' : otpSent ? (resendTimer > 0 ? `${resendTimer}s` : 'Resend') : 'Send OTP'}
                        </button>
                      )}
                    </div>

                    {otpSent && !isMobileVerified && (
                      <div className="mt-2 p-3 rounded-xl bg-sky-50/80 border border-sky-200 space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-[#002970] flex items-center gap-1">
                            <KeyRound className="w-3.5 h-3.5 text-[#00BAF2]" /> Enter 6-Digit SMS OTP
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500">{verifiedCarrier}</span>
                        </div>

                        {smsPreviewCode && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 text-[11px] text-slate-700 flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5 text-[#00BAF2]" /> SMS Code:
                            </span>
                            <span className="font-mono font-extrabold text-[#002970] tracking-wider">
                              {smsPreviewCode}
                            </span>
                          </div>
                        )}

                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="6-digit OTP"
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-extrabold tracking-widest text-center text-[#002970] focus:outline-none focus:border-[#00BAF2]"
                          />
                          <button
                            type="button"
                            onClick={handleVerifyOtp}
                            disabled={otpLoading}
                            className="px-4 py-2 rounded-lg bg-[#00BAF2] hover:bg-[#00a6d9] text-white text-xs font-extrabold cursor-pointer"
                          >
                            Verify OTP
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      4. Scam &amp; Voice Alert Language
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl border border-slate-200 bg-slate-50/50">
                      {[
                        { code: 'hi', label: 'हिंदी' },
                        { code: 'kn', label: 'ಕನ್ನಡ' },
                        { code: 'en', label: 'English' },
                      ].map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => setLanguage(l.code)}
                          className={`py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                            language === l.code
                              ? 'bg-[#00BAF2] text-white'
                              : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        5. Safe Alert Limit
                      </label>
                      <div className="flex items-center gap-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50">
                        <IndianRupee className="w-3.5 h-3.5 text-[#002970]" />
                        <select
                          value={safeLimit}
                          onChange={(e) => setSafeLimit(e.target.value)}
                          className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                        >
                          <option value="2000">2,000 / txn</option>
                          <option value="5000">5,000 / txn</option>
                          <option value="10000">10,000 / txn</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">
                        Set 4-Digit PIN
                      </label>
                      <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 focus-within:border-[#00BAF2] bg-slate-50/50">
                        <Lock className="w-3.5 h-3.5 text-[#002970]" />
                        <input
                          type="password"
                          maxLength={4}
                          placeholder="••••"
                          value={pin}
                          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                          className="w-full text-sm font-bold tracking-widest text-slate-900 bg-transparent focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-2 pt-0.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="mt-0.5 accent-[#00BAF2]"
                    />
                    <span className="text-[11px] text-slate-500 leading-snug">
                      Enable Pre-PIN Scam Shield &amp; QR verification (DPDP compliant — zero call audio recorded).
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className={`w-full py-3.5 rounded-2xl text-white font-extrabold text-sm shadow-md transition cursor-pointer mt-3 ${
                    isMobileVerified
                      ? 'bg-[#00BAF2] hover:bg-[#00a6d9]'
                      : 'bg-slate-400 hover:bg-slate-500'
                  }`}
                >
                  {isMobileVerified ? 'Create Protected Account' : 'Verify Mobile OTP to Register'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Country
                    </label>
                    <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50">
                      <Globe className="w-4 h-4 text-[#002970]" />
                      <select
                        value={countryCode}
                        onChange={(e) => handleCountryChange(e.target.value)}
                        className="w-full text-xs font-bold text-slate-900 bg-transparent focus:outline-none"
                      >
                        {countries.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.name} ({c.dialCode})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Registered Mobile Number
                    </label>
                    <div className="flex items-center gap-2 px-3.5 py-3 rounded-xl border border-slate-200 focus-within:border-[#00BAF2] bg-slate-50/50">
                      <Smartphone className="w-4 h-4 text-[#002970]" />
                      <span className="text-xs font-extrabold text-[#002970] bg-sky-100/80 px-2 py-0.5 rounded-md shrink-0">
                        {selectedCountry.dialCode}
                      </span>
                      <input
                        type="tel"
                        maxLength={12}
                        placeholder="Enter mobile number"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                        className="w-full text-sm font-semibold text-slate-900 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      4-Digit Security PIN
                    </label>
                    <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-slate-200 focus-within:border-[#00BAF2] bg-slate-50/50">
                      <Lock className="w-4 h-4 text-[#002970]" />
                      <input
                        type="password"
                        maxLength={4}
                        placeholder="••••"
                        value={pin}
                        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                        className="w-full text-sm font-bold tracking-widest text-slate-900 bg-transparent focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-[#002970] hover:bg-[#001f54] text-white font-extrabold text-sm shadow-md transition cursor-pointer"
                >
                  Login Securely
                </button>
              </form>
            )}
          </div>
        )}

        {view === 'profile' && currentUser && (
          <div className="flex-1 flex flex-col bg-[#F5F7FA]">
            <header className="bg-white px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setView('home')}
                className="p-1.5 -ml-1.5 rounded-full hover:bg-slate-100 text-slate-700 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-sm font-extrabold text-[#002970]">My Profile &amp; Safety</h2>
              <button
                onClick={() => {
                  setIsEditingProfile(!isEditingProfile);
                  setProfileSavedMsg('');
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#00BAF2] hover:text-[#002970] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {isEditingProfile ? 'Cancel' : 'Edit'}
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {profileSavedMsg && (
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{profileSavedMsg}</span>
                </div>
              )}

              <div className="bg-white rounded-2xl p-4 border border-slate-200/80 flex items-center gap-3.5 shadow-2xs">
                <div className="w-14 h-14 rounded-full bg-[#002970] text-white text-xl font-black flex items-center justify-center shrink-0">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-slate-900 truncate">{currentUser.name}</h3>
                  <p className="text-xs font-semibold text-[#00BAF2] truncate">{currentUser.upiId}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-[11px] text-slate-500">{currentUser.fullPhone}</span>
                    {currentUser.otpVerified && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        <BadgeCheck className="w-3 h-3" /> OTP Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {!isEditingProfile ? (
                <div className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 text-xs shadow-2xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Full Name</span>
                    <span className="font-bold text-slate-900">{currentUser.name}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Mobile Number</span>
                    <span className="font-bold text-slate-900">{currentUser.fullPhone}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Verified Operator</span>
                    <span className="font-bold text-emerald-700">{currentUser.carrier || 'Verified SIM'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Country &amp; State</span>
                    <span className="font-bold text-slate-900">
                      {currentUser.state}, {currentUser.country}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Voice Alert Language</span>
                    <span className="font-bold text-slate-900">
                      {currentUser.language === 'hi'
                        ? 'हिंदी (Hindi)'
                        : currentUser.language === 'kn'
                        ? 'ಕನ್ನಡ (Kannada)'
                        : 'English'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Safe Alert Limit</span>
                    <span className="font-extrabold text-[#002970]">
                      ₹{currentUser.safeLimit.toLocaleString('en-IN')} / txn
                    </span>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSaveProfile}
                  className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 shadow-2xs"
                >
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">Country</label>
                      <select
                        value={editCountryCode}
                        onChange={(e) => handleEditCountryChange(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:border-[#00BAF2]"
                      >
                        {countries.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">State / Region</label>
                      {editAvailableStates.length > 0 ? (
                        <select
                          value={editState}
                          onChange={(e) => setEditState(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:border-[#00BAF2]"
                        >
                          {editAvailableStates.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={editState}
                          onChange={(e) => setEditState(e.target.value)}
                          placeholder="Enter state"
                          className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Voice Alert Language
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { code: 'hi', label: 'हिंदी' },
                        { code: 'kn', label: 'ಕನ್ನಡ' },
                        { code: 'en', label: 'English' },
                      ].map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => setEditLanguage(l.code)}
                          className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            editLanguage === l.code
                              ? 'bg-[#00BAF2] text-white border-[#00BAF2]'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">Safe Alert Limit</label>
                      <select
                        value={editSafeLimit}
                        onChange={(e) => setEditSafeLimit(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 bg-white focus:outline-none focus:border-[#00BAF2]"
                      >
                        <option value="2000">₹2,000 / txn</option>
                        <option value="5000">₹5,000 / txn</option>
                        <option value="10000">₹10,000 / txn</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">4-Digit PIN</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={editPin}
                        onChange={(e) => setEditPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="••••"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold tracking-widest text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#002970] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Changes
                  </button>
                </form>
              )}

              <button
                onClick={() => {
                  setCurrentUser(null);
                  setPin('');
                  setView('opening');
                }}
                className="w-full py-3 rounded-2xl bg-white border border-rose-200 text-rose-600 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        )}

        {view === 'home' && currentUser && (
          <div className="flex-1 flex flex-col bg-[#F5F7FA] h-[740px]">
            <header className="bg-white px-4 pt-4 pb-3 border-b border-slate-200/80 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  {homeSection !== 'hub' && (
                    <button
                      onClick={() => setHomeSection('hub')}
                      className="p-1.5 -ml-1 rounded-full hover:bg-slate-100 text-slate-700 cursor-pointer"
                      title="Back to Home"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={openProfileView}
                    title="View & Edit Profile"
                    className="w-9 h-9 rounded-full bg-[#002970] hover:bg-[#001d52] text-white font-extrabold text-sm flex items-center justify-center shrink-0 ring-2 ring-[#00BAF2]/40 transition cursor-pointer"
                  >
                    {currentUser.name.charAt(0).toUpperCase()}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-black text-[#002970]">Pay</span>
                      <span className="text-sm font-black text-[#00BAF2] -ml-1">tm</span>
                      <span className="text-rose-500 text-[10px]">♥</span>
                      <span className="text-[10px] font-extrabold text-slate-600 border border-slate-300 rounded px-1">
                        UPI
                      </span>
                    </div>
                    <button
                      onClick={openProfileView}
                      className="text-[11px] font-semibold text-slate-500 hover:text-[#002970] truncate block text-left cursor-pointer"
                    >
                      {currentUser.name} • Profile ›
                    </button>
                  </div>
                </div>

                <div className="flex bg-slate-100 p-0.5 rounded-full border border-slate-200 shrink-0">
                  {[
                    { code: 'hi', label: 'हिंदी' },
                    { code: 'kn', label: 'ಕನ್ನಡ' },
                    { code: 'en', label: 'EN' },
                  ].map((l) => (
                    <button
                      key={l.code}
                      onClick={() => setLanguage(l.code)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer ${
                        language === l.code
                          ? 'bg-white text-[#002970] shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>
            </header>

            {homeSection === 'hub' && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                <div className="bg-gradient-to-r from-[#002970] to-[#0042A6] text-white rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-sky-200 font-medium">Namaste, {currentUser.name}</p>
                      <h2 className="text-base font-extrabold mt-0.5">Paytm Smart Safety &amp; Services</h2>
                    </div>
                    <ShieldCheck className="w-8 h-8 text-[#00BAF2]" />
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px]">
                    <span className="text-sky-100">{currentUser.upiId}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/15 font-bold">
                      Alert &gt; ₹{currentUser.safeLimit.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="pt-1">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5 px-0.5">
                    Choose a Service
                  </h3>

                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        setTrustTab('shield');
                        setHomeSection('trust');
                      }}
                      className="w-full bg-white hover:border-[#00BAF2] rounded-2xl p-4 border-2 border-sky-200/80 shadow-xs text-left flex items-center justify-between gap-3 transition group cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#E8F4FD] text-[#002970] group-hover:bg-[#00BAF2] group-hover:text-white flex items-center justify-center shrink-0 transition">
                          <ShieldCheck className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-extrabold text-[#002970]">
                              Trust &amp; Scam Shield
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Active
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                            Visible merchant trust passports, QR &amp; fake-receipt checks, and grievance recovery.
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#00BAF2] shrink-0" />
                    </button>

                    <button
                      onClick={openVoiceAssistant}
                      className="w-full bg-white hover:border-[#00BAF2] rounded-2xl p-4 border-2 border-sky-200/80 shadow-xs text-left flex items-center justify-between gap-3 transition group cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#E8F4FD] text-[#002970] group-hover:bg-[#00BAF2] group-hover:text-white flex items-center justify-center shrink-0 transition">
                          <Mic className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-extrabold text-[#002970]">
                              Voice &amp; Chat Assistant
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#002970] border border-sky-200">
                              Groq RAG
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                            Speak in Hindi, Kannada, or English to file claims, freeze scams, or extend EMIs.
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#00BAF2] shrink-0" />
                    </button>

                    <button
                      onClick={() => setHomeSection('bundle')}
                      className="w-full bg-white hover:border-[#00BAF2] rounded-2xl p-4 border border-slate-200/90 shadow-2xs text-left flex items-center justify-between gap-3 transition group cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-sky-50 text-[#002970] group-hover:bg-[#00BAF2] group-hover:text-white flex items-center justify-center shrink-0 transition">
                          <Wallet className="w-6 h-6" />
                        </div>
                        <div>
                          <span className="text-sm font-extrabold text-slate-900">
                            Partner Money &amp; Kavach
                          </span>
                          <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                            Smart daily UPI split, sachet shift insurance, Paytm Gold savings, and flexible EMI pause.
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#00BAF2] shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {homeSection === 'trust' && (
              <>
                <div className="bg-white grid grid-cols-3 border-b border-slate-200 shrink-0">
                  <button
                    onClick={() => setTrustTab('shield')}
                    className={`py-2.5 flex flex-col items-center gap-1 border-b-[3px] transition cursor-pointer ${
                      trustTab === 'shield'
                        ? 'border-[#00BAF2] text-[#002970] font-extrabold'
                        : 'border-transparent text-slate-500 font-semibold'
                    }`}
                  >
                    <Send
                      className={`w-4 h-4 ${trustTab === 'shield' ? 'text-[#00BAF2]' : 'text-slate-400'}`}
                    />
                    <span className="text-[11px]">Safe Pay</span>
                  </button>

                  <button
                    onClick={() => setTrustTab('qr')}
                    className={`py-2.5 flex flex-col items-center gap-1 border-b-[3px] transition cursor-pointer ${
                      trustTab === 'qr'
                        ? 'border-[#00BAF2] text-[#002970] font-extrabold'
                        : 'border-transparent text-slate-500 font-semibold'
                    }`}
                  >
                    <QrCode className={`w-4 h-4 ${trustTab === 'qr' ? 'text-[#00BAF2]' : 'text-slate-400'}`} />
                    <span className="text-[11px]">QR &amp; Receipt</span>
                  </button>

                  <button
                    onClick={() => setTrustTab('grievance')}
                    className={`py-2.5 flex flex-col items-center gap-1 border-b-[3px] transition cursor-pointer relative ${
                      trustTab === 'grievance'
                        ? 'border-[#00BAF2] text-[#002970] font-extrabold'
                        : 'border-transparent text-slate-500 font-semibold'
                    }`}
                  >
                    <FileText
                      className={`w-4 h-4 ${trustTab === 'grievance' ? 'text-[#00BAF2]' : 'text-slate-400'}`}
                    />
                    <span className="text-[11px]">
                      Grievance{ticketsList.length > 0 ? ` (${ticketsList.length})` : ''}
                    </span>
                  </button>
                </div>

                {trustTab === 'shield' && (
                  <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                    <div className="grid grid-cols-2 bg-slate-200/70 p-1 rounded-xl text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setTab1Mode('pay')}
                        className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          tab1Mode === 'pay' ? 'bg-white text-[#002970] shadow-2xs' : 'text-slate-600'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#00BAF2]" /> Pay &amp; Trust Passport
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab1Mode('sms')}
                        className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          tab1Mode === 'sms' ? 'bg-white text-[#002970] shadow-2xs' : 'text-slate-600'
                        }`}
                      >
                        <Link2 className="w-3.5 h-3.5 text-[#00BAF2]" /> Check SMS / Link
                      </button>
                    </div>

                    {tab1Mode === 'pay' && (
                      <>
                        <div>
                          <span className="block text-[11px] font-bold text-slate-500 mb-1.5">
                            Recents &amp; Incoming Requests
                          </span>
                          <div className="grid grid-cols-3 gap-2">
                            {recentPayees.map((person) => {
                              const isSelected = payeeUpi === person.upiId;
                              return (
                                <button
                                  key={person.id}
                                  type="button"
                                  onClick={() => handleSelectRecent(person)}
                                  className={`p-2 rounded-2xl border text-center transition cursor-pointer flex flex-col items-center ${
                                    isSelected
                                      ? 'bg-sky-50/90 border-[#00BAF2] shadow-2xs'
                                      : 'bg-white border-slate-200/80 hover:border-sky-300'
                                  }`}
                                >
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs mb-1 ${
                                      person.isMerchant
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : person.isPendingCollect
                                        ? 'bg-rose-100 text-rose-700'
                                        : 'bg-[#E8F4FD] text-[#002970]'
                                    }`}
                                  >
                                    {person.isMerchant ? (
                                      <Store className="w-4 h-4" />
                                    ) : person.isPendingCollect ? (
                                      <Clock className="w-4 h-4" />
                                    ) : (
                                      person.name.charAt(0)
                                    )}
                                  </div>
                                  <div className="text-[11px] font-bold text-slate-900 truncate w-full">
                                    {person.name}
                                  </div>
                                  <div
                                    className={`text-[9px] font-bold mt-0.5 ${
                                      person.isMerchant
                                        ? 'text-emerald-700'
                                        : person.isPendingCollect
                                        ? 'text-rose-600'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    {person.subtitle}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <form
                          onSubmit={handleProceedToPay}
                          className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3"
                        >
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              To (UPI ID or Mobile Number)
                            </label>
                            <input
                              type="text"
                              value={payeeUpi}
                              onChange={(e) => {
                                setPayeeUpi(e.target.value);
                                setPayeeLabel('');
                                setIsKnownContact(false);
                                setIsCollectRequest(false);
                                setPaymentError('');
                                setShieldVerdict(null);
                                setSettlementReceipt(null);
                              }}
                              placeholder="Enter UPI ID or 10-digit mobile"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                            />

                            {trustPassport && (
                              <div
                                className={`mt-2 p-2.5 rounded-xl border text-[11px] space-y-1 ${
                                  trustPassport.tier === 'VERIFIED_MERCHANT'
                                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                                    : trustPassport.tier === 'HIGH_RISK_FLAGGED'
                                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                                    : trustPassport.tier === 'TRUSTED_CONTACT'
                                    ? 'bg-sky-50 border-sky-200 text-[#002970]'
                                    : trustPassport.tier === 'UNVERIFIED_PERSONAL'
                                    ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                                    : 'bg-rose-50 border-rose-200 text-rose-700'
                                }`}
                              >
                                <div className="flex items-center justify-between font-extrabold">
                                  <span className="flex items-center gap-1">
                                    {trustPassport.tier === 'VERIFIED_MERCHANT' ? (
                                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                                    ) : trustPassport.tier === 'HIGH_RISK_FLAGGED' ? (
                                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                                    ) : (
                                      <ShieldAlert className="w-3.5 h-3.5" />
                                    )}
                                    <span>{trustPassport.badge}</span>
                                  </span>
                                  {trustPassport.soundbox_id && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-white border border-emerald-200 font-mono">
                                      {trustPassport.soundbox_id}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center justify-between text-[10px] opacity-85">
                                  <span>{trustPassport.tenure}</span>
                                  <span>
                                    {trustPassport.community_reports > 0
                                      ? `${trustPassport.community_reports} scam reports`
                                      : '0 scam reports'}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="text-[11px] font-bold text-slate-500">Amount</label>
                              <span className="text-[10px] font-semibold text-slate-400">
                                Safe Limit: ₹{currentUser.safeLimit.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="flex items-center px-3.5 py-2 rounded-xl border border-slate-200 focus-within:border-[#00BAF2]">
                              <IndianRupee className="w-5 h-5 text-[#002970] mr-1" />
                              <input
                                type="number"
                                min="1"
                                value={payAmount}
                                onChange={(e) => {
                                  setPayAmount(e.target.value);
                                  setShieldVerdict(null);
                                  setSettlementReceipt(null);
                                }}
                                placeholder="0"
                                className="w-full text-xl font-extrabold text-slate-900 focus:outline-none"
                              />
                            </div>
                          </div>

                          {paymentError && (
                            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                              {paymentError}
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={checkingRisk}
                            className="w-full py-3 rounded-xl bg-[#00BAF2] hover:bg-[#00a6d9] disabled:bg-slate-300 text-white font-extrabold text-sm shadow-sm transition cursor-pointer"
                          >
                            {checkingRisk
                              ? 'Checking Trust Passport...'
                              : `Proceed to Pay ${payAmount ? `₹${Number(payAmount).toLocaleString('en-IN')}` : ''}`}
                          </button>
                        </form>

                        {shieldVerdict && !settlementReceipt && (
                          <div
                            className={`rounded-2xl p-4 border space-y-3 ${
                              shieldVerdict.status === 'BLOCK_AND_WARN'
                                ? 'bg-rose-50 border-rose-300'
                                : shieldVerdict.status === 'CAUTION_LIMIT'
                                ? 'bg-amber-50 border-amber-300'
                                : shieldVerdict.status === 'SAFE_VERIFIED'
                                ? 'bg-emerald-50 border-emerald-300'
                                : 'bg-sky-50 border-sky-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                {shieldVerdict.status === 'BLOCK_AND_WARN' ? (
                                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                                ) : shieldVerdict.status === 'CAUTION_LIMIT' ? (
                                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                                ) : (
                                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                                <div>
                                  <span
                                    className={`text-xs font-extrabold block ${
                                      shieldVerdict.status === 'BLOCK_AND_WARN'
                                        ? 'text-rose-800'
                                        : shieldVerdict.status === 'CAUTION_LIMIT'
                                        ? 'text-amber-900'
                                        : 'text-emerald-900'
                                    }`}
                                  >
                                    {shieldVerdict.title}
                                  </span>
                                  <span className="text-[10px] font-bold text-slate-500">
                                    AI Risk Score: {shieldVerdict.riskScore}/100
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => speakAlert(shieldVerdict.spokenText, language)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-[#002970] shrink-0 cursor-pointer"
                              >
                                <Volume2 className={`w-3 h-3 text-[#00BAF2] ${isSpeaking ? 'animate-pulse' : ''}`} />
                                {isSpeaking ? 'Speaking...' : 'Listen'}
                              </button>
                            </div>

                            <p className="text-xs text-slate-800 font-medium leading-relaxed bg-white/85 p-2.5 rounded-xl">
                              {shieldVerdict.details}
                            </p>

                            {shieldVerdict.riskFactors.length > 0 && (
                              <ul className="space-y-1 text-[11px] text-slate-700 px-1">
                                {shieldVerdict.riskFactors.map((factor, idx) => (
                                  <li key={idx}>• {factor}</li>
                                ))}
                              </ul>
                            )}

                            {(shieldVerdict.status === 'BLOCK_AND_WARN' ||
                              shieldVerdict.status === 'CAUTION_LIMIT') &&
                              !overrideAllowed && (
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setShieldVerdict(null)}
                                    className={`flex-1 py-2.5 rounded-xl text-white text-xs font-bold shadow-2xs cursor-pointer ${
                                      shieldVerdict.status === 'BLOCK_AND_WARN'
                                        ? 'bg-rose-600'
                                        : 'bg-amber-600'
                                    }`}
                                  >
                                    Cancel Payment
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setOverrideAllowed(true)}
                                    className="px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-[11px] font-bold cursor-pointer"
                                  >
                                    I Know Them, Pay
                                  </button>
                                </div>
                              )}

                            {((shieldVerdict.status !== 'BLOCK_AND_WARN' &&
                              shieldVerdict.status !== 'CAUTION_LIMIT') ||
                              overrideAllowed) && (
                              <div className="pt-2 border-t border-slate-200/80 space-y-2.5">
                                <div className="flex items-center justify-between">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#002970]">
                                    <Lock className="w-3.5 h-3.5" /> Enter 4-Digit UPI PIN
                                  </span>
                                  <div className="flex gap-1.5">
                                    {[0, 1, 2, 3].map((i) => (
                                      <span
                                        key={i}
                                        className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-sm font-extrabold text-[#002970]"
                                      >
                                        {upiPinInput[i] ? '•' : ''}
                                      </span>
                                    ))}
                                  </div>
                                </div>

                                {pinError && (
                                  <p className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-1.5 rounded-lg">
                                    {pinError}
                                  </p>
                                )}

                                <div className="grid grid-cols-3 gap-1.5">
                                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', '⌫'].map((k) => (
                                    <button
                                      key={k}
                                      type="button"
                                      onClick={() => {
                                        if (k === 'Clear') setUpiPinInput('');
                                        else if (k === '⌫') setUpiPinInput(upiPinInput.slice(0, -1));
                                        else handleUpiKeyPress(k);
                                      }}
                                      className="py-2 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-[#002970] hover:bg-sky-50 cursor-pointer"
                                    >
                                      {k}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {settlementReceipt && (
                          <div className="bg-white rounded-2xl p-4 border-2 border-emerald-400 shadow-sm space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                <div>
                                  <div className="text-xs font-extrabold text-slate-900">
                                    {simulateBankDelay
                                      ? `₹${settlementReceipt.amount.toLocaleString('en-IN')} Processing at Bank`
                                      : `₹${settlementReceipt.amount.toLocaleString('en-IN')} Paid Safely`}
                                  </div>
                                  <div className="text-[10px] text-slate-500">
                                    To {settlementReceipt.recipient} • {settlementReceipt.timestamp}
                                  </div>
                                </div>
                              </div>
                              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                                UTR {settlementReceipt.utr}
                              </span>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-3 space-y-2 text-[11px]">
                              <div className="flex items-center justify-between text-emerald-700 font-bold">
                                <span className="flex items-center gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> 1. Your Bank Debited
                                </span>
                                <span>Done</span>
                              </div>
                              <div className="flex items-center justify-between text-emerald-700 font-bold">
                                <span className="flex items-center gap-1.5">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> 2. NPCI UPI Switch
                                </span>
                                <span>Verified</span>
                              </div>
                              <div
                                className={`flex items-center justify-between font-bold ${
                                  simulateBankDelay ? 'text-amber-700' : 'text-emerald-700'
                                }`}
                              >
                                <span className="flex items-center gap-1.5">
                                  {simulateBankDelay ? (
                                    <Activity className="w-3.5 h-3.5 animate-pulse" />
                                  ) : (
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  )}
                                  <span>
                                    3. {settlementReceipt.isSoundbox ? 'Merchant Soundbox' : 'Receiver Bank'}
                                  </span>
                                </span>
                                <span>{simulateBankDelay ? 'Awaiting Bank Ack' : 'Credited'}</span>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setSimulateBankDelay(!simulateBankDelay)}
                                className="text-[10px] font-bold text-slate-500 underline cursor-pointer"
                              >
                                {simulateBankDelay ? 'Show Normal Credit' : 'Test Bank Server Delay'}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  jumpToGrievanceWithDraft({
                                    type: 'STUCK_DEBIT',
                                    utr: settlementReceipt.utr,
                                    amount: String(settlementReceipt.amount),
                                    payee: settlementReceipt.upiId,
                                    note: `Debited ₹${settlementReceipt.amount} to ${settlementReceipt.recipient}, awaiting bank credit confirmation.`,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#002970] hover:text-[#00BAF2] cursor-pointer"
                              >
                                Track / Raise Dispute <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {tab1Mode === 'sms' && (
                      <div className="space-y-3">
                        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
                          <div>
                            <h3 className="text-xs font-extrabold text-[#002970]">
                              Paste Suspicious SMS or WhatsApp Message
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Check fake KYC warnings, electricity disconnect threats, or refund links before clicking.
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSmsInput(
                                  'Dear Customer, your electricity power will be disconnected tonight at 9:30 PM. Update bill immediately at http://bit.ly/ebill-pay-now or call 9876543210.'
                                );
                                setSmsResult(null);
                              }}
                              className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 cursor-pointer"
                            >
                              Sample: Fake Power Cut SMS
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSmsInput(
                                  'Congrats! Your Paytm cashback of ₹4,999 is approved. Pay ₹10 verification fee to refund-helpdesk99@okaxis to claim.'
                                );
                                setSmsResult(null);
                              }}
                              className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 cursor-pointer"
                            >
                              Sample: Cashback Lure
                            </button>
                          </div>

                          <form onSubmit={handleCheckSmsMessage} className="space-y-2.5">
                            <textarea
                              rows={3}
                              value={smsInput}
                              onChange={(e) => {
                                setSmsInput(e.target.value);
                                setSmsResult(null);
                              }}
                              placeholder="Paste any suspicious SMS, link, or payment request message here..."
                              className="w-full p-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#00BAF2]"
                            />

                            <button
                              type="submit"
                              disabled={checkingSms}
                              className="w-full py-3 rounded-xl bg-[#002970] hover:bg-[#001d52] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Search className="w-3.5 h-3.5 text-[#00BAF2]" />
                              {checkingSms ? 'Scanning Message...' : 'Scan Message & Link Safety'}
                            </button>
                          </form>
                        </div>

                        {smsResult && (
                          <div
                            className={`rounded-2xl p-4 border space-y-2.5 ${
                              smsResult.verdict === 'PHISHING_SCAM'
                                ? 'bg-rose-50 border-rose-300'
                                : 'bg-emerald-50 border-emerald-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-xs font-extrabold flex items-center gap-1.5 ${
                                  smsResult.verdict === 'PHISHING_SCAM' ? 'text-rose-800' : 'text-emerald-800'
                                }`}
                              >
                                {smsResult.verdict === 'PHISHING_SCAM' ? (
                                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                                ) : (
                                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                )}
                                {smsResult.headline}
                              </span>

                              <button
                                type="button"
                                onClick={() => speakAlert(smsResult.spoken_text, language)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-[#002970] cursor-pointer"
                              >
                                <Volume2 className="w-3 h-3 text-[#00BAF2]" /> Listen
                              </button>
                            </div>

                            <p className="text-xs text-slate-800 bg-white/85 p-2.5 rounded-xl leading-relaxed">
                              {smsResult.advice}
                            </p>

                            {smsResult.red_flags && smsResult.red_flags.length > 0 && (
                              <ul className="space-y-1 text-[11px] text-rose-800 font-medium">
                                {smsResult.red_flags.map((flag, i) => (
                                  <li key={i}>• {flag}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {trustTab === 'qr' && (
                  <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                    <div className="grid grid-cols-2 bg-slate-200/70 p-1 rounded-xl text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setTab2Mode('qr')}
                        className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          tab2Mode === 'qr' ? 'bg-white text-[#002970] shadow-2xs' : 'text-slate-600'
                        }`}
                      >
                        <ScanLine className="w-3.5 h-3.5 text-[#00BAF2]" /> Check QR Code
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab2Mode('receipt')}
                        className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          tab2Mode === 'receipt' ? 'bg-white text-[#002970] shadow-2xs' : 'text-slate-600'
                        }`}
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#00BAF2]" /> Verify Receipt
                      </button>
                    </div>

                    {tab2Mode === 'qr' && (
                      <>
                        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
                          <div>
                            <h3 className="text-xs font-extrabold text-[#002970]">
                              Inspect Any QR Code Before Scanning
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Detects tampered shop QR stickers, hidden debit amounts, and fake refund QRs.
                            </p>
                          </div>

                          <label className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/40 hover:bg-sky-50 cursor-pointer transition text-center">
                            {qrPreview ? (
                              <img
                                src={qrPreview}
                                alt="Uploaded QR"
                                className="h-28 w-28 object-contain rounded-xl border border-slate-200 bg-white p-1"
                              />
                            ) : (
                              <>
                                <div className="w-10 h-10 rounded-full bg-white text-[#002970] shadow-2xs flex items-center justify-center mb-1.5">
                                  <Upload className="w-5 h-5 text-[#00BAF2]" />
                                </div>
                                <span className="text-xs font-bold text-[#002970]">
                                  Upload QR Photo or Screenshot
                                </span>
                                <span className="text-[10px] text-slate-500 mt-0.5">
                                  PNG, JPG, or WEBP • Decodes hidden UPI payload
                                </span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                setQrFile(file);
                                setQrPreview(file ? URL.createObjectURL(file) : null);
                                setQrScanResult(null);
                                setQrError('');
                              }}
                            />
                          </label>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 mb-1">
                              Or Paste UPI QR String / Handle
                            </label>
                            <input
                              type="text"
                              value={qrLinkInput}
                              onChange={(e) => {
                                setQrLinkInput(e.target.value);
                                setQrScanResult(null);
                                setQrError('');
                              }}
                              placeholder="e.g. upi://pay?pa=merchant@paytm&pn=Shop"
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleScanQr('tampered_qr')}
                              className="py-2 px-2.5 rounded-xl bg-rose-50 hover:bg-rose-100/80 border border-rose-200 text-[10px] font-extrabold text-rose-800 cursor-pointer"
                            >
                              Sample: Tampered Sticker QR
                            </button>
                            <button
                              type="button"
                              onClick={() => handleScanQr('verified_qr')}
                              className="py-2 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-[10px] font-extrabold text-emerald-800 cursor-pointer"
                            >
                              Sample: Kirana Standee QR
                            </button>
                          </div>

                          {qrError && (
                            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                              {qrError}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleScanQr('')}
                            disabled={scanningQr}
                            className="w-full py-3 rounded-xl bg-[#00BAF2] hover:bg-[#00a6d9] disabled:bg-slate-300 text-white font-extrabold text-xs shadow-sm transition cursor-pointer"
                          >
                            {scanningQr ? 'Decoding & Inspecting QR...' : 'Scan & Verify QR Safety'}
                          </button>
                        </div>

                        {qrScanResult && (
                          <div
                            className={`rounded-2xl p-4 border space-y-3 ${
                              qrScanResult.verdict === 'DANGEROUS_QR'
                                ? 'bg-rose-50 border-rose-300'
                                : qrScanResult.verdict === 'VERIFIED_QR'
                                ? 'bg-emerald-50 border-emerald-300'
                                : 'bg-amber-50 border-amber-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                {qrScanResult.verdict === 'DANGEROUS_QR' ? (
                                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                                ) : qrScanResult.verdict === 'VERIFIED_QR' ? (
                                  <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                                ) : (
                                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                                )}
                                <div>
                                  <span
                                    className={`text-xs font-extrabold block ${
                                      qrScanResult.verdict === 'DANGEROUS_QR'
                                        ? 'text-rose-800'
                                        : qrScanResult.verdict === 'VERIFIED_QR'
                                        ? 'text-emerald-900'
                                        : 'text-amber-900'
                                    }`}
                                  >
                                    {qrScanResult.title}
                                  </span>
                                  <span className="text-[10px] font-semibold text-slate-500">
                                    {qrScanResult.decode_source}
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => speakAlert(qrScanResult.spoken_text, language)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-[#002970] shrink-0 cursor-pointer"
                              >
                                <Volume2 className="w-3 h-3 text-[#00BAF2]" /> Listen
                              </button>
                            </div>

                            <div className="bg-white/90 rounded-xl p-2.5 text-xs space-y-1">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Actual Destination</span>
                                <span className="font-bold text-slate-900">{qrScanResult.payee_name}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">UPI Handle</span>
                                <span className="font-mono text-[11px] font-bold text-[#002970]">
                                  {qrScanResult.payee_vpa}
                                </span>
                              </div>
                              {qrScanResult.locked_amount && (
                                <div className="flex justify-between">
                                  <span className="text-slate-500">Embedded Debit</span>
                                  <span className="font-extrabold text-rose-700">
                                    ₹{Number(qrScanResult.locked_amount).toLocaleString('en-IN')}
                                  </span>
                                </div>
                              )}
                            </div>

                            <ul className="space-y-1 text-[11px] text-slate-700">
                              {qrScanResult.findings.map((item, idx) => (
                                <li key={idx}>• {item}</li>
                              ))}
                            </ul>

                            {qrScanResult.safe_to_pay ? (
                              <button
                                type="button"
                                onClick={() => handoffQrToSafePay(qrScanResult)}
                                className="w-full py-2.5 rounded-xl bg-[#002970] hover:bg-[#001d52] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                Proceed to Safe Pay <ArrowRight className="w-3.5 h-3.5 text-[#00BAF2]" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  jumpToGrievanceWithDraft({
                                    type: 'SCAM_REPORT',
                                    utr: '',
                                    amount: qrScanResult.locked_amount || '4999',
                                    payee: qrScanResult.payee_vpa,
                                    note: `Reported tampered/malicious QR code pointing to ${qrScanResult.payee_vpa}.`,
                                  })
                                }
                                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                              >
                                Report Tampered QR in Grievance
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {tab2Mode === 'receipt' && (
                      <>
                        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
                          <div>
                            <h3 className="text-xs font-extrabold text-[#002970]">
                              Verify Customer Payment Screenshot
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Checks screenshot metadata for spoofed overlays and verifies the 12-digit UTR in Soundbox.
                            </p>
                          </div>

                          <label className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/40 hover:bg-sky-50 cursor-pointer transition text-center">
                            {receiptPreview ? (
                              <img
                                src={receiptPreview}
                                alt="Payment receipt"
                                className="h-28 object-contain rounded-xl border border-slate-200 bg-white p-1"
                              />
                            ) : (
                              <>
                                <div className="w-10 h-10 rounded-full bg-white text-[#002970] shadow-2xs flex items-center justify-center mb-1.5">
                                  <Camera className="w-5 h-5 text-[#00BAF2]" />
                                </div>
                                <span className="text-xs font-bold text-[#002970]">
                                  Upload Payment Confirmation Screenshot
                                </span>
                                <span className="text-[10px] text-slate-500 mt-0.5">
                                  Detects spoofed UPI receipt apps &amp; edited amounts
                                </span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                setReceiptFile(file);
                                setReceiptPreview(file ? URL.createObjectURL(file) : null);
                                setReceiptResult(null);
                                setReceiptError('');
                              }}
                            />
                          </label>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                                12-Digit UTR / Ref No.
                              </label>
                              <input
                                type="text"
                                maxLength={12}
                                value={utrInput}
                                onChange={(e) => {
                                  setUtrInput(e.target.value.replace(/\D/g, ''));
                                  setReceiptResult(null);
                                }}
                                placeholder="e.g. 634918274610"
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                                Claimed Amount (₹)
                              </label>
                              <input
                                type="number"
                                value={claimedAmountInput}
                                onChange={(e) => {
                                  setClaimedAmountInput(e.target.value);
                                  setReceiptResult(null);
                                }}
                                placeholder="480"
                                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleVerifyReceipt('genuine_receipt')}
                              className="py-2 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 text-[10px] font-extrabold text-emerald-800 cursor-pointer"
                            >
                              Sample: Genuine Soundbox
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVerifyReceipt('fake_receipt')}
                              className="py-2 px-2.5 rounded-xl bg-rose-50 hover:bg-rose-100/80 border border-rose-200 text-[10px] font-extrabold text-rose-800 cursor-pointer"
                            >
                              Sample: Spoofed Receipt
                            </button>
                          </div>

                          {receiptError && (
                            <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                              {receiptError}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => handleVerifyReceipt('')}
                            disabled={verifyingReceipt}
                            className="w-full py-3 rounded-xl bg-[#002970] hover:bg-[#001d52] disabled:bg-slate-300 text-white font-extrabold text-xs shadow-sm transition cursor-pointer"
                          >
                            {verifyingReceipt ? 'Running Image & UTR Forensics...' : 'Verify Receipt Authenticity'}
                          </button>
                        </div>

                        {receiptResult && (
                          <div
                            className={`rounded-2xl p-4 border space-y-3 ${
                              receiptResult.verdict === 'GENUINE_SETTLED'
                                ? 'bg-emerald-50 border-emerald-300'
                                : receiptResult.verdict === 'FAKE_RECEIPT'
                                ? 'bg-rose-50 border-rose-300'
                                : 'bg-amber-50 border-amber-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                {receiptResult.verdict === 'GENUINE_SETTLED' ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                ) : receiptResult.verdict === 'FAKE_RECEIPT' ? (
                                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                                ) : (
                                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                                )}
                                <div>
                                  <span
                                    className={`text-xs font-extrabold block ${
                                      receiptResult.verdict === 'GENUINE_SETTLED'
                                        ? 'text-emerald-900'
                                        : receiptResult.verdict === 'FAKE_RECEIPT'
                                        ? 'text-rose-800'
                                        : 'text-amber-900'
                                    }`}
                                  >
                                    {receiptResult.title}
                                  </span>
                                  <span className="text-[10px] font-mono font-bold text-slate-500">
                                    UTR: {receiptResult.utr}
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => speakAlert(receiptResult.spoken_text, language)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-[#002970] shrink-0 cursor-pointer"
                              >
                                <Volume2 className="w-3 h-3 text-[#00BAF2]" /> Listen
                              </button>
                            </div>

                            <p className="text-xs text-slate-800 font-medium bg-white/90 p-2.5 rounded-xl leading-relaxed">
                              {receiptResult.summary}
                            </p>

                            <ul className="space-y-1 text-[11px] text-slate-700">
                              {receiptResult.forensic_notes.map((note, idx) => (
                                <li key={idx}>• {note}</li>
                              ))}
                            </ul>

                            {receiptResult.verdict !== 'GENUINE_SETTLED' && (
                              <button
                                type="button"
                                onClick={() =>
                                  jumpToGrievanceWithDraft({
                                    type: 'FAKE_RECEIPT',
                                    utr: receiptResult.utr,
                                    amount: receiptResult.claimed_amount || '1500',
                                    payee: 'Fake Receipt Presenter',
                                    note: `Customer showed unverified/spoofed payment screenshot with UTR ${receiptResult.utr}.`,
                                  })
                                }
                                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                              >
                                Log Fake Receipt Incident in Grievance
                              </button>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {trustTab === 'grievance' && (
                  <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                    {activeTicket ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setActiveTicketId(null)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#002970] hover:text-[#00BAF2] cursor-pointer"
                          >
                            <PlusCircle className="w-3.5 h-3.5" /> File Another Dispute
                          </button>
                          <span className="text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-full bg-sky-100 text-[#002970]">
                            {activeTicket.ticket_id}
                          </span>
                        </div>

                        <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span
                                className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full mb-1 ${
                                  activeTicket.issue_type === 'STUCK_DEBIT'
                                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {activeTicket.sla_badge}
                              </span>
                              <h3 className="text-sm font-extrabold text-slate-900">
                                {activeTicket.category_label} • ₹{activeTicket.amount.toLocaleString('en-IN')}
                              </h3>
                              <p className="text-[11px] text-slate-500">
                                UTR {activeTicket.utr} • {activeTicket.created_at}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => speakAlert(activeTicket.spoken_text, language)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[10px] font-bold text-[#002970] shrink-0 cursor-pointer"
                            >
                              <Volume2 className="w-3 h-3 text-[#00BAF2]" /> Listen
                            </button>
                          </div>

                          <p className="text-xs text-slate-700 bg-[#F4FAFF] p-3 rounded-xl leading-relaxed border border-sky-100">
                            {activeTicket.sla_detail}
                          </p>

                          <div className="space-y-2.5 pt-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-extrabold text-[#002970]">
                                Live Resolution Status
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdvanceTicketStage(activeTicket.ticket_id)}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#00BAF2] hover:text-[#002970] cursor-pointer"
                              >
                                <RefreshCw className="w-3 h-3" /> Simulate Bank Update
                              </button>
                            </div>

                            <div className="space-y-2">
                              {activeTicket.steps.map((step, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between text-[11px] p-2 rounded-xl bg-slate-50 border border-slate-100"
                                >
                                  <span
                                    className={`flex items-center gap-2 font-bold ${
                                      step.status === 'DONE'
                                        ? 'text-emerald-700'
                                        : step.status === 'ACTIVE'
                                        ? 'text-[#002970]'
                                        : 'text-slate-400'
                                    }`}
                                  >
                                    {step.status === 'DONE' ? (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    ) : step.status === 'ACTIVE' ? (
                                      <Activity className="w-3.5 h-3.5 text-[#00BAF2] animate-pulse shrink-0" />
                                    ) : (
                                      <Clock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                    )}
                                    <span>{step.title}</span>
                                  </span>
                                  <span className="text-[10px] font-semibold text-slate-500 shrink-0 ml-2">
                                    {step.time}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {activeTicket.cybercrime_packet && (
                            <div className="pt-2 border-t border-slate-200/80 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-extrabold text-rose-800 flex items-center gap-1">
                                  <PhoneForwarded className="w-3.5 h-3.5 text-rose-600" />
                                  1930 Cybercrime &amp; Freeze Packet
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy1930Packet(activeTicket.cybercrime_packet)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" />
                                  {copied1930 ? 'Copied!' : 'Copy Dossier'}
                                </button>
                              </div>
                              <pre className="text-[10px] font-mono bg-rose-50/70 border border-rose-200 rounded-xl p-2.5 text-slate-800 whitespace-pre-wrap leading-relaxed">
                                {activeTicket.cybercrime_packet}
                              </pre>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleSubmitGrievance}
                        className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 space-y-3"
                      >
                        <div>
                          <h3 className="text-xs font-extrabold text-[#002970]">
                            Raise Instant UPI Dispute or Fraud Freeze
                          </h3>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Auto-tracks RBI T+1 reversals or builds a 1930 cybercrime freeze dossier.
                          </p>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'STUCK_DEBIT', label: 'Stuck Debit' },
                            { id: 'SCAM_REPORT', label: 'Scam / Fraud' },
                            { id: 'FAKE_RECEIPT', label: 'Fake Receipt' },
                          ].map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setGrvType(cat.id)}
                              className={`py-2 px-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                                grvType === cat.id
                                  ? 'bg-[#002970] text-white border-[#002970]'
                                  : 'bg-slate-50 text-slate-600 border-slate-200'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">
                              Transaction UTR
                            </label>
                            <input
                              type="text"
                              maxLength={12}
                              value={grvUtr}
                              onChange={(e) => setGrvUtr(e.target.value.replace(/\D/g, ''))}
                              placeholder="Auto or 12-digit UTR"
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">
                              Disputed Amount (₹)
                            </label>
                            <input
                              type="number"
                              min="1"
                              value={grvAmount}
                              onChange={(e) => setGrvAmount(e.target.value)}
                              placeholder="Enter amount"
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            Recipient / Suspect UPI Handle
                          </label>
                          <input
                            type="text"
                            value={grvPayee}
                            onChange={(e) => setGrvPayee(e.target.value)}
                            placeholder="e.g. refund-helpdesk99@okaxis"
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#00BAF2]"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 mb-1">
                            What Happened?
                          </label>
                          <textarea
                            rows={2}
                            value={grvDesc}
                            onChange={(e) => setGrvDesc(e.target.value)}
                            placeholder="Describe the stuck payment, scam call, or fake receipt..."
                            className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#00BAF2]"
                          />
                        </div>

                        {grievanceError && (
                          <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                            {grievanceError}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={filingGrievance}
                          className="w-full py-3 rounded-xl bg-[#00BAF2] hover:bg-[#00a6d9] disabled:bg-slate-300 text-white font-extrabold text-xs shadow-sm transition cursor-pointer"
                        >
                          {filingGrievance
                            ? 'Registering Dispute & SLA...'
                            : grvType === 'STUCK_DEBIT'
                            ? 'Raise RBI T+1 Auto-Reversal Ticket'
                            : 'Generate Freeze & 1930 Recovery Ticket'}
                        </button>
                      </form>
                    )}

                    {ticketsList.length > 0 && !activeTicket && (
                      <div className="space-y-2">
                        <span className="block text-[11px] font-bold text-slate-500">
                          Your Active Tickets ({ticketsList.length})
                        </span>
                        {ticketsList.map((t) => (
                          <button
                            key={t.ticket_id}
                            type="button"
                            onClick={() => setActiveTicketId(t.ticket_id)}
                            className="w-full bg-white hover:border-[#00BAF2] rounded-2xl p-3 border border-slate-200 text-left flex items-center justify-between gap-2 transition cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-mono font-extrabold text-[#002970]">
                                  {t.ticket_id}
                                </span>
                                <span className="text-[10px] font-bold text-slate-500">
                                  - ₹{t.amount.toLocaleString('en-IN')}
                                </span>
                              </div>
                              <p className="text-xs font-bold text-slate-800 truncate mt-0.5">
                                {t.category_label}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {homeSection === 'voice' && (
              <div className="flex-1 flex flex-col overflow-hidden bg-[#F5F7FA]">
                <div className="bg-white px-4 py-2.5 border-b border-slate-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-extrabold text-[#002970]">
                      Paytm Voice Sahayak • Groq RAG
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const next = !autoVoiceReply;
                      setAutoVoiceReply(next);
                      if (!next) {
                        audioRef.current?.pause();
                        window.speechSynthesis?.cancel();
                      }
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                      autoVoiceReply
                        ? 'bg-sky-50 border-[#00BAF2] text-[#002970]'
                        : 'bg-slate-100 border-slate-200 text-slate-500'
                    }`}
                  >
                    {autoVoiceReply ? <Volume2 className="w-3 h-3 text-[#00BAF2]" /> : <VolumeX className="w-3 h-3" />}
                    {autoVoiceReply ? 'Voice Reply On' : 'Muted'}
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                          msg.sender === 'user'
                            ? 'bg-[#002970] text-white rounded-br-sm font-medium'
                            : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                        }`}
                      >
                        <p>{msg.text}</p>

                        {msg.sender === 'bot' && msg.ragSources && msg.ragSources.length > 0 && (
                          <div className="mt-2 pt-1.5 border-t border-slate-100 flex flex-wrap gap-1">
                            {msg.ragSources.map((src, i) => (
                              <span
                                key={i}
                                className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600"
                              >
                                RAG: {src}
                              </span>
                            ))}
                          </div>
                        )}

                        {msg.sender === 'bot' && msg.spokenText && (
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => speakAlert(msg.spokenText, msg.lang || language)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-[#002970] text-[10px] font-bold hover:bg-sky-100 cursor-pointer"
                            >
                              <Volume2 className="w-3 h-3 text-[#00BAF2]" /> Listen
                            </button>
                            {msg.engine && (
                              <span className="text-[9px] font-semibold text-slate-400">
                                {msg.engine}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {msg.ticket && (
                        <div className="mt-2 w-[88%] bg-white rounded-2xl p-3.5 border-2 border-sky-200 shadow-xs space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full bg-sky-100 text-[#002970]">
                              {msg.ticket.ticket_id}
                            </span>
                            <span className="text-[10px] font-extrabold text-emerald-700">
                              ₹{msg.ticket.amount.toLocaleString('en-IN')}
                            </span>
                          </div>

                          <div>
                            <div className="text-xs font-extrabold text-slate-900">
                              {msg.ticket.category_label}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{msg.ticket.sla_badge}</div>
                          </div>

                          {msg.ticket.cybercrime_packet && (
                            <button
                              type="button"
                              onClick={() => handleCopy1930Packet(msg.ticket.cybercrime_packet)}
                              className="w-full py-1.5 rounded-xl bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Copy className="w-3 h-3" />
                              {copied1930 ? '1930 Freeze Dossier Copied!' : 'Copy 1930 Freeze Packet'}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setActiveTicketId(msg.ticket.ticket_id);
                              setTrustTab('grievance');
                              setHomeSection('trust');
                            }}
                            className="w-full py-2 rounded-xl bg-[#002970] text-white text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            Open Live Tracker <ArrowRight className="w-3 h-3 text-[#00BAF2]" />
                          </button>
                        </div>
                      )}

                      {msg.emiExtension && (
                        <div className="mt-2 w-[88%] bg-emerald-50/90 rounded-2xl p-3.5 border border-emerald-200 space-y-1.5 text-xs">
                          <div className="flex items-center gap-1.5 font-extrabold text-emerald-900">
                            <CalendarClock className="w-4 h-4 text-emerald-600" />
                            <span>{msg.emiExtension.plan_name}</span>
                          </div>
                          <div className="flex justify-between text-[11px] text-slate-700 pt-1">
                            <span>New Due Date</span>
                            <span className="font-extrabold text-[#002970]">{msg.emiExtension.new_due_date}</span>
                          </div>
                          <div className="flex justify-between text-[11px] text-slate-700">
                            <span>Penalty / Late Fee</span>
                            <span className="font-bold text-emerald-700">{msg.emiExtension.late_fee}</span>
                          </div>
                          <div className="flex justify-between text-[11px] text-slate-700">
                            <span>Credit Score</span>
                            <span className="font-bold text-emerald-700">{msg.emiExtension.credit_score_impact}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {isSendingChat && (
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs text-slate-500">
                      <Activity className="w-3.5 h-3.5 text-[#00BAF2] animate-spin" />
                      <span>Searching RBI &amp; Paytm policies...</span>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>

                <div className="px-3 pt-2 pb-1.5 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto shrink-0">
                  {(VOICE_SUGGESTIONS[language] || VOICE_SUGGESTIONS.en).map((promptText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendAssistantMessage(promptText)}
                      className="px-2.5 py-1 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[10px] font-bold text-[#002970] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {promptText}
                    </button>
                  ))}
                </div>

                {micNotice && (
                  <div className="px-4 py-1.5 bg-amber-50 text-amber-900 text-[10px] font-bold text-center border-t border-amber-200 shrink-0">
                    {micNotice}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendAssistantMessage(chatInput);
                  }}
                  className="bg-white p-3 border-t border-slate-200 flex items-center gap-2 shrink-0"
                >
                  <button
                    type="button"
                    onClick={toggleVoiceMic}
                    title="Speak in Hindi, Kannada, or English"
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition cursor-pointer ${
                      isListeningMic
                        ? 'bg-rose-600 text-white animate-pulse shadow-md'
                        : 'bg-[#002970] hover:bg-[#001d52] text-white'
                    }`}
                  >
                    {isListeningMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#00BAF2]" />}
                  </button>

                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={
                      language === 'hi'
                        ? 'Bolein ya Hindi/English mein likhein...'
                        : language === 'kn'
                        ? 'Maatanadi athava Kannada/English nalli bareyiri...'
                        : 'Speak or type your issue...'
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#00BAF2] focus:bg-white"
                  />

                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isSendingChat}
                    className="w-10 h-10 rounded-full bg-[#00BAF2] hover:bg-[#00a6d9] disabled:bg-slate-300 text-white flex items-center justify-center shrink-0 transition cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {homeSection === 'bundle' && (
              <PartnerMoneyBundle
                apiBase={API_BASE}
                language={language}
                currentUser={currentUser}
                ticketsList={ticketsList}
                onSpeak={speakAlert}
                onOpenVoice={openVoiceAssistant}
                onOpenTrustGrievance={(draft) => {
                  jumpToGrievanceWithDraft(draft);
                  setHomeSection('trust');
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}