import { MAX_HP, STAN_WERSJA, aktywnyWrog, ceny, czyStan, pokoje, przejscie, stanPoczatkowy } from "./engine.js";
import type { Stan } from "./engine.js";

let stan: Stan = stanPoczatkowy();

const ekran = document.getElementById("ekran") as HTMLPreElement;

function wypisz(tekst: string): void {
    console.log(tekst);
    ekran.textContent += tekst + "\n";
    ekran.scrollTop = ekran.scrollHeight;
}

const towary: Record<string, string> = {
    serce: "serce, leczy 2 HP",
    bomba: "bomba, 3 obrażenia albo wysadzenie drzwi",
    lzy: "Łzy Ducha, +1 do ataku",
    amulet: "Przeklęty Amulet, +1 do ataku, ale atak kosztuje 1 HP"
};

function pasek(): string {
    let tekst = `HP: ${stan.hp}/${MAX_HP} | serca: ${stan.serca} | bomby: ${stan.bomby} | monety: ${stan.monety} | klucz: ${stan.klucz ? "tak" : "nie"}`;
    if (stan.lzyDucha) tekst += " | Łzy Ducha";
    if (stan.przekletyAmulet) tekst += " | Przeklęty Amulet";
    return tekst;
}

function podpowiedzi(): [string, string][] {
    const lista: [string, string][] = [];
    const dodaj = (komenda: string, opis: string) => lista.push([komenda, opis]);

    if (stan.koniec) {
        dodaj("gra.start()", "zagraj jeszcze raz (losowa mapa)");
        return lista;
    }

    const wrog = aktywnyWrog(stan);
    if (wrog) {
        dodaj("gra.atak()", `zaatakuj, ${wrog.nazwa} ma ${stan[wrog.klucz]} HP i oddaje za ${wrog.obrazenia}`);
        if (!stan.unikUzyty) dodaj("gra.unik()", "następny kontratak cię nie trafi (raz na walkę)");
        if (stan.bomby > 0) dodaj('gra.uzyj("bomba")', "3 obrażenia, wróg nie oddaje");
    }
    if (wrog && stan.serca > 0 && stan.hp <= MAX_HP - 2) dodaj('gra.uzyj("serce")', "ulecz się o 2 HP");

    if (!wrog) {
        switch (stan.pokoj) {
            case 2:
                if (!stan.spokojNagroda) dodaj("gra.zbierz()", "podnieś klucz, będzie potrzebny przy wyjściu");
                break;
            case 3:
                if (!stan.skarbiecZebrany) {
                    dodaj('gra.zbierz("lzy")', `weź ${towary.lzy}`);
                    dodaj('gra.zbierz("amulet")', `albo weź ${towary.amulet}`);
                }
                break;
            case 4:
                for (const co of Object.keys(ceny)) {
                    if (co === "lzy" && stan.lzyDucha) continue;
                    if (co === "amulet" && stan.przekletyAmulet) continue;
                    if (stan.monety < ceny[co]) continue;
                    dodaj(`gra.kup("${co}")`, `${towary[co]} (cena: ${ceny[co]})`);
                }
                break;
            case 5:
                if (!stan.crazyNagroda) dodaj("gra.zbierz()", "zabierz łup po Demonie");
                break;
            case 6:
                if (!stan.bossNagroda) dodaj("gra.zbierz()", "zabierz łup po Bossie");
                break;
            case 7:
                if (stan.drzwiOtwarte) {
                    dodaj("gra.wyjdz()", "uciekaj z piwnicy!");
                } else if (stan.bossPokonany) {
                    if (stan.klucz) dodaj("gra.otworz()", "otwórz drzwi kluczem");
                    if (stan.bomby > 0) dodaj('gra.uzyj("bomba")', "wysadź drzwi");
                }
                break;
        }

        if (stan.serca > 0 && stan.hp <= MAX_HP - 2) dodaj('gra.uzyj("serce")', "ulecz się o 2 HP");

        if (stan.pozycja < stan.mapa.length - 1) {
            const dalej = pokoje.find(p => p.id === stan.mapa[stan.pozycja + 1])!;
            dodaj("gra.prawo()", `idź dalej, do pokoju ${dalej.nazwa}`);
        }
        if (stan.pozycja > 0) {
            const wstecz = pokoje.find(p => p.id === stan.mapa[stan.pozycja - 1])!;
            let opis = `wróć do pokoju ${wstecz.nazwa}`;
            if (stan.pokoj === 7 && !stan.drzwiOtwarte && !stan.klucz && stan.bomby === 0) {
                opis += " (potrzebujesz klucza ze Spokoju albo bomby ze Sklepu)";
            }
            dodaj("gra.lewo()", opis);
        }
    }

    return lista;
}

