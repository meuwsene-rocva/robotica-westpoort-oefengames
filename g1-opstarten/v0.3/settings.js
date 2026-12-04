/* OG-02 v0.3 · G1 veilig opstarten en afsluiten in de gantry · instellingen
   knoppen: standaard UIT. In de studentversie staan geen knoppen in beeld (aanvraag OG-02 v1.3:
   «Knoppen staan standaard niet in beeld», tot docentstap M1-06 §5a en de Motion Control Version bekend zijn).
   knoppenKaart: alleen de namen die letterlijk in OG-02 v1.3 staan (schema G1-UM V1.6, versie >= 8.2.0.0).
   Verzin geen andere knopnamen. Pas knoppen op true na een go van Erik.
*/
window.SETTINGS = {
  knoppen: false,
  docent: false,
  knoppenKaart: {
    A8: "L2+B",
    A9: "L2+UP",
    A11: "R2+A",
    B5: "L2+B"
  }
};
