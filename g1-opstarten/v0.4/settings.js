/* OG-02 v0.4 · G1 veilig opstarten en afsluiten in de gantry · instellingen
   KNOPNAMEN: standaard UIT (false). In de studentversie staan geen knopnamen in beeld (aanvraag OG-02 v1.3:
   «Knoppen staan standaard niet in beeld», tot docentstap M1-06 §5a en de Motion Control Version bekend zijn;
   keuze Onderwijskundige 5-12-2026 05:54).
   KNOPNAMEN: true  -> niveau 1 t/m 3: de knopnaam staat bij de actie als just-in-time hint; niveau 4: weggefaded (niet meer getoond).
   knoppenKaart: alleen de namen die letterlijk in OG-02 v1.3 staan (schema G1-UM V1.6, versie >= 8.2.0.0).
   Verzin geen andere knopnamen. Zet KNOPNAMEN pas op true na een go van Erik.
   Kort L2+B (dempen) doet de student. De noodstop (L2+B langer dan 5 s) doet alleen de begeleider: geen actie voor de student.
*/
window.SETTINGS = {
  KNOPNAMEN: false,
  docent: false,
  knoppenKaart: {
    A8: "L2+B",
    A9: "L2+UP",
    A11: "R2+A",
    B5: "L2+B"
  }
};
