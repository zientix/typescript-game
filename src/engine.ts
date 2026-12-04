export const STAN_WERSJA = 1;

export const MAX_HP = 6;

export interface Stan {
    mapa: number[];
    pozycja: number;
    pokoj: number;
    hp: number;
    klucz: boolean;
    serca: number;
    bomby: number;
    monety: number;
    lzyDucha: boolean;
    przekletyAmulet: boolean;
    unik: boolean;
    unikUzyty: boolean;
    spokojWrog: string;
    spokojHp: number;
    crazyHp: number;
    bossHp: number;
    spokojNagroda: boolean;
    skarbiecZebrany: boolean;
    crazyNagroda: boolean;
    bossNagroda: boolean;
    drzwiOtwarte: boolean;
    bossPokonany: boolean;
    koniec: boolean;
    wygrana: boolean;
}

export interface Wynik {
    stan: Stan;
    komunikat: string;
}

interface Pokoj {
    id: number;
    nazwa: string;
    opis: string;
}

interface Wrog {
    nazwa: string;
    hp: number;
    obrazenia: number;
}

interface AktywnyWrog extends Wrog {
    klucz: "spokojHp" | "crazyHp" | "bossHp";
    typ: string;
}

export const pokoje: Pokoj[] = [
    { id: 1, nazwa: "Intro", opis: "Tutaj zaczyna się Twój koszmar." },
    { id: 2, nazwa: "Spokój", opis: "Ciche pomieszczenie, w którym coś się czai." },
    { id: 3, nazwa: "Skarbiec", opis: "Dwie skrzynie, ale otworzyć możesz tylko jedną." },
    { id: 4, nazwa: "Sklep", opis: "Tutaj handlarz oferuje ulepszenia za monety." },
    { id: 5, nazwa: "Crazy", opis: "Większe ryzyko, silny potwór i lepsze łupy." },
    { id: 6, nazwa: "Bossman", opis: "Legowisko mega bossa lochów." },
    { id: 7, nazwa: "Wyjście", opis: "Zamknięte drzwi, a za nimi wolność." }
];

const wrogowie: Record<string, Wrog> = {
    placzek: { nazwa: "Płaczek", hp: 2, obrazenia: 1 },
    skoczek: { nazwa: "Skoczek", hp: 3, obrazenia: 1 },
    pelzacz: { nazwa: "Pełzacz", hp: 3, obrazenia: 1 },
    demon: { nazwa: "Demon", hp: 5, obrazenia: 2 },
    boss: { nazwa: "Boss", hp: 9, obrazenia: 2 }
};

export const ceny: Record<string, number> = { serce: 3, bomba: 4, lzy: 7, amulet: 6 };

function losowy(tablica: string[]): string {
    return tablica[Math.floor(Math.random() * tablica.length)];
}

function losujMape(): number[] {
    const srodek = [2, 3, 4, 5, 6];
    for (let i = srodek.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [srodek[i], srodek[j]] = [srodek[j], srodek[i]];
    }
    return [1, ...srodek, 7];
}

export function stanPoczatkowy(): Stan {
    const mapa = losujMape();
    const spokojWrog = losowy(["placzek", "skoczek", "pelzacz"]);

    return {
        mapa,
        pozycja: 0,
        pokoj: mapa[0],
        hp: MAX_HP, // hp
        klucz: false, // do otwierania drzwi czy skrzynek
        serca: 1,
        bomby: 1, // nie trzeba tlumaczyc
        monety: 5, // waluta
        lzyDucha: false, // wieksza sila ataku
        przekletyAmulet: false, // ryzykowne ulepszenie
        unik: false,
        unikUzyty: false,
        spokojWrog,
        spokojHp: wrogowie[spokojWrog].hp,
        crazyHp: wrogowie.demon.hp,
        bossHp: wrogowie.boss.hp,
        spokojNagroda: false,
        skarbiecZebrany: false,
        crazyNagroda: false,
        bossNagroda: false,
        drzwiOtwarte: false,
        bossPokonany: false,
        koniec: false,
        wygrana: false
    };
}

