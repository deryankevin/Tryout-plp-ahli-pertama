const fs = require('fs');

function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalizeStem(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SEEN_STEMS = new Set();

function buildPartQuestions(part, count, mode, namespace) {
  const rng = mulberry32(hashSeed(`${namespace}_${part}_${count}`));
  const questions = [];
  let guard = 0;

  const actors = ['kepala lab', 'koordinator praktikum', 'analis mutu', 'petugas K3', 'staf arsip', 'penanggung jawab alat'];
  const norms = ['Pancasila', 'UUD 1945', 'NKRI', 'Bhinneka Tunggal Ika', 'Integritas', 'Bela Negara', 'Bahasa Negara'];
  const instruments = ['spektrofotometer UV-Vis', 'neraca analitik', 'pH meter', 'autoklaf', 'HPLC', 'turbidimeter'];
  const reagents = ['H2SO4 pekat', 'HNO3', 'kloroform', 'etanol', 'NaOH', 'metanol'];

  while (questions.length < count && guard < count * 20) {
    guard++;
    const i = questions.length + 1;
    const tier = Math.ceil((i / count) * 3) || 1;
    const actor = actors[(i * 3 + guard) % actors.length];

    let topic = '';
    let reference = '';
    let questionText = '';
    let svg = '';
    let options = [];
    let scores = [5, 0, 0, 0];
    let rationale = '';

    if (part === 'TWK') {
      topic = norms[(i * 7 + guard) % norms.length];
      reference = `SKD TWK • ${topic}`;
      questionText = `Dalam pengelolaan layanan laboratorium di unit kerja, ${actor} menghadapi kasus #${i} terkait ${topic} dengan kendala dokumen dan koordinasi lintas bagian. Sikap paling tepat adalah...`;
      options = [
        'Menegakkan aturan tertulis, menjaga transparansi, dan mencatat dasar pertimbangan',
        'Mengambil jalan pintas informal agar proses cepat selesai',
        'Menunda layanan tanpa kejelasan dasar hukum',
        'Mengalihkan tanggung jawab tanpa verifikasi'
      ];
      rationale = `Kepatuhan pada ${topic} menuntut akuntabilitas, kejelasan dasar aturan, dan keadilan publik.`;
    } else if (part === 'TIU') {
      const mod = i % 3;
      if (mod === 0) {
        topic = 'Silogisme & Fallacy';
        reference = 'SKD TIU • Deduksi';
        questionText = `Premis ke-${i}: Jika prosedur kalibrasi terpenuhi, maka sertifikat terbit. Pada kasus uji ini, sertifikat terbit dengan catatan pengecualian #${i}. Evaluasi yang tepat adalah...`;
        options = [
          'Tidak dapat dipastikan mutlak karena berpotensi affirming the consequent',
          'Pasti sah tanpa perlu meninjau syarat awal',
          'Membatalkan seluruh prosedur secara otomatis',
          'Menunjukkan premis saling bertentangan'
        ];
        rationale = 'Konsekuen yang muncul tidak selalu membuktikan anteseden terpenuhi secara tunggal.';
      } else if (mod === 1) {
        topic = 'Numerik & Deret';
        reference = 'SKD TIU • Kuantitatif';
        const base = 2 + (i % 13);
        const step = 3 + ((i * 2) % 7);
        const seq = [base, base + step, base + step * 2, base + step * 3];
        const next = base + step * 4;
        questionText = `Tentukan suku berikutnya dari barisan: ${seq.join(', ')}, ...`;
        options = [String(next), String(next + step), String(next - 1), String(next * 2)];
        rationale = `Selisih tetap b = ${step}, sehingga suku ke-5 adalah ${next}.`;
      } else {
        topic = 'Figural Serial';
        reference = 'SKD TIU • SVG Multi-Panel';
        const deg = ((i * 45) % 315) || 45;
        questionText = `Perhatikan pola rotasi ${deg} derajat searah jarum jam pada deret panel berikut. Kesimpulan transformasi yang tepat adalah...`;
        svg = `<svg viewBox="0 0 220 80" role="img" aria-label="Figural ${i}"><rect x="4" y="6" width="64" height="68" rx="6" fill="#fff" stroke="#cbd5e1"/><circle cx="36" cy="40" r="18" fill="none" stroke="#1d4ed8" stroke-width="2.5"/><line x1="36" y1="40" x2="54" y2="40" stroke="#dc2626" stroke-width="2.5"/><rect x="78" y="6" width="64" height="68" rx="6" fill="#fff" stroke="#cbd5e1"/><circle cx="110" cy="40" r="18" fill="none" stroke="#1d4ed8" stroke-width="2.5"/><line x1="110" y1="40" x2="110" y2="58" stroke="#dc2626" stroke-width="2.5"/><rect x="152" y="6" width="64" height="68" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4 3"/><text x="184" y="47" text-anchor="middle" font-size="20" fill="#475569">?</text></svg>`;
        options = [
          'Rotasi mempertahankan bentuk dasar dan konsistensi penanda',
          'Pencerminan menghapus seluruh penanda arah',
          'Bentuk berubah menjadi persegi tanpa dasar aturan',
          'Penanda keluar dari bidang acuan'
        ];
        rationale = 'Transformasi figural menjaga geometri inti sambil mengikuti arah rotasi.';
      }
    } else if (part === 'TKP') {
      topic = ['Pelayanan Publik', 'Jejaring Kerja', 'Sosial Budaya', 'TIK', 'Profesionalisme', 'Anti-Radikalisme'][i % 6];
      reference = `SKD TKP • ${topic}`;
      questionText = `Saat terjadi kendala layanan pada skenario #${i} yang melibatkan ${actor}, tindakan yang paling tepat adalah...`;
      options = [
        'Melayani sesuai SOP, memberi estimasi jelas, lalu eskalasi & dokumentasi',
        'Menjelaskan batas aturan dengan sopan dan memberi jadwal pengganti',
        'Mengalihkan ke rekan tanpa catatan tindak lanjut',
        'Meminta menunggu tanpa pembaruan status'
      ];
      scores = [5, 4, 3, 1];
      rationale = 'Skor tertinggi diberikan pada respons proaktif, transparan, dan terdokumentasi.';
    } else {
      const inst = instruments[i % instruments.length];
      const reag = reagents[(i * 3) % reagents.length];
      topic = ['RKB & Inventaris', 'Kalibrasi Instrumen', 'K3, SDS & Limbah B3', 'ISO/IEC 17025', 'Green Chemistry'][i % 5];
      reference = `SKB PLP • ${topic}`;
      questionText = `Sebagai PLP Ahli Pertama pada kasus #${i} (${topic}), saat mengoperasikan ${inst} dengan ${reag}, langkah paling tepat adalah...`;
      options = [
        'Mengisolasi ketidaksesuaian, memeriksa SDS & log kalibrasi, lalu melapor',
        'Melanjutkan pengujian dengan estimasi pribadi tanpa pencatatan',
        'Membuang sisa reagen ke saluran umum agar cepat selesai',
        'Menunggu audit tahunan berikutnya'
      ];
      rationale = 'Prinsip ISO/IEC 17025 dan K3 mewajibkan isolasi penyimpangan serta ketertelusuran.';
    }

    const stemKey = `${mode}|${part}|${normalizeStem(questionText)}`;
    if (SEEN_STEMS.has(stemKey)) continue;
    SEEN_STEMS.add(stemKey);

    const answerIndex = scores.indexOf(Math.max(...scores));
    questions.push({
      id: `${namespace}_${part}_${String(i).padStart(3, '0')}`,
      tier,
      mode,
      part,
      topic,
      reference,
      question: questionText,
      svg,
      options,
      scores,
      answerIndex,
      rationale
    });
  }

  return questions;
}

function writeJson(filename, payload) {
  fs.writeFileSync(filename, JSON.stringify(payload, null, 2), 'utf8');
}

const twk250 = buildPartQuestions('TWK', 250, 'latihan', 'LAT250');
const tiu250 = buildPartQuestions('TIU', 250, 'latihan', 'LAT250');
const skb250 = buildPartQuestions('SKB', 250, 'latihan', 'LAT250');

// 400 soal CAT terpisah (100 per bagian: TWK, TIU, TKP, SKB)
const cat400 = [
  ...buildPartQuestions('TWK', 100, 'cat', 'CAT400'),
  ...buildPartQuestions('TIU', 100, 'cat', 'CAT400'),
  ...buildPartQuestions('TKP', 100, 'cat', 'CAT400'),
  ...buildPartQuestions('SKB', 100, 'cat', 'CAT400')
];

writeJson('SKD_TWK_250.json', { category: 'SKD_TWK', mode: 'latihan', questions: twk250 });
writeJson('SKD_TIU_250.json', { category: 'SKD_TIU', mode: 'latihan', questions: tiu250 });
writeJson('SKB_PLP_250.json', { category: 'SKB_PLP', mode: 'latihan', questions: skb250 });
writeJson('CAT_SIMULASI_400.json', { category: 'CAT_SIMULASI', mode: 'cat', questions: cat400 });

console.log('Selesai:', {
  TWK: twk250.length,
  TIU: tiu250.length,
  SKB: skb250.length,
  CAT: cat400.length
});
