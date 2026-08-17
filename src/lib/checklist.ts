// Sjekklistedefinisjon for et helt PFAS-saneringsoppdrag.
// Basert på "PFAS_Sjekkliste_Saneringsoppdrag.docx" og LifeClean SOP LC-ART-0764-ver01-Dec-2025.
// Dette er selve datamodellen appen rendres fra – oppdater her for å endre sjekklisten.

export type ChecklistItem = {
  id: string;
  label: string;
  hint?: string;
  duration?: string;
};

export type ChecklistGroup = {
  id: string;
  title: string;
  items: ChecklistItem[];
};

export type ChecklistSection = {
  id: string;
  tabLabel: string;
  title: string;
  intro?: string;
  outro?: string;
  groups: ChecklistGroup[];
};

export const CHECKLIST: ChecklistSection[] = [
  {
    id: "planlegging",
    tabLabel: "Planlegging",
    title: "Del 1 — Planlegging i forkant",
    groups: [
      {
        id: "oppdrag",
        title: "Oppdrags- og kartleggingsgrunnlag",
        items: [
          { id: "plan-oppdrag-1", label: "Kundens kartleggingsdata gjennomgått (tankvolum, rørvolum, skumtype)" },
          { id: "plan-oppdrag-2", label: "Historikk sjekket — tidligere etterfyllinger eller endringer i systemet" },
          { id: "plan-oppdrag-3", label: "Tekniske tegninger innhentet, eller inspeksjon planlagt for volumberegning" },
          { id: "plan-oppdrag-4", label: "Type PFAS/skum bekreftet der mulig (protein- vs. syntetisk skum — påvirker fortynningstemperatur)" },
        ],
      },
      {
        id: "risiko",
        title: "Risikovurdering (iht. SOP kap. 6)",
        items: [
          { id: "plan-risiko-1", label: "Intern risikovurdering generelt for PFAS er gjennomført" },
          { id: "plan-risiko-2", label: "Risikovurdering av selve arbeidsplassen er gjennomført" },
          { id: "plan-risiko-3", label: "Sikkerhetsretningslinjer for arbeidsplassen er innhentet fra kunde/fartøy" },
          { id: "plan-risiko-4", label: "Plan for daglig sikkerhetssjekk (arbeidskontroll på stedet) er satt" },
        ],
      },
      {
        id: "avfall",
        title: "Avfall og produkter",
        items: [
          { id: "plan-avfall-1", label: "Godkjent mottak for PFAS-destruering er identifisert og bekreftet", hint: "avfall og brukt Sani A/skumdemper" },
          { id: "plan-avfall-2", label: "Transportløsning for avfall til godkjent mottak er avtalt" },
          { id: "plan-avfall-3", label: "Fersk Sani A og Skumdemper er bestilt hos LifeClean til riktig prosjektdato", hint: "produktet leveres ferskt per prosjekt — bestill i god tid" },
          { id: "plan-avfall-4", label: "Mengdeberegning er gjort basert på tank-/rørvolum (se avsnitt 3.1 i SOP for fortynningstabell)" },
        ],
      },
      {
        id: "strom",
        title: "Strøm, vann og forhold på lokasjon",
        items: [
          { id: "plan-strom-1", label: "3-fase strøm bekreftet tilgjengelig (32 A, 400 V) med utkoblingsbar jordfeilbryter" },
          { id: "plan-strom-2", label: "Kaldtvann tilgjengelig for spyling" },
          { id: "plan-strom-3", label: "Mulighet for oppvarming av vann til 40–50°C er bekreftet (til fortynning av skumdemper)" },
          { id: "plan-strom-4", label: "Værforhold/sesong vurdert for utendørs arbeid", hint: "Sani A tåler ikke direkte sollys eller temp. over 40°C" },
        ],
      },
    ],
  },
  {
    id: "logistikk",
    tabLabel: "Logistikk",
    title: "Del 2 — Logistikk og tilgang til fartøyet",
    intro: "Vurder dette tidlig — behov for lift eller kran må ofte bestilles med lengre ledetid enn selve saneringsjobben.",
    outro: "Dersom fartøyet ligger på verft/dokk: avklar dette med verftet i samme runde — de har ofte kranfasiliteter som gjør ekstern lift unødvendig.",
    groups: [
      {
        id: "tilgang",
        title: "Tilgang og løfteutstyr",
        items: [
          { id: "log-1", label: "Er tanken/systemet tilgjengelig direkte fra dekk, eller kreves stillas/lift for å nå den?" },
          { id: "log-2", label: "Er det behov for løfteutstyr om bord for tunge IBC-beholdere (truck, pallheis, kran)?" },
          { id: "log-3", label: "Er det kranfasilitet på kai for lasting/lossing av utstyr og avfall?" },
          { id: "log-4", label: "Er adkomst for kjøretøy med utstyr til kai/liggeplass bekreftet?" },
          { id: "log-5", label: "Er gangvei/gangbro sjekket for kapasitet til å bære tungt utstyr om bord?" },
          { id: "log-6", label: "Er behov for ekstern lift-/kranleverandør avklart og eventuelt bestilt?" },
          { id: "log-7", label: "Er sikker forankring av utstyr om bord vurdert dersom fartøyet kan bevege seg under arbeidet?" },
        ],
      },
    ],
  },
  {
    id: "utstyr",
    tabLabel: "Utstyr",
    title: "Del 3 — Utstyr som skal være med",
    groups: [
      {
        id: "kjemikalier",
        title: "Kjemikalier",
        items: [
          { id: "utstyr-kjemi-1", label: "Sani A — fersk, korrekt beregnet mengde" },
          { id: "utstyr-kjemi-2", label: "Skumdemper — fersk, korrekt beregnet mengde" },
          { id: "utstyr-kjemi-3", label: "Sikkerhetsdatablader (SDS) for begge produkter" },
        ],
      },
      {
        id: "prosedyreutstyr",
        title: "Prosedyreutstyr",
        items: [
          { id: "utstyr-pros-1", label: "2x trykksprøyteflasker", hint: "én merket Skumdemper, én merket Sani A — skal ALDRI byttes om" },
          { id: "utstyr-pros-2", label: "Innløpspumpe og utløpspumpe — separate og tydelig merket" },
          { id: "utstyr-pros-3", label: "Slanger — rene (innløp) og urene (utløp), tydelig merket og holdt atskilt" },
          { id: "utstyr-pros-4", label: "Kar/IBC til oppsamling av avløpsvann — nok kapasitet til fullt tank-/rørvolum" },
          { id: "utstyr-pros-5", label: "Prøvetakingsutstyr: prøveflasker, forlengelsesstang, etiketter" },
          { id: "utstyr-pros-6", label: "Termometer for å bekrefte temperatur ≤ 30°C før hvert Sani A-trinn" },
        ],
      },
      {
        id: "verneutstyr",
        title: "Personlig verneutstyr (iht. SOP kap. 5)",
        items: [
          { id: "utstyr-verne-1", label: "Væsketette drakter, Type 3/4 EN14605" },
          { id: "utstyr-verne-2", label: "Vernehansker EN374 (kjemikalier) og EN388 klasse 4101 (mekanisk)" },
          { id: "utstyr-verne-3", label: "Full ansiktsmaske med filter B (grå, uorganiske gasser/damper)" },
          { id: "utstyr-verne-4", label: "Kjemikaliebestandige støvler med stålhette" },
          { id: "utstyr-verne-5", label: "Peltor-hørselsvern med radio eller tilsvarende" },
        ],
      },
      {
        id: "lofte",
        title: "Løfte-, dokumentasjons- og kommunikasjonsutstyr",
        items: [
          { id: "utstyr-lofte-1", label: "Trucker/pallheis for IBC" },
          { id: "utstyr-lofte-2", label: "Bestilt ekstern lift/kran (jf. Del 2), dersom relevant" },
          { id: "utstyr-lofte-3", label: "Kamera/nettbrett for bildedokumentasjon" },
          { id: "utstyr-lofte-4", label: "Denne sjekklisten (papir eller digital) og blokk for feltnotater" },
        ],
      },
    ],
  },
  {
    id: "tanker",
    tabLabel: "Tanker",
    title: "Del 4 — Gjennomføring: tanker",
    outro: "Se den illustrerte bruksanvisningen for detaljerte understeg per trinn.",
    groups: [
      {
        id: "tanker-steg",
        title: "SOP-steg",
        items: [
          { id: "tank-1", label: "Forvask 1 — skumdemper på alle flater, virke 30 min, deretter tøm/spyl/støvsug", duration: "30 min" },
          { id: "tank-2", label: "Forvask 2 (ved behov) — Sani A spray på vegger/tak, temp ≤ 30°C", hint: "kun ved betydelige rester" },
          { id: "tank-3", label: "Rengjøring 1 — fyll med Sani A til taket, lukk, vent 60 min, tøm/støvsug/spyl/støvsug", duration: "60 min" },
          { id: "tank-4", label: "Rengjøring 2 — gjenta fylling med Sani A, vent 60 min, tøm/spyl/støvsug", duration: "60 min" },
          { id: "tank-5", label: "Prøvetaking — fyll 10% med vann, vent 60 min, ta prøve fra bunn, merk, tøm, lukk lokk", duration: "60 min" },
        ],
      },
    ],
  },
  {
    id: "ror",
    tabLabel: "Rørsystemer",
    title: "Del 5 — Gjennomføring: rørsystemer",
    groups: [
      {
        id: "ror-steg",
        title: "SOP-steg",
        items: [
          { id: "ror-1", label: "Forberedelse — tøm systemet, monter slanger og ventiler (hold lukket)" },
          { id: "ror-2", label: "Forvask — fyll med skumdemper, vent 30 min, spyl med kaldtvann", duration: "30 min" },
          { id: "ror-3", label: "Rengjøring 1 — fyll med Sani A, vent 60 min, spyl til væsken går fra gul til klar", duration: "60 min" },
          { id: "ror-4", label: "Rengjøring 2 — gjenta fylling med Sani A, vent 60 min, spyl til klart", duration: "60 min" },
          { id: "ror-5", label: "Prøvetaking — fyll med vann, vent 60 min, ta prøve, merk, tøm og demonter slanger", duration: "60 min" },
        ],
      },
    ],
  },
  {
    id: "dokumentasjon",
    tabLabel: "Dokumentasjon",
    title: "Del 6 — Dokumentasjon og bildedokumentasjon underveis",
    intro: "Ta bilder fortløpende — ikke bare til slutt. Manglende mellomsteg er den vanligste årsaken til ufullstendig dokumentasjon i etterkant.",
    groups: [
      {
        id: "for-arbeidet",
        title: "Før arbeidet starter",
        items: [
          { id: "dok-for-1", label: "Bilde av tank/rørsystem i utgangstilstand, inkl. synlig skum/kontaminering" },
          { id: "dok-for-2", label: "Bilde av skilt/merking som identifiserer tank-/rørsystem-ID" },
          { id: "dok-for-3", label: "Bilde av arbeidsområdet og oppsett av utstyr (pumper, slanger, kar)" },
        ],
      },
      {
        id: "underveis",
        title: "Underveis i prosedyren",
        items: [
          { id: "dok-und-1", label: "Bilde etter forvask (før Sani A-runder)" },
          { id: "dok-und-2", label: "Bilde av fylt tank/system ved hver Sani A-runde (lukket lokk/ventiler)" },
          { id: "dok-und-3", label: "Bilde av avløpsvann ved spyling — særlig når det går fra gult til klart (rørsystemer)" },
          { id: "dok-und-4", label: "Bilde av temperaturmåling før hvert Sani A-trinn" },
        ],
      },
      {
        id: "provetaking",
        title: "Prøvetaking",
        items: [
          { id: "dok-prove-1", label: "Bilde av merket prøveflaske (dato, ID, prøvested, prosjektnavn)" },
          { id: "dok-prove-2", label: "Bilde av prøvetakingssted/-punkt" },
        ],
      },
      {
        id: "etter",
        title: "Etter arbeidet",
        items: [
          { id: "dok-etter-1", label: "Bilde av ferdig rengjort og tørr tank/system" },
          { id: "dok-etter-2", label: "Bilde som viser at systemet er tilbakeført til operativ/forskriftsmessig stand" },
          { id: "dok-etter-3", label: "Bilde av merkede avfallskar før transport" },
          { id: "dok-etter-4", label: "Kopi av fraktbrev/avfallsdeklarasjon til godkjent mottak" },
        ],
      },
      {
        id: "samlet",
        title: "Samlet dokumentasjon",
        items: [
          { id: "dok-samlet-1", label: "Alle punkter over lastet inn i PFAS Conversion Record eller tilsvarende internt skjema" },
          { id: "dok-samlet-2", label: "Vannprøveresultat mottatt og arkivert på prosjektet" },
          { id: "dok-samlet-3", label: "Sjekkliste (dette dokumentet) fylt ut og arkivert sammen med bildedokumentasjonen" },
        ],
      },
    ],
  },
];

export function allItems(): { section: ChecklistSection; group: ChecklistGroup; item: ChecklistItem }[] {
  const out: { section: ChecklistSection; group: ChecklistGroup; item: ChecklistItem }[] = [];
  for (const section of CHECKLIST) {
    for (const group of section.groups) {
      for (const item of group.items) {
        out.push({ section, group, item });
      }
    }
  }
  return out;
}

export function sectionItemCount(section: ChecklistSection): number {
  return section.groups.reduce((sum, g) => sum + g.items.length, 0);
}

export function totalItemCount(): number {
  return CHECKLIST.reduce((sum, s) => sum + sectionItemCount(s), 0);
}
