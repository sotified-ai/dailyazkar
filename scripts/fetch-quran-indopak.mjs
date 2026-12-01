import fs from 'fs';
import path from 'path';

const outDir = path.resolve(import.meta.dirname, '..', 'client', 'public', 'data', 'quran-indopak');
const INDO_PAK_BISMILLAH = 'بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ';

async function generate() {
    console.log('Fetching IndoPak script Quran verses from Quran.com API...');
    const res = await fetch('https://api.quran.com/api/v4/quran/verses/indopak');
    if (!res.ok) {
        throw new Error(`Failed to fetch IndoPak verses: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    const bySurah = {};

    for (const verse of data.verses) {
        const [surahStr, ayahStr] = verse.verse_key.split(':');
        const surahNum = Number(surahStr);
        if (!bySurah[surahNum]) {
            bySurah[surahNum] = {};
        }
        bySurah[surahNum][ayahStr] = verse.text_indopak.replace(/^\uFEFF/, '').trim();
    }

    fs.mkdirSync(outDir, { recursive: true });

    let totalVerses = 0;
    for (let s = 1; s <= 114; s++) {
        const verses = bySurah[s];
        if (!verses) {
            throw new Error(`Missing verses for surah ${s}`);
        }
        totalVerses += Object.keys(verses).length;

        const payload = {
            bismillah: s === 9 ? '' : INDO_PAK_BISMILLAH,
            verses,
        };

        fs.writeFileSync(
            path.join(outDir, `${s}.json`),
            JSON.stringify(payload),
            'utf8',
        );
    }

    console.log(`Successfully wrote 114 IndoPak surah JSON files (${totalVerses} verses) to ${outDir}`);
}

generate().catch((err) => {
    console.error(err);
    process.exit(1);
});