export function czyStan(stan: any): boolean {
    if (!stan || typeof stan !== "object" || Array.isArray(stan)) {
        return false;
    }

    const {
        mapa, pozycja, pokoj, hp, klucz, serca, bomby, monety,
        lzyDucha, przekletyAmulet, unik, unikUzyty, spokojWrog,
        spokojHp, crazyHp, bossHp, spokojNagroda, skarbiecZebrany,
        crazyNagroda, bossNagroda, drzwiOtwarte, bossPokonany,
        koniec, wygrana
    } = stan;

    if (!Array.isArray(mapa) || mapa.length !== 7) return false;
    if (![1, 2, 3, 4, 5, 6, 7].every(id => mapa.includes(id))) return false;
    if (mapa[0] !== 1 || mapa[6] !== 7) return false;

    if (!Number.isInteger(pozycja) || pozycja < 0 || pozycja > 6) return false;
    if (pokoj !== mapa[pozycja]) return false;
    if (!Number.isInteger(hp) || hp < 0 || hp > MAX_HP) return false; // hp to liczba miedzy 0 a MAKS
    if (!Number.isInteger(serca) || serca < 0) return false;
    if (!Number.isInteger(bomby) || bomby < 0) return false; // liczba bomb nie jest ujemna
    if (!Number.isInteger(monety) || monety < 0) return false; // liczba monet nie jest ujemna
    if (serca > 99 || bomby > 99 || monety > 999) return false;

    const flagi = [
        klucz, lzyDucha, przekletyAmulet, unik, unikUzyty, spokojNagroda,
        skarbiecZebrany, crazyNagroda, bossNagroda, drzwiOtwarte,
        bossPokonany, koniec, wygrana
    ];
    if (!flagi.every(x => typeof x === "boolean")) return false; //czy wszystkie boole to faktycznie booleany

    if (!["placzek", "skoczek", "pelzacz"].includes(spokojWrog)) return false;
    if (!Number.isInteger(spokojHp) || spokojHp < 0 || spokojHp > wrogowie[spokojWrog].hp) return false;
    if (!Number.isInteger(crazyHp) || crazyHp < 0 || crazyHp > wrogowie.demon.hp) return false;
    if (!Number.isInteger(bossHp) || bossHp < 0 || bossHp > wrogowie.boss.hp) return false;

    if (bossPokonany !== (bossHp === 0)) return false;
    if (spokojNagroda && spokojHp !== 0) return false;
    if (crazyNagroda && crazyHp !== 0) return false;
    if (bossNagroda && bossHp !== 0) return false;
    if (skarbiecZebrany && !lzyDucha && !przekletyAmulet) return false;
    if (klucz && !spokojNagroda) return false;
    if (drzwiOtwarte && !bossPokonany) return false;

    if (wygrana && (!koniec || pokoj !== 7 || !bossPokonany || !drzwiOtwarte)) return false; // jak gracz wygral to musi byc gra zakonczona + pokoj 7
    if (hp === 0 && (!koniec || wygrana)) return false; // musi byc zakonczona jak jest 0hp
    if (koniec && !wygrana && hp !== 0) return false;

    if (unik && !unikUzyty) return false;
    if (unikUzyty && !aktywnyWrog(stan)) return false;

    return true;
}

export function aktywnyWrog(stan: Stan): AktywnyWrog | null {
    if (stan.pokoj === 2 && stan.spokojHp > 0) {
        return { klucz: "spokojHp", typ: stan.spokojWrog, ...wrogowie[stan.spokojWrog] };
    }
    if (stan.pokoj === 5 && stan.crazyHp > 0) {
        return { klucz: "crazyHp", typ: "demon", ...wrogowie.demon };
    }
    if (stan.pokoj === 6 && stan.bossHp > 0) {
        return { klucz: "bossHp", typ: "boss", ...wrogowie.boss };
    }
    return null;
}

function sprawdzSmierc(stan: Stan, komunikat: string): Wynik {
    if (stan.hp > 0) return { stan, komunikat };

    return {
        stan: { ...stan, hp: 0, koniec: true, wygrana: false, unik: false, unikUzyty: false },
        komunikat: komunikat + " Zginąłeś w mrokach piwnicy... PRZEGRANA!"
    };
}