function pokazPodpowiedzi() {
    wypisz(pasek());
    wypisz("Co możesz zrobić:");
    for (const [komenda, opis] of podpowiedzi()) {
        wypisz(`   ${komenda.padEnd(22)}${opis}`);
    }
}

function wykonaj(komenda: string, argument?: string): boolean {
    const wynik = przejscie(stan, komenda, argument);
    const zmiana = wynik.stan !== stan;
    stan = wynik.stan;

    wypisz(wynik.komunikat);
    if (zmiana && (komenda === "lewo" || komenda === "prawo")) mapa();
    pokazPodpowiedzi();
    return zmiana;
}

function idz(kierunek: string): boolean {
    if (kierunek !== "lewo" && kierunek !== "prawo") {
        wypisz("Nieznany kierunek. Użyj gra.lewo() albo gra.prawo().");
        return false;
    }
    return wykonaj(kierunek);
}

function akcja(co: string, argument?: string): boolean {
    const akcje = ["atak", "unik", "zbierz", "uzyj", "otworz", "sklep", "wyjdz"];
    if (!akcje.includes(co)) {
        wypisz("Nie znam takiej akcji.");
        pokazPodpowiedzi();
        return false;
    }
    return wykonaj(co, argument);
}

function status() {
    const pokoj = pokoje.find(p => p.id === stan.pokoj)!;
    wypisz(`Jesteś w pokoju: ${pokoj.nazwa}. ${pokoj.opis}`);

    const wrog = aktywnyWrog(stan);
    if (wrog) wypisz(`Przeciwnik: ${wrog.nazwa} (${stan[wrog.klucz]}/${wrog.hp} HP)`);

    pokazPodpowiedzi();
}

function znacznik(id: number): string {
    switch (id) {
        case 2: return stan.spokojHp > 0 ? "!" : stan.spokojNagroda ? " " : "*";
        case 3: return stan.skarbiecZebrany ? " " : "*";
        case 4: return "$";
        case 5: return stan.crazyHp > 0 ? "!" : stan.crazyNagroda ? " " : "*";
        case 6: return stan.bossHp > 0 ? "!" : stan.bossNagroda ? " " : "*";
        case 7: return stan.drzwiOtwarte ? "O" : "#";
        default: return " ";
    }
}

function mapa(): string {
    let nazwy = "";
    let pola = "";

    stan.mapa.forEach((id, i) => {
        const nazwa = pokoje.find(p => p.id === id)!.nazwa;
        const pole = i === stan.pozycja ? "[TY]" : `[${znacznik(id)} ]`;
        const ostatni = i === stan.mapa.length - 1;

        nazwy += ostatni ? nazwa : nazwa.padEnd(10);
        pola += ostatni ? pole : pole.padEnd(10, "-");
    });

    wypisz(nazwy);
    wypisz(pola);
    wypisz("TY - ty   ! - wróg   * - łup   $ - sklep   # - zamknięte drzwi   O - otwarte");
    return pola;
}

