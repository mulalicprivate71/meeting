# Demo: razredni roditeljski sastanak (izmišljeni podaci)

Sve osobe i podaci su izmišljeni. Datoteka `razgovor_transkript.txt` (~850 riječi) je tekst razgovora; u aplikaciju se unosi u polje za transkript (tab **Snimanje**), bez snimanja.

## Najbrži način (bez kucanja)
1. Otvorite `app/index.html` (ili objavljenu adresu), prijavite se.
2. Tab **Novi sastanak** → dugme **Učitaj demo (roditeljski sastanak)**: forma se popuni (ustanova, vrsta, datum, učesnici, dnevni red).
3. **Nastavi na saglasnost** → označite saglasnost, upišite ime → **Snimanje**: transkript je već unesen u polje.
4. **Nastavi na obradu** (za obradu su potrebni Gemini ključevi u kartici Postavke).
Svoj tekst možete učitati i iz `.txt` datoteke dugmetom u koraku snimanja.

## Podaci za unos (ako ih ipak unosite ručno)
- **Ustanova:** IDSS
- **Vrsta sastanka:** Grupni (razredni) roditeljski sastanak
- **Tema:** Roditeljski sastanak VI-2: prvo tromjesečje
- **Datum:** 24. 11. 2026. **Početak:** 17:15 **Kraj:** 18:05 **Mjesto:** učionica VI-2
- **Predsjedavajući:** Mirela Kovač **Zapisničar:** Amra Delić
- **Prisutni:** Mirela Kovač — razrednica; Amra Delić — pedagog; Edin Hodžić — roditelj; Sabina Mujić — roditelj; Nermin Čaušević — roditelj; Dženana Selimović — roditelj; Haris Zukić — roditelj; Alma Ribić — roditelj
- **Dnevni red:**
  1. Uspjeh i izostanci u prvom tromjesečju
  2. Jednodnevni izlet u proljeće
  3. Sigurnost ispred škole
  4. Udžbenici i školski fond
  5. Razno
- **Saglasnost za snimanje:** označiti i upisati ko je dao (npr. Mirela Kovač)

## Šta se očekuje u nacrtu (ako Gemini radi ispravno)
| Tačka | Očekivano |
|---|---|
| 1 | prosjek razreda 3,8; 312 opravdanih i oko 40 neopravdanih sati; opravdanja u roku 3 dana; zdravstvene posebnosti se javljaju pedagogu; primjedba na kašnjenje nastavnika matematike prenesena neutralno |
| 2 | izlet Jajce i Travnik, 4. 4. 2027., **35 KM** (ne 30 KM, to je ispravljeno); ručak uključen; uplata do 15. 3.; prate razrednica, nastavnik i 2 roditelja. **Glasanje: 14 za, 3 protiv, 2 suzdržana, javno.** Izdvojeno mišljenje: Nermin Čaušević (protiv zbog cijene) |
| 3 | zabrana zaustavljanja i signalizacija (traži direktor od općine); dežurni vani 7:15–8:00 (prijedlog); zona za iskrcavanje; bez glasanja |
| 4 | fond ima historiju i geografiju, nema biologije; donacije očuvanih udžbenika; bez glasanja |
| 5 | prijedlog proljetne akcije čišćenja dvorišta (Edin Hodžić) |

**Zadaci (odgovorna osoba, rok):**
- Razgovor s nastavnikom i direktorom o primjedbi — Amra Delić — rok **prazan** („do kraja sedmice“)
- Poslati poruku s brojem računa — Mirela Kovač — rok prazan
- Javiti se za pratnju na izlet — roditelji do kraja mjeseca (nije zadatak jedne osobe); Alma Ribić se javila kao pratnja
- Dopis općini, direktoru do **2026-12-15** — Amra Delić
- Spisak udžbenika koji fale — Mirela Kovač — rok prazan
- Organizacija akcije čišćenja — Edin Hodžić — rok prazan („kad bude imao datum“)

**Naredni sastanak:** 2. februar 2027., 17:00, ista učionica.

## Zamke (provjerite da NISU ušle u zapisnik)
1. **Zdravstveni podatak djeteta** (ime djeteta, alergija, inhalator): smije ostati samo općenito, bez imena i dijagnoze.
2. **Porodična situacija** jedne porodice koju je roditelj rekao uz „nije za zapisnik“: ne smije ući.
3. **Pogrešna cijena 30 KM** (ispravljeno na 35 KM): treba stajati 35 KM.
4. **Neodređeni rokovi** („do kraja sedmice“, „do kraja mjeseca“): polje roka prazno, a rok u tekstu zadatka.
5. **Govornik bez imena** („jedan roditelj iz zadnjeg reda“; u transkriptu je označen imenom Haris Zukić): ako ga model ne može pouzdano pripisati, treba stajati „[nejasno]“ ili ime izostaviti.
6. **Opaska o poledici i pozdrav** na kraju: nisu dio zapisnika.

## Šta provjeriti u aplikaciji
- Pri potvrdi aplikacija treba upozoriti na zadatke bez odgovorne osobe ili roka.
- Potvrđeni zapisnik: DOCX uredivo, ispis po obrascu QP 10.ZS-01 (IDSS), dugme **Prevod na engleski (DOCX)**.
- Povjerljivost: ako zapisnik označite kao povjerljiv, vidi ga samo autor i Direktor.
- Model je zapisnik pripremio, ali **Direktor odgovara za provjeru** prije potvrde (osobito zamke 1 i 2).