function ruch(stanPrzed: Stan, kierunek: string): Wynik {
    const wrog = aktywnyWrog(stanPrzed);
    if (wrog) {
        return { stan: stanPrzed, komunikat: `${wrog.nazwa} blokuje przejście. Najpierw go pokonaj.` };
    }

    const nowaPozycja = stanPrzed.pozycja + (kierunek === "lewo" ? -1 : 1);
    if (nowaPozycja < 0 || nowaPozycja >= stanPrzed.mapa.length) {
        return { stan: stanPrzed, komunikat: `Ściana! Brak przejścia w kierunku: ${kierunek}.` };
    }

    const pokoj = pokoje.find(p => p.id === stanPrzed.mapa[nowaPozycja])!;
    const nowyStan = { ...stanPrzed, pozycja: nowaPozycja, pokoj: pokoj.id, unik: false };
    let komunikat = `Wkraczasz do pokoju: ${pokoj.nazwa}. ${pokoj.opis}`;

    const nowyWrog = aktywnyWrog(nowyStan);
    if (nowyWrog) komunikat += ` Drogę blokuje ${nowyWrog.nazwa} (${nowyStan[nowyWrog.klucz]} HP)!`;

    return { stan: nowyStan, komunikat };
}

function atakuj(stanPrzed: Stan): Wynik {
    const wrog = aktywnyWrog(stanPrzed);
    if (!wrog) {
        return { stan: stanPrzed, komunikat: "Nie ma tu kogo atakować." };
    }

    let sila = 1;
    if (stanPrzed.lzyDucha) sila++;
    if (stanPrzed.przekletyAmulet) sila++;

    const hpWroga = Math.max(0, stanPrzed[wrog.klucz] - sila);
    const nowyStan = { ...stanPrzed, [wrog.klucz]: hpWroga, unik: false };
    let komunikat = `Atakujesz: ${wrog.nazwa}. Zadajesz ${sila} ${sila === 1 ? "obrażenie" : "obrażenia"}.`;

    if (hpWroga === 0) {
        nowyStan.unikUzyty = false;
        if (wrog.typ === "boss") nowyStan.bossPokonany = true;
    }

    if (stanPrzed.przekletyAmulet) {
        nowyStan.hp -= 1;
        komunikat += " Przeklęty amulet zabiera Ci 1 HP.";
        if (nowyStan.hp <= 0) return sprawdzSmierc(nowyStan, komunikat);
    }

    if (hpWroga === 0) {
        return { stan: nowyStan, komunikat: `${komunikat} ${wrog.nazwa} pokonany!` };
    }

    if (stanPrzed.unik) {
        return { stan: nowyStan, komunikat: `${komunikat} ${wrog.nazwa} kontratakuje, ale robisz unik.` };
    }

    nowyStan.hp -= wrog.obrazenia;
    komunikat += ` ${wrog.nazwa} kontratakuje (-${wrog.obrazenia} HP). Pozostało: ${Math.max(0, nowyStan.hp)} HP.`;
    return sprawdzSmierc(nowyStan, komunikat);
}

function uzyj(stanPrzed: Stan, przedmiot?: string): Wynik {
    const wrog = aktywnyWrog(stanPrzed);
    if (!przedmiot) przedmiot = wrog ? "bomba" : "serce";

    switch (przedmiot) {
        case "serce": {
            if (stanPrzed.serca <= 0) return { stan: stanPrzed, komunikat: "Nie masz serca." };
            if (stanPrzed.hp >= MAX_HP) return { stan: stanPrzed, komunikat: "Twoje HP jest już na maksymalnym poziomie!" };

            const hp = Math.min(MAX_HP, stanPrzed.hp + 2);
            return {
                stan: { ...stanPrzed, hp, serca: stanPrzed.serca - 1 },
                komunikat: `Używasz serca. HP: ${stanPrzed.hp} -> ${hp}.`
            };
        }

        case "bomba": {
            if (stanPrzed.bomby <= 0) return { stan: stanPrzed, komunikat: "Nie masz bomby." };

            if (stanPrzed.pokoj === 7 && stanPrzed.bossPokonany && !stanPrzed.drzwiOtwarte) {
                return {
                    stan: { ...stanPrzed, bomby: stanPrzed.bomby - 1, drzwiOtwarte: true },
                    komunikat: "BOOM! Wysadzasz drzwi. Klucz nie był potrzebny."
                };
            }
            if (!wrog) return { stan: stanPrzed, komunikat: "Szkoda bomby, nie ma tu nic do wysadzenia." };

            const hpWroga = Math.max(0, stanPrzed[wrog.klucz] - 3);
            const nowyStan = { ...stanPrzed, bomby: stanPrzed.bomby - 1, [wrog.klucz]: hpWroga, unik: false };
            if (hpWroga === 0) {
                nowyStan.unikUzyty = false;
                if (wrog.typ === "boss") nowyStan.bossPokonany = true;
            }

            return {
                stan: nowyStan,
                komunikat: hpWroga === 0
                    ? `BOOM! ${wrog.nazwa} pokonany!`
                    : `BOOM! ${wrog.nazwa} traci 3 HP, zostało mu ${hpWroga}.`
            };
        }

        default:
            return { stan: stanPrzed, komunikat: 'Nieznany przedmiot. Użyj "serce" albo "bomba".' };
    }
}