function pomoc() {
    wypisz("=== POMOC ===");
    wypisz("Cel: idź w prawo przez pokoje, pokonaj Bossa i otwórz drzwi w ostatnim pokoju.");
    wypisz("");
    wypisz("gra.prawo(), gra.lewo()      ruch między pokojami (nie przejdziesz obok żywego wroga)");
    wypisz("gra.atak()                   atak, wróg który przeżyje oddaje");
    wypisz("gra.unik()                   następny kontratak cię nie trafi, raz na walkę");
    wypisz('gra.uzyj("serce")            +2 HP');
    wypisz('gra.uzyj("bomba")            3 obrażenia bez kontrataku albo wysadzenie drzwi');
    wypisz("gra.zbierz()                 podnieś łup, w Skarbcu wybierz: gra.zbierz(\"lzy\") albo gra.zbierz(\"amulet\")");
    wypisz('gra.kup("serce")             zakupy w Sklepie, sama gra.kup() pokazuje ceny');
    wypisz("gra.otworz(), gra.wyjdz()    otwarcie drzwi kluczem i ucieczka");
    wypisz("");
    wypisz("gra.status()    gdzie jestem i co mogę zrobić");
    wypisz("gra.mapa()      mapa, obecny pokój jest oznaczony >[ ]<");
    wypisz("gra.start()     nowa gra");
    wypisz("wypisz(gra.eksportuj())    zapis gry (opis w README)");
}

function powitanie() {
    wypisz("=== UCIECZKA Z PIWNICY ===");
    wypisz("Budzisz się w ciemnej piwnicy. Żeby się wydostać, idź w prawo przez kolejne pokoje,");
    wypisz("pokonaj Bossa i otwórz drzwi w ostatnim pokoju. Jak HP spadnie do zera, przegrywasz.");
    wypisz("Wpisz komendę z listy poniżej i wciśnij Enter. Wszystkie komendy: gra.pomoc()");
    wypisz("");
    mapa();
    status();
}

function start() {
    stan = stanPoczatkowy();
    powitanie();
}

function eksportuj(): string {
    return JSON.stringify({ wersja: STAN_WERSJA, stan });
}

function importuj(tekst: string): boolean {
    if (typeof tekst !== "string" || !tekst.trim()) {
        wypisz("Import odrzucony: pusty tekst");
        return false;
    }

    let pakiet: any;
    try {
        pakiet = JSON.parse(tekst);
    } catch (e) {
        wypisz("Import odrzucony: nieprawidłowy JSON.");
        return false;
    }

    if (!pakiet || typeof pakiet !== "object" || Array.isArray(pakiet)) {
        wypisz("Import odrzucony: to nie jest zapis gry.");
        return false;
    }
    if (pakiet.wersja !== STAN_WERSJA) {
        wypisz(`Import odrzucony: obsługiwana jest tylko wersja ${STAN_WERSJA}.`);
        return false;
    }
    if (!czyStan(pakiet.stan)) {
        wypisz("Import odrzucony: błędny stan gry.");
        return false;
    }

    const nowy: any = {};
    for (const pole of Object.keys(stanPoczatkowy())) {
        nowy[pole] = pakiet.stan[pole];
    }
    nowy.mapa = [...pakiet.stan.mapa];
    stan = nowy;

    wypisz("Wczytano zapis.");
    mapa();
    status();
    return true;
}

(window as any).gra = {
    lewo: () => idz("lewo"),
    prawo: () => idz("prawo"),
    atak: () => akcja("atak"),
    unik: () => akcja("unik"),
    zbierz: (co?: string) => akcja("zbierz", co),
    uzyj: (co?: string) => akcja("uzyj", co),
    kup: (co?: string) => akcja("sklep", co),
    otworz: () => akcja("otworz"),
    wyjdz: () => akcja("wyjdz"),
    idz,
    akcja,
    status,
    mapa,
    pomoc,
    start,
    eksportuj,
    importuj
};

powitanie();