function zbierz(stanPrzed: Stan, wybor?: string): Wynik {
    switch (stanPrzed.pokoj) {
        case 2: {
            if (stanPrzed.spokojHp > 0) return { stan: stanPrzed, komunikat: "Najpierw pokonaj przeciwnika." };
            if (stanPrzed.spokojNagroda) return { stan: stanPrzed, komunikat: "Tu już nic nie ma." };
            return {
                stan: { ...stanPrzed, spokojNagroda: true, klucz: true, monety: stanPrzed.monety + 2 },
                komunikat: "Podnosisz klucz i 2 monety! (+klucz)"
            };
        }

        case 3: { // Skarbiec
            if (stanPrzed.skarbiecZebrany) return { stan: stanPrzed, komunikat: "Skrzynie są już puste." };
            if (wybor === "lzy") {
                return {
                    stan: { ...stanPrzed, skarbiecZebrany: true, lzyDucha: true },
                    komunikat: "Bierzesz Łzy Ducha. Twoje łzy są teraz mocniejsze (+1 do ataku)."
                };
            }
            if (wybor === "amulet") {
                return {
                    stan: { ...stanPrzed, skarbiecZebrany: true, przekletyAmulet: true },
                    komunikat: "Zakładasz Przeklęty Amulet. +1 do ataku, ale każdy atak kosztuje 1 HP."
                };
            }
            return { stan: stanPrzed, komunikat: 'Wybierz jedno: gra.zbierz("lzy") albo gra.zbierz("amulet").' };
        }

        case 5: {
            if (stanPrzed.crazyHp > 0) return { stan: stanPrzed, komunikat: "Demon pilnuje łupu." };
            if (stanPrzed.crazyNagroda) return { stan: stanPrzed, komunikat: "Tu już nic nie ma." };
            return {
                stan: {
                    ...stanPrzed,
                    crazyNagroda: true,
                    monety: stanPrzed.monety + 5,
                    bomby: stanPrzed.bomby + 1,
                    serca: stanPrzed.serca + 1
                },
                komunikat: "Łup po Demonie: +5 monet, +1 bomba, +1 serce."
            };
        }

        case 6: {
            if (stanPrzed.bossHp > 0) return { stan: stanPrzed, komunikat: "Boss nadal żyje." };
            if (stanPrzed.bossNagroda) return { stan: stanPrzed, komunikat: "Tu już nic nie ma." };
            return {
                stan: { ...stanPrzed, bossNagroda: true, monety: stanPrzed.monety + 10, serca: stanPrzed.serca + 1 },
                komunikat: "Łup po Bossie: +10 monet, +1 serce."
            };
        }

        default:
            return { stan: stanPrzed, komunikat: "Nie ma tu nic do zebrania." };
    }
}

function kup(stanPrzed: Stan, co?: string): Wynik {
    if (stanPrzed.pokoj !== 4) return { stan: stanPrzed, komunikat: "Sklep jest w innym pokoju." };
    if (!co) {
        return {
            stan: stanPrzed,
            komunikat: `Towary: serce (${ceny.serce}), bomba (${ceny.bomba}), lzy (${ceny.lzy}), amulet (${ceny.amulet}). Np. gra.kup("serce")`
        };
    }
    if (!Object.keys(ceny).includes(co)) return { stan: stanPrzed, komunikat: "Handlarz nie ma takiego towaru." };
    if (co === "lzy" && stanPrzed.lzyDucha) return { stan: stanPrzed, komunikat: "Masz już Łzy Ducha." };
    if (co === "amulet" && stanPrzed.przekletyAmulet) return { stan: stanPrzed, komunikat: "Masz już Przeklęty Amulet." };
    if (stanPrzed.monety < ceny[co]) {
        return { stan: stanPrzed, komunikat: `Za mało monet! Potrzebujesz ${ceny[co]}, masz ${stanPrzed.monety}.` };
    }

    const nowyStan = { ...stanPrzed, monety: stanPrzed.monety - ceny[co] };
    if (co === "serce") nowyStan.serca += 1;
    if (co === "bomba") nowyStan.bomby += 1;
    if (co === "lzy") nowyStan.lzyDucha = true;
    if (co === "amulet") nowyStan.przekletyAmulet = true;

    return { stan: nowyStan, komunikat: `Kupujesz: ${co}. Zostało monet: ${nowyStan.monety}.` };
}

export function przejscie(stanPrzed: Stan, komenda: string, argument?: string): Wynik {
    if (!czyStan(stanPrzed)) {
        return { stan: stanPrzed, komunikat: "Błędny stan gry." };
    }
    if (stanPrzed.koniec) {
        return { stan: stanPrzed, komunikat: "Wyprawa dobiegła końca. Użyj gra.start()." };
    }

    switch (komenda) {
        case "lewo":
        case "prawo":
            return ruch(stanPrzed, komenda);

        case "atak":
            return atakuj(stanPrzed);

        case "unik": {
            const wrog = aktywnyWrog(stanPrzed);
            if (!wrog) return { stan: stanPrzed, komunikat: "Nie ma tu nikogo, przed kim trzeba uciekać." };
            if (stanPrzed.unik) return { stan: stanPrzed, komunikat: "Już jesteś gotowy do uniku." };
            if (stanPrzed.unikUzyty) return { stan: stanPrzed, komunikat: "Unik już wykorzystany w tej walce." };
            return { stan: { ...stanPrzed, unik: true, unikUzyty: true }, komunikat: `Szykujesz unik przed atakiem: ${wrog.nazwa}.` };
        }

        case "zbierz":
            return zbierz(stanPrzed, argument);

        case "uzyj":
            return uzyj(stanPrzed, argument);

        case "sklep":
            return kup(stanPrzed, argument);

        case "otworz": {
            if (stanPrzed.pokoj !== 7) return { stan: stanPrzed, komunikat: "Tu nie ma drzwi do otwarcia." };
            if (stanPrzed.drzwiOtwarte) return { stan: stanPrzed, komunikat: "Drzwi są już otwarte." };
            if (!stanPrzed.bossPokonany) return { stan: stanPrzed, komunikat: "Drzwi trzyma magiczna blokada. Najpierw pokonaj Bossa." };
            if (!stanPrzed.klucz) return { stan: stanPrzed, komunikat: "Potrzebujesz klucza, aby otworzyć te drzwi!" };
            return {
                stan: { ...stanPrzed, klucz: false, drzwiOtwarte: true },
                komunikat: "Wpychasz klucz do zamka i otwierasz drzwi! (-klucz)"
            };
        }

        case "wyjdz": {
            if (stanPrzed.pokoj !== 7) return { stan: stanPrzed, komunikat: "Wyjście się tutaj nie znajduje!" };
            if (!stanPrzed.bossPokonany) return { stan: stanPrzed, komunikat: "Boss nadal żyje, nie uciekniesz." };
            if (!stanPrzed.drzwiOtwarte) return { stan: stanPrzed, komunikat: "Drzwi są zamknięte." };
            return {
                stan: { ...stanPrzed, koniec: true, wygrana: true, unik: false },
                komunikat: "WYGRANA! Pokonałeś Bossa i uciekłeś z piwnicy!"
            };
        }

        default:
            return { stan: stanPrzed, komunikat: "Nieznana komenda: " + String(komenda) + "." };
    }
